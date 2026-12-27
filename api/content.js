import { examInvite } from "../lib/exam-invite.js";
import crypto from "node:crypto";
import net from "node:net";
import { getAuth } from "firebase-admin/auth";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { FieldValue, Timestamp, getFirestore } from "firebase-admin/firestore";
import { getValidKeyHashes } from "./license-utils.js";

const FAILED_ATTEMPTS_PER_MINUTE = 10;
const TOTAL_FAILURES_BEFORE_BAN = 50;
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const FAILED_ATTEMPTS_WINDOW_MS = 24 * 60 * 60 * 1000;
const BAN_DURATION_MS = 24 * 60 * 60 * 1000;
const RATE_LIMIT_MESSAGE = "Çok fazla deneme yaptınız, 1 dakika sonra tekrar deneyin.";
const BANNED_MESSAGE = "Çok fazla başarısız deneme nedeniyle erişiminiz 24 saat engellendi.";
const DEMO_WEEK_ID = "w1-2";
const DEMO_CONTENT_CACHE_TTL_MS = 5 * 60 * 1000;
const REQUIRED_DATASETS = [
    "OFFICIAL_COURSE_EXAMS",
    "WEEKLY_QUIZ_QUESTIONS",
    "FINAL_PREP_TASKS",
    "FINAL_PREP_QUESTIONS",
    "BUG_HUNT",
    "FLASHCARDS",
    "PRACTICE_TASKS"
];
let demoContentCache = null;

function getFirebaseApp() {
    const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!rawServiceAccount) {
        throw new Error("FIREBASE_SERVICE_ACCOUNT is not configured");
    }

    let serviceAccount;
    try {
        serviceAccount = JSON.parse(rawServiceAccount);
    } catch {
        throw new Error("FIREBASE_SERVICE_ACCOUNT is not valid JSON");
    }

    const app = getApps().length
        ? getApps()[0]
        : initializeApp({ credential: cert(serviceAccount) });
    return app;
}

function getDatabase() {
    return getFirestore(getFirebaseApp());
}

function getBearerToken(req) {
    const authorization = req.headers &&
        (req.headers.authorization || req.headers.Authorization);
    if (authorization == null || authorization === "") return "";
    if (typeof authorization !== "string") throw new Error("Invalid Authorization header");
    const match = authorization.match(/^Bearer\s+([^\s]+)$/i);
    if (!match) throw new Error("Invalid Authorization header");
    return match[1];
}

function getDemoKeyConfig() {
    const enabled = String(process.env.DEMO_KEY_ENABLED || "").trim().toLowerCase() === "true";
    const configuredHash = String(process.env.DEMO_KEY_HASH || "").trim().toLowerCase();
    if (!configuredHash) {
        if (enabled) throw new Error("DEMO_KEY_HASH is required when demo mode is enabled");
        return { enabled, hash: "" };
    }
    if (!/^[a-f0-9]{64}$/.test(configuredHash)) {
        if (enabled) throw new Error("DEMO_KEY_HASH must be a SHA-256 hash");
        return { enabled, hash: "" };
    }
    return { enabled, hash: configuredHash };
}

function parseBody(req) {
    if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
        return req.body;
    }
    if (typeof req.body !== "string") return {};
    try {
        return JSON.parse(req.body);
    } catch {
        return null;
    }
}

function sha256(value) {
    return crypto.createHash("sha256").update(value).digest("hex");
}

function getClientIp(req) {
    const headers = req.headers || {};
    const forwarded = headers["x-forwarded-for"];
    const candidates = [
        Array.isArray(forwarded) ? forwarded[0] : forwarded,
        headers["x-real-ip"],
        req.socket && req.socket.remoteAddress
    ];

    for (const candidate of candidates) {
        if (typeof candidate !== "string") continue;
        const ip = candidate.split(",")[0].trim();
        if (net.isIP(ip)) return ip.toLowerCase();
    }
    return "";
}

function timestampToMillis(value) {
    if (value && typeof value.toMillis === "function") return value.toMillis();
    if (value instanceof Date) return value.getTime();
    return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function getBanExpiry(data, now) {
    const explicitExpiry = timestampToMillis(data.bannedUntil);
    if (explicitExpiry) return explicitExpiry;
    if (data.banned === true) {
        const lastUpdated = timestampToMillis(data.updatedAt);
        return lastUpdated ? lastUpdated + BAN_DURATION_MS : now + BAN_DURATION_MS;
    }
    return 0;
}

function getAttemptTimestamp(attempt) {
    if (Number.isFinite(attempt)) return attempt;
    return isRecord(attempt) && Number.isFinite(attempt.at) ? attempt.at : 0;
}

async function reserveKeyAttempt(db, ipHash) {
    const ref = db.collection("rate_limits").doc(ipHash);
    return db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(ref);
        const data = snapshot.exists ? snapshot.data() : {};
        const now = Date.now();
        const banExpiry = getBanExpiry(data, now);
        if (banExpiry > now) return { banned: true, bannedUntil: banExpiry };

        const expiredBan = (data.banned === true || data.bannedUntil != null) && banExpiry <= now;
        const previousAttempts = Array.isArray(data.recentAttempts)
            ? data.recentAttempts
            : Array.isArray(data.recentFailures) ? data.recentFailures : [];
        const recentAttempts = (expiredBan ? [] : previousAttempts)
            .filter((attempt) => {
                const timestamp = getAttemptTimestamp(attempt);
                return timestamp > now - RATE_LIMIT_WINDOW_MS && timestamp <= now;
            });
        if (recentAttempts.length >= FAILED_ATTEMPTS_PER_MINUTE) return { rateLimited: true };

        const reservationId = crypto.randomUUID();
        recentAttempts.push({ id: reservationId, at: now });
        const failureWindowStart = Number(data.failureWindowStartedAt);
        const resetFailureWindow = expiredBan || !Number.isFinite(failureWindowStart) ||
            failureWindowStart <= now - FAILED_ATTEMPTS_WINDOW_MS;
        const update = {
            recentAttempts,
            failedAttempts: resetFailureWindow ? 0 : Math.max(0, Number(data.failedAttempts) || 0),
            failureWindowStartedAt: resetFailureWindow ? now : failureWindowStart,
            updatedAt: FieldValue.serverTimestamp()
        };
        if (expiredBan) {
            update.banned = false;
            update.bannedUntil = null;
            update.ipAddress = null;
        }
        transaction.set(ref, update, { merge: true });
        return { allowed: true, reservationId };
    });
}

async function releaseKeyAttempt(db, ipHash, reservationId) {
    const ref = db.collection("rate_limits").doc(ipHash);
    await db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(ref);
        if (!snapshot.exists) return;
        const data = snapshot.data();
        const attempts = Array.isArray(data.recentAttempts) ? data.recentAttempts : [];
        const remainingAttempts = attempts.filter((attempt) =>
            !(isRecord(attempt) && attempt.id === reservationId)
        );
        if (remainingAttempts.length !== attempts.length) {
            transaction.set(ref, {
                recentAttempts: remainingAttempts,
                updatedAt: FieldValue.serverTimestamp()
            }, { merge: true });
        }
    });
}

async function recordFailedAttempt(db, ipHash, ipAddress) {
    const ref = db.collection("rate_limits").doc(ipHash);
    return db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(ref);
        const data = snapshot.exists ? snapshot.data() : {};
        const now = Date.now();
        const bannedUntil = getBanExpiry(data, now);
        if (bannedUntil > now) return { banned: true, bannedUntil };

        const failureWindowStart = Number(data.failureWindowStartedAt);
        const resetFailureWindow = !Number.isFinite(failureWindowStart) ||
            failureWindowStart <= now - FAILED_ATTEMPTS_WINDOW_MS;
        const failedAttempts = (resetFailureWindow ? 0 : Math.max(0, Number(data.failedAttempts) || 0)) + 1;
        const banned = failedAttempts >= TOTAL_FAILURES_BEFORE_BAN;
        const update = {
            failedAttempts,
            failureWindowStartedAt: resetFailureWindow ? now : failureWindowStart,
            banned,
            bannedUntil: banned ? Timestamp.fromMillis(now + BAN_DURATION_MS) : null,
            updatedAt: FieldValue.serverTimestamp()
        };
        if (banned) update.ipAddress = ipAddress;
        transaction.set(ref, update, { merge: true });
        return { banned, bannedUntil: banned ? now + BAN_DURATION_MS : 0 };
    });
}

async function rejectFailedKeyAttempt(db, ipHash, ipAddress, res) {
    const outcome = await recordFailedAttempt(db, ipHash, ipAddress);
    if (outcome.banned) {
        return res.status(403).json({ error: BANNED_MESSAGE, bannedUntil: outcome.bannedUntil });
    }
    return res.status(401).json({ error: "Lisans doğrulanamadı." });
}

function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

async function activateTemporaryLicense(db, hash, deviceId, userName, deviceHint, uid) {
    const ref = db.collection("temp_keys").doc(hash);
    let result;

    try {
        result = await db.runTransaction(async (transaction) => {
            const snapshot = await transaction.get(ref);
            const now = Date.now();
            if (!snapshot.exists) return null;
            const data = snapshot.data();

            if (data.active === false || (data.expiresAtMs && now >= Number(data.expiresAtMs))) {
                return null;
            }

            const maxUses = Number(data.maxUses) || 70;
            const durationHours = Number(data.durationHours) || 24;
            const usedDevices = Array.isArray(data.usedDevices) ? data.usedDevices : [];
            const usedCount = Number(data.usedCount) || usedDevices.length;

            if (usedDevices.includes(deviceId) || usedCount >= maxUses) return null;

            const expiresAt = now + durationHours * 3600 * 1000;
            const sessions = isRecord(data.sessions) ? { ...data.sessions } : {};
            const linkedUids = Array.isArray(data.linkedUids) ? [...data.linkedUids] : [];
            const session = {
                deviceId,
                userName,
                enteredAtMs: now,
                expiresAtMs: expiresAt,
                deviceHint,
                revoked: false
            };
            if (uid) {
                session.uid = uid;
                if (!linkedUids.includes(uid)) linkedUids.push(uid);
            }
            sessions[deviceId] = session;

            transaction.set(ref, {
                ...data,
                codeLabel: data.codeLabel || "",
                maxUses,
                durationHours,
                usedCount: usedCount + 1,
                usedDevices: [...usedDevices, deviceId],
                sessions,
                ...(uid ? { linkedUids } : {}),
                active: true,
                lastUsedAt: FieldValue.serverTimestamp()
            }, { merge: true });

            return {
                licenseHash: hash,
                isTemp: true,
                expiresAt,
                durationHours,
                codeLabel: data.codeLabel || "",
                isGoogleLinked: !!uid
            };
        });
    } catch (error) {
        console.error("Temporary license activation failed:", error.code || error.message);
        throw error;
    }

    return result;
}

async function validateStoredLicense(db, hash, deviceId, validKeyHashes, uid = "") {
    const tempSnapshot = await db.collection("temp_keys").doc(hash).get();
    const now = Date.now();

    if (tempSnapshot.exists) {
        const data = tempSnapshot.data();
        const session = data.sessions && data.sessions[deviceId];
        const expiresAt = Number(session && session.expiresAtMs);
        const valid = data.active !== false && !!session && session.revoked !== true &&
            (!uid || !session.uid || session.uid === uid) &&
            expiresAt > now && (!data.expiresAtMs || Number(data.expiresAtMs) > now);

        if (!valid) return null;
        return {
            licenseHash: hash,
            isTemp: true,
            expiresAt,
            durationHours: Number(data.durationHours) || 24,
            codeLabel: data.codeLabel || "",
            isGoogleLinked: !!session.uid
        };
    }

    if (!validKeyHashes.has(hash)) return null;
    const accessSnapshot = await db.collection("access_keys").doc(hash).get();
    if (!accessSnapshot.exists) return null;
    const data = accessSnapshot.data();
    if (data.used !== true || data.revoked === true || data.deviceId !== deviceId ||
        (uid && data.uid && data.uid !== uid)) {
        return null;
    }

    return { licenseHash: hash, isTemp: false, isGoogleLinked: !!data.uid };
}

function isActiveTempSession(data, session, now) {
    const expiresAt = Number(session && session.expiresAtMs);
    return data.active !== false && !!session && session.revoked !== true &&
        expiresAt > now && (!data.expiresAtMs || Number(data.expiresAtMs) > now);
}

function toTempLicense(hash, data, session) {
    return {
        licenseHash: hash,
        isTemp: true,
        expiresAt: Number(session.expiresAtMs),
        durationHours: Number(data.durationHours) || 24,
        codeLabel: data.codeLabel || "",
        isGoogleLinked: !!session.uid
    };
}

async function bindDeviceAccessKey(db, document, deviceId, uid, validKeyHashes, submittedHash, state) {
    if (!validKeyHashes.has(document.id)) return null;
    const ref = document.ref;
    return db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(ref);
        if (!snapshot.exists) return null;
        const data = snapshot.data();
        if (data.used !== true || data.revoked === true || data.deviceId !== deviceId ||
            (data.uid && data.uid !== uid)) {
            return null;
        }
        if (!data.uid) {
            if (submittedHash !== document.id) {
                if (state) state.hashMismatch = true;
                return null;
            }
            transaction.update(ref, { uid });
        }
        return { licenseHash: document.id, isTemp: false, isGoogleLinked: true };
    });
}

async function bindDeviceTempLicense(db, document, deviceId, uid, submittedHash, state) {
    const ref = document.ref;
    return db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(ref);
        if (!snapshot.exists) return null;
        const data = snapshot.data();
        const session = data.sessions && data.sessions[deviceId];
        if (!isActiveTempSession(data, session, Date.now()) || (session.uid && session.uid !== uid)) {
            return null;
        }
        if (!session.uid) {
            if (submittedHash !== document.id) {
                if (state) state.hashMismatch = true;
                return null;
            }
            transaction.update(ref, {
                [`sessions.${deviceId}.uid`]: uid,
                linkedUids: FieldValue.arrayUnion(uid)
            });
        }
        return toTempLicense(document.id, data, { ...session, uid });
    });
}

async function findAccountLicense(db, uid, deviceId, validKeyHashes, submittedHash, state) {
    const keysByUid = await db.collection("access_keys").where("uid", "==", uid).get();
    for (const document of keysByUid.docs) {
        const data = document.data();
        if (validKeyHashes.has(document.id) && data.used === true && data.revoked !== true) {
            return { licenseHash: document.id, isTemp: false, isGoogleLinked: true };
        }
    }

    const tempKeysByUid = await db.collection("temp_keys").where("linkedUids", "array-contains", uid).get();
    for (const document of tempKeysByUid.docs) {
        const data = document.data();
        const session = data.sessions && data.sessions[deviceId];
        if (session && session.uid === uid && isActiveTempSession(data, session, Date.now())) {
            return toTempLicense(document.id, data, session);
        }
    }

    const keysByDevice = await db.collection("access_keys").where("deviceId", "==", deviceId).get();
    for (const document of keysByDevice.docs) {
        const license = await bindDeviceAccessKey(db, document, deviceId, uid, validKeyHashes, submittedHash, state);
        if (license) return license;
    }

    const tempKeysByDevice = await db.collection("temp_keys").where("usedDevices", "array-contains", deviceId).get();
    for (const document of tempKeysByDevice.docs) {
        const license = await bindDeviceTempLicense(db, document, deviceId, uid, submittedHash, state);
        if (license) return license;
    }

    return null;
}

async function updateLicenseProfile(db, license, deviceId, userName) {
    try {
        if (license.isTemp) {
            await db.collection("temp_keys").doc(license.licenseHash).update({
                [`sessions.${deviceId}.userName`]: userName
            });
        } else {
            await db.collection("access_keys").doc(license.licenseHash).update({ userName });
        }
    } catch (error) {
        console.error("License profile update failed:", error.code || error.message);
    }
}

async function getCourseContent(db) {
    const snapshot = await db.collection("course_content").get();
    const customLessonsSnapshot = await db.collection("custom_lessons").orderBy("createdAt", "asc").get();
    const datasets = Object.create(null);
    const lessons = [];
    const customLessons = customLessonsSnapshot.docs.map((document) => {
        const value = document.data();
        return {
            cloudDocId: document.id,
            id: `cl-${document.id}`,
            title: typeof value.title === "string" ? value.title : "",
            tag: typeof value.tag === "string" ? value.tag : "",
            weekId: typeof value.weekId === "string" ? value.weekId : "w1-2",
            order: typeof value.order === "string" || typeof value.order === "number" ? value.order : "",
            summary: typeof value.summary === "string" ? value.summary : "",
            code: typeof value.code === "string" ? value.code : "",
            output: typeof value.output === "string" ? value.output : "",
            notes: Array.isArray(value.notes) ? value.notes.filter((note) => typeof note === "string") : []
        };
    });

    snapshot.forEach((document) => {
        const value = document.data();
        if (value.type === "dataset" && typeof value.name === "string") {
            datasets[value.name] = value.content;
        } else if (value.type === "lesson") {
            const lesson = { ...value };
            delete lesson.type;
            delete lesson.updatedAt;
            lesson.id = lesson.id || document.id.replace(/^lesson_/, "");
            lessons.push(lesson);
        }
    });

    const missing = REQUIRED_DATASETS.filter((name) =>
        !Object.prototype.hasOwnProperty.call(datasets, name)
    );
    const invalid = missing.length ||
        !Array.isArray(datasets.OFFICIAL_COURSE_EXAMS) ||
        !isRecord(datasets.WEEKLY_QUIZ_QUESTIONS) ||
        !Array.isArray(datasets.FINAL_PREP_TASKS) ||
        !Array.isArray(datasets.FINAL_PREP_QUESTIONS) ||
        !isRecord(datasets.BUG_HUNT) ||
        !isRecord(datasets.FLASHCARDS) ||
        !isRecord(datasets.PRACTICE_TASKS) ||
        !lessons.length;

    if (invalid) throw new Error("course_content collection is incomplete or invalid");

    lessons.sort((a, b) =>
        String(a.order || "").localeCompare(String(b.order || ""), undefined, { numeric: true }) ||
        String(a.id).localeCompare(String(b.id))
    );
    return { datasets, lessons, customLessons };
}

function getDemoCourseContent(content) {
    const lessons = content.lessons.filter((lesson) =>
        (!lesson.weekId || lesson.weekId === DEMO_WEEK_ID) && lesson.extra !== true
    );
    if (!lessons.length) throw new Error("First-week demo lesson is missing");

    const datasets = content.datasets;
    return {
        datasets: {
            OFFICIAL_COURSE_EXAMS: [],
            WEEKLY_QUIZ_QUESTIONS: {
                [DEMO_WEEK_ID]: Array.isArray(datasets.WEEKLY_QUIZ_QUESTIONS[DEMO_WEEK_ID])
                    ? datasets.WEEKLY_QUIZ_QUESTIONS[DEMO_WEEK_ID]
                    : []
            },
            FINAL_PREP_TASKS: [],
            FINAL_PREP_QUESTIONS: [],
            BUG_HUNT: {},
            FLASHCARDS: {},
            PRACTICE_TASKS: {
                [DEMO_WEEK_ID]: Array.isArray(datasets.PRACTICE_TASKS[DEMO_WEEK_ID])
                    ? datasets.PRACTICE_TASKS[DEMO_WEEK_ID]
                    : []
            }
        },
        lessons: [lessons[0]],
        customLessons: []
    };
}

async function getCachedDemoContent(db) {
    if (demoContentCache && demoContentCache.expiresAt > Date.now()) {
        return demoContentCache.content;
    }

    const content = getDemoCourseContent(await getCourseContent(db));
    demoContentCache = {
        content,
        expiresAt: Date.now() + DEMO_CONTENT_CACHE_TTL_MS
    };
    return content;
}

export default async function contentHandler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "Yalnızca POST istekleri desteklenir." });
    }

    const body = parseBody(req);
    if (!isRecord(body)) return res.status(400).json({ error: "Geçersiz JSON gövdesi." });

    const hasLicenseKey = !!(body && Object.prototype.hasOwnProperty.call(body, "licenseKey"));
    const hasLicenseHash = !!(body && Object.prototype.hasOwnProperty.call(body, "licenseHash"));
    const candidateDeviceId = body && typeof body.deviceId === "string" ? body.deviceId : "";
    let clientIp = "";
    let ipHash = "";
    let reservationId = "";
    let db;
    try {
        db = getDatabase();
        if (Object.hasOwn(body, "examToken")) return await examInvite(db, req.headers.host, body, res);
        if (hasLicenseKey) {
            clientIp = getClientIp(req);
            if (!clientIp) {
                return res.status(500).json({ error: "İstemci IP adresi belirlenemedi." });
            }
            ipHash = sha256(clientIp);
            const reservation = await reserveKeyAttempt(db, ipHash);
            if (reservation.banned) {
                return res.status(403).json({
                    error: BANNED_MESSAGE,
                    bannedUntil: reservation.bannedUntil
                });
            }
            if (reservation.rateLimited) {
                return res.status(429).json({ error: RATE_LIMIT_MESSAGE });
            }
            reservationId = reservation.reservationId;
        }
    } catch (error) {
        console.error("Content service initialization failed:", error.code || error.message);
        return res.status(500).json({ error: "İçerik servisi şu anda kullanılamıyor." });
    }

    const refundKeyAttempt = async () => {
        if (!reservationId) return true;
        try {
            await releaseKeyAttempt(db, ipHash, reservationId);
            reservationId = "";
            return true;
        } catch (error) {
            console.error("Successful license attempt could not be refunded:", error.code || error.message);
            return false;
        }
    };

    let demoConfig;
    try {
        demoConfig = getDemoKeyConfig();
    } catch (error) {
        console.error("Demo license configuration is invalid:", error.message);
        return res.status(500).json({ error: "Deneme lisansı yapılandırması eksik." });
    }

    let submittedHash = "";
    if (hasLicenseKey !== hasLicenseHash && /^[A-Za-z0-9_-]{6,100}$/.test(candidateDeviceId)) {
        if (hasLicenseKey && typeof body.licenseKey === "string") {
            const key = body.licenseKey.trim().toUpperCase();
            if (key && key.length <= 128) submittedHash = sha256(key);
        } else if (hasLicenseHash && typeof body.licenseHash === "string") {
            const hash = body.licenseHash.trim().toLowerCase();
            if (/^[a-f0-9]{64}$/.test(hash)) submittedHash = hash;
        }
    }

    let uid = "";
    try {
        const token = getBearerToken(req);
        if (token) {
            const decodedToken = await getAuth(getFirebaseApp()).verifyIdToken(token);
            if (!decodedToken || typeof decodedToken.uid !== "string" || !decodedToken.uid) {
                throw new Error("Firebase ID token does not contain a UID");
            }
            if (!decodedToken.firebase || decodedToken.firebase.sign_in_provider !== "google.com") {
                throw new Error("Firebase ID token is not from Google sign-in");
            }
            uid = decodedToken.uid;
        }
    } catch (error) {
        console.warn("Firebase ID token verification failed:", error.code || error.message);
        if (hasLicenseKey) return rejectFailedKeyAttempt(db, ipHash, clientIp, res);
        return res.status(401).json({ error: "Google oturumu doğrulanamadı." });
    }

    const isDemoCandidate = !!(demoConfig.hash && submittedHash === demoConfig.hash);
    if (isDemoCandidate) {
        if (!demoConfig.enabled) {
            if (!await refundKeyAttempt()) {
                return res.status(500).json({ error: "İçerik servisi şu anda kullanılamıyor." });
            }
            return res.status(401).json({ error: "Deneme modu şu anda kapalı." });
        }

        const license = { licenseHash: demoConfig.hash, isTemp: false, isDemo: true };
        if (!await refundKeyAttempt()) {
            return res.status(500).json({ error: "İçerik servisi şu anda kullanılamıyor." });
        }
        if (body.validateOnly === true) {
            return res.status(200).json({ ok: true, valid: true, ...license });
        }
        try {
            const content = await getCachedDemoContent(db);
            return res.status(200).json({ ok: true, ...license, content });
        } catch (error) {
            console.error("Demo content request failed:", error.code || error.message);
            return res.status(500).json({ error: "Deneme içerikleri şu anda yüklenemiyor." });
        }
    }

    const deviceId = typeof body.deviceId === "string" ? body.deviceId : "";
    if (!/^[A-Za-z0-9_-]{6,100}$/.test(deviceId)) {
        if (hasLicenseKey) return rejectFailedKeyAttempt(db, ipHash, clientIp, res);
        return res.status(400).json({ error: "Geçersiz cihaz kimliği." });
    }

    if (hasLicenseKey && hasLicenseHash) {
        return rejectFailedKeyAttempt(db, ipHash, clientIp, res);
    }

    if (body.accountLookup === true && !uid && !hasLicenseKey) {
        return res.status(401).json({ error: "Google ile giriş yapmanız gerekiyor." });
    }

    let validKeyHashes;
    try {
        validKeyHashes = getValidKeyHashes();
    } catch (error) {
        console.error("License allowlist is not configured:", error.message);
        return res.status(500).json({ error: "Lisans servisi yapılandırması eksik." });
    }

    let accountLicense = null;
    const lookupState = { hashMismatch: false };
    if (uid) {
        try {
            accountLicense = await findAccountLicense(db, uid, deviceId, validKeyHashes, submittedHash, lookupState);
        } catch (error) {
            console.error("Google account license lookup failed:", error.code || error.message);
            return res.status(500).json({ error: "Lisans hesabı şu anda doğrulanamıyor." });
        }
    }

    let storedLicense = null;
    if (!hasLicenseKey && !accountLicense && hasLicenseHash && typeof body.licenseHash === "string") {
        const hash = body.licenseHash.trim().toLowerCase();
        if (/^[a-f0-9]{64}$/.test(hash)) {
            try {
                storedLicense = await validateStoredLicense(db, hash, deviceId, validKeyHashes, uid);
            } catch (error) {
                console.error("Stored license lookup failed:", error.code || error.message);
                return res.status(500).json({ error: "Lisans servisi şu anda kullanılamıyor." });
            }
        }
    }

    if (accountLicense && (!hasLicenseKey || submittedHash === accountLicense.licenseHash)) {
        try {
            if (hasLicenseKey && !await refundKeyAttempt()) {
                return res.status(500).json({ error: "İçerik servisi şu anda kullanılamıyor." });
            }
            if (body.updateProfile === true && typeof body.userName === "string") {
                await updateLicenseProfile(db, accountLicense, deviceId, body.userName.slice(0, 40));
            }
            if (body.validateOnly === true) {
                return res.status(200).json({ ok: true, valid: true, ...accountLicense });
            }
            const content = await getCourseContent(db);
            return res.status(200).json({ ok: true, ...accountLicense, content });
        } catch (error) {
            console.error("Google account license request failed:", error.code || error.message);
            return res.status(500).json({ error: "Lisans hesabı şu anda doğrulanamıyor." });
        }
    }

    if (body.accountLookup === true && !hasLicenseKey) {
        if (!accountLicense && lookupState.hashMismatch) {
            try {
                if (!clientIp) clientIp = getClientIp(req);
                if (!clientIp) return res.status(500).json({ error: "İstemci IP adresi belirlenemedi." });
                if (!ipHash) ipHash = sha256(clientIp);
                return await rejectFailedKeyAttempt(db, ipHash, clientIp, res);
            } catch (error) {
                console.error("Failed attempt could not be recorded:", error.code || error.message);
                return res.status(500).json({ error: "İçerik servisi şu anda kullanılamıyor." });
            }
        }
        return res.status(404).json({
            error: "Bu Google hesabına veya cihaza bağlı etkin bir lisans bulunamadı.",
            code: "LICENSE_NOT_FOUND"
        });
    }

    if (!hasLicenseKey && !hasLicenseHash) {
        return res.status(401).json({ error: "Lisans doğrulanamadı." });
    }

    let rawKey = "";
    let storedHash = "";
    if (hasLicenseKey) {
        if (typeof body.licenseKey !== "string") {
            return rejectFailedKeyAttempt(db, ipHash, clientIp, res);
        }
        rawKey = body.licenseKey.trim().toUpperCase();
        if (!rawKey || rawKey.length > 128) {
            return rejectFailedKeyAttempt(db, ipHash, clientIp, res);
        }
    } else {
        if (typeof body.licenseHash !== "string") {
            return res.status(401).json({ error: "Lisans doğrulanamadı." });
        }
        storedHash = body.licenseHash.trim().toLowerCase();
        if (!/^[a-f0-9]{64}$/.test(storedHash)) {
            return res.status(401).json({ error: "Lisans doğrulanamadı." });
        }
    }

    try {
        let license;

        if (rawKey) {
            const hash = sha256(rawKey);
            const tempSnapshot = await db.collection("temp_keys").doc(hash).get();
            if (tempSnapshot.exists) {
                license = await activateTemporaryLicense(
                    db,
                    hash,
                    deviceId,
                    typeof body.userName === "string" ? body.userName.slice(0, 40) : "",
                    typeof body.deviceHint === "string" ? body.deviceHint.slice(0, 80) : "web",
                    uid
                );
            } else if (validKeyHashes.has(hash)) {
                const ref = db.collection("access_keys").doc(hash);
                const activated = await db.runTransaction(async (transaction) => {
                    const snapshot = await transaction.get(ref);
                    const data = snapshot.exists ? snapshot.data() : {};
                    if (data.revoked === true || data.used === true) return false;
                    const update = {
                        used: true,
                        usedAt: FieldValue.serverTimestamp(),
                        deviceHint: typeof body.deviceHint === "string" ? body.deviceHint.slice(0, 80) : "web",
                        deviceId,
                        ...(uid ? { uid } : {})
                    };
                    if (typeof body.userName === "string" && body.userName.trim()) {
                        update.userName = body.userName.slice(0, 40);
                    }
                    transaction.set(ref, update, { merge: true });
                    return true;
                });
                if (activated) license = { licenseHash: hash, isTemp: false, isGoogleLinked: !!uid };
            }
        } else {
            license = storedLicense;
        }

        if (!license) {
            if (hasLicenseKey) return rejectFailedKeyAttempt(db, ipHash, clientIp, res);
            return res.status(401).json({ error: "Lisans doğrulanamadı." });
        }
        if (hasLicenseKey && !await refundKeyAttempt()) {
            return res.status(500).json({ error: "İçerik servisi şu anda kullanılamıyor." });
        }
        if (body.updateProfile === true && typeof body.userName === "string") {
            await updateLicenseProfile(db, license, deviceId, body.userName.slice(0, 40));
        }
        if (body.validateOnly === true) {
            return res.status(200).json({ ok: true, valid: true, ...license });
        }

        const content = await getCourseContent(db);
        return res.status(200).json({ ok: true, ...license, content });
    } catch (error) {
        console.error("Content API request failed:", error.code || error.message);
        return res.status(500).json({ error: "İçerik servisi şu anda kullanılamıyor." });
    }
};
