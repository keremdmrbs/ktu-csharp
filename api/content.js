"use strict";

const crypto = require("crypto");
const net = require("net");
const { cert, getApps, initializeApp } = require("firebase-admin/app");
const { FieldValue, Timestamp, getFirestore } = require("firebase-admin/firestore");

const FAILED_ATTEMPTS_PER_MINUTE = 3;
const TOTAL_FAILURES_BEFORE_BAN = 15;
const FAILURE_WINDOW_MS = 60 * 1000;
const BAN_DURATION_MS = 24 * 60 * 60 * 1000;
const RATE_LIMIT_MESSAGE = "Çok fazla deneme yaptınız, 1 dakika sonra tekrar deneyin.";
const BANNED_MESSAGE = "Çok fazla başarısız deneme nedeniyle erişiminiz 24 saat engellendi.";
const DEFAULT_TEMP_KEY_HASH = "8224604a2b7c32a9d3124aa4d3b09c441fd837d75c102e9cb877c0c19d7098dc";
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

function getDatabase() {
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
    return getFirestore(app);
}

function getValidKeyHashes() {
    const configuredHashes = process.env.VALID_KEY_HASHES;
    if (typeof configuredHashes !== "string" || !configuredHashes.trim()) {
        throw new Error("VALID_KEY_HASHES is not configured");
    }

    const hashes = configuredHashes.split(",").map((hash) => hash.trim()).filter(Boolean);
    if (!hashes.length) throw new Error("VALID_KEY_HASHES is empty");
    return new Set(hashes);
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

async function isIpBanned(db, ipHash) {
    const ref = db.collection("rate_limits").doc(ipHash);
    return db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(ref);
        if (!snapshot.exists) return false;

        const data = snapshot.data();
        const now = Date.now();
        const bannedUntil = getBanExpiry(data, now);
        if (bannedUntil > now) {
            if (!timestampToMillis(data.bannedUntil)) {
                transaction.set(ref, {
                    banned: true,
                    bannedUntil: Timestamp.fromMillis(bannedUntil)
                }, { merge: true });
            }
            return true;
        }

        if (data.banned === true || data.bannedUntil != null) {
            transaction.set(ref, {
                banned: false,
                bannedUntil: null,
                failedAttempts: 0,
                recentFailures: [],
                ipAddress: null,
                updatedAt: FieldValue.serverTimestamp()
            }, { merge: true });
        }
        return false;
    });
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

async function recordFailedAttempt(db, ipHash, ipAddress) {
    const ref = db.collection("rate_limits").doc(ipHash);
    return db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(ref);
        const data = snapshot.exists ? snapshot.data() : {};
        const now = Date.now();
        const bannedUntil = getBanExpiry(data, now);
        if (bannedUntil > now) return { banned: true, bannedUntil };

        const resetExpiredBan = data.banned === true || data.bannedUntil != null;
        const recentFailures = (resetExpiredBan ? [] : Array.isArray(data.recentFailures) ? data.recentFailures : [])
            .filter((timestamp) => Number.isFinite(timestamp) && timestamp > now - FAILURE_WINDOW_MS && timestamp <= now);
        if (recentFailures.length >= FAILED_ATTEMPTS_PER_MINUTE) {
            return { rateLimited: true };
        }

        recentFailures.push(now);
        const failedAttempts = (resetExpiredBan ? 0 : Math.max(0, Number(data.failedAttempts) || 0)) + 1;
        const banned = failedAttempts >= TOTAL_FAILURES_BEFORE_BAN;
        const update = {
            recentFailures,
            failedAttempts,
            banned,
            bannedUntil: banned ? Timestamp.fromMillis(now + BAN_DURATION_MS) : null,
            updatedAt: FieldValue.serverTimestamp()
        };
        if (banned) update.ipAddress = ipAddress;
        else if (resetExpiredBan) update.ipAddress = null;
        transaction.set(ref, update, { merge: true });
        return { banned, bannedUntil: banned ? now + BAN_DURATION_MS : 0 };
    });
}

async function rejectFailedAttempt(db, ipHash, ipAddress, res) {
    const outcome = await recordFailedAttempt(db, ipHash, ipAddress);
    if (outcome.banned) {
        return res.status(403).json({ error: BANNED_MESSAGE, bannedUntil: outcome.bannedUntil });
    }
    if (outcome.rateLimited) {
        return res.status(429).json({ error: RATE_LIMIT_MESSAGE });
    }
    return res.status(401).json({ error: "Lisans doğrulanamadı." });
}

function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

async function activateTemporaryLicense(db, hash, deviceId, userName, deviceHint) {
    const ref = db.collection("temp_keys").doc(hash);
    let result;

    try {
        result = await db.runTransaction(async (transaction) => {
            const snapshot = await transaction.get(ref);
            const now = Date.now();
            let data;

            if (!snapshot.exists) {
                if (hash !== DEFAULT_TEMP_KEY_HASH) return null;
                data = {
                    codeLabel: "KTU-5353-5353",
                    maxUses: 70,
                    durationHours: 24,
                    usedCount: 0,
                    usedDevices: [],
                    active: true,
                    createdAtMs: now
                };
            } else {
                data = snapshot.data();
            }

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
            sessions[deviceId] = {
                deviceId,
                userName,
                enteredAtMs: now,
                expiresAtMs: expiresAt,
                deviceHint,
                revoked: false
            };

            transaction.set(ref, {
                ...data,
                codeLabel: data.codeLabel || (hash === DEFAULT_TEMP_KEY_HASH ? "KTU-5353-5353" : ""),
                maxUses,
                durationHours,
                usedCount: usedCount + 1,
                usedDevices: [...usedDevices, deviceId],
                sessions,
                active: true,
                lastUsedAt: FieldValue.serverTimestamp()
            }, { merge: true });

            return {
                licenseHash: hash,
                isTemp: true,
                expiresAt,
                durationHours,
                codeLabel: data.codeLabel || (hash === DEFAULT_TEMP_KEY_HASH ? "KTU-5353-5353" : "")
            };
        });
    } catch (error) {
        console.error("Temporary license activation failed:", error.code || error.message);
        throw error;
    }

    return result;
}

async function validateStoredLicense(db, hash, deviceId, validKeyHashes) {
    const tempSnapshot = await db.collection("temp_keys").doc(hash).get();
    const now = Date.now();

    if (tempSnapshot.exists) {
        const data = tempSnapshot.data();
        const session = data.sessions && data.sessions[deviceId];
        const expiresAt = Number(session && session.expiresAtMs);
        const valid = data.active !== false && !!session && session.revoked !== true &&
            expiresAt > now && (!data.expiresAtMs || Number(data.expiresAtMs) > now);

        if (!valid) return null;
        return {
            licenseHash: hash,
            isTemp: true,
            expiresAt,
            durationHours: Number(data.durationHours) || 24,
            codeLabel: data.codeLabel || ""
        };
    }

    if (!validKeyHashes.has(hash)) return null;
    const accessSnapshot = await db.collection("access_keys").doc(hash).get();
    if (!accessSnapshot.exists) return null;
    const data = accessSnapshot.data();
    if (data.used !== true || data.revoked === true || data.deviceId !== deviceId) return null;

    return { licenseHash: hash, isTemp: false };
}

async function getCourseContent(db) {
    const snapshot = await db.collection("course_content").get();
    const datasets = Object.create(null);
    const lessons = [];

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
    return { datasets, lessons };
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
        lessons: [lessons[0]]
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

module.exports = async function contentHandler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    const body = req.method === "POST" ? parseBody(req) : null;
    const hasLicenseKey = !!(body && Object.prototype.hasOwnProperty.call(body, "licenseKey"));
    const hasLicenseHash = !!(body && Object.prototype.hasOwnProperty.call(body, "licenseHash"));
    let demoConfig = { enabled: false, hash: "" };
    if (req.method === "POST") {
        try {
            demoConfig = getDemoKeyConfig();
        } catch (error) {
            console.error("Demo license configuration is invalid:", error.message);
            return res.status(500).json({ error: "Deneme lisansı yapılandırması eksik." });
        }
    }

    const candidateDeviceId = body && typeof body.deviceId === "string" ? body.deviceId : "";
    let submittedHash = "";
    if (body && hasLicenseKey !== hasLicenseHash && /^[A-Za-z0-9_-]{6,100}$/.test(candidateDeviceId)) {
        if (hasLicenseKey && typeof body.licenseKey === "string") {
            const key = body.licenseKey.trim().toUpperCase();
            if (key && key.length <= 128) submittedHash = sha256(key);
        } else if (hasLicenseHash && typeof body.licenseHash === "string") {
            const hash = body.licenseHash.trim().toLowerCase();
            if (/^[a-f0-9]{64}$/.test(hash)) submittedHash = hash;
        }
    }

    const clientIp = getClientIp(req);
    if (!clientIp) {
        return res.status(500).json({ error: "İstemci IP adresi belirlenemedi." });
    }

    const ipHash = sha256(clientIp);
    let db;
    try {
        db = getDatabase();
        if (await isIpBanned(db, ipHash)) {
            return res.status(403).json({ error: BANNED_MESSAGE });
        }
    } catch (error) {
        console.error("Rate limit lookup failed:", error.code || error.message);
        return res.status(500).json({ error: "İçerik servisi şu anda kullanılamıyor." });
    }

    if (demoConfig.hash && submittedHash === demoConfig.hash) {
        if (!demoConfig.enabled) {
            return res.status(401).json({ error: "Deneme modu şu anda kapalı." });
        }

        const license = { licenseHash: demoConfig.hash, isTemp: false, isDemo: true };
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

    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "Yalnızca POST istekleri desteklenir." });
    }
    if (!body) return res.status(400).json({ error: "Geçersiz JSON gövdesi." });

    const deviceId = typeof body.deviceId === "string" ? body.deviceId : "";
    if (!/^[A-Za-z0-9_-]{6,100}$/.test(deviceId)) {
        return res.status(400).json({ error: "Geçersiz cihaz kimliği." });
    }

    let validKeyHashes;
    try {
        validKeyHashes = getValidKeyHashes();
    } catch (error) {
        console.error("License allowlist is not configured:", error.message);
        return res.status(500).json({ error: "Lisans servisi yapılandırması eksik." });
    }

    if (hasLicenseKey && hasLicenseHash) {
        return res.status(400).json({ error: "Geçersiz lisans isteği." });
    }
    if (!hasLicenseKey && !hasLicenseHash) {
        return res.status(401).json({ error: "Lisans doğrulanamadı." });
    }

    let rawKey = "";
    let storedHash = "";
    if (hasLicenseKey) {
        if (typeof body.licenseKey !== "string") {
            return rejectFailedAttempt(db, ipHash, clientIp, res);
        }
        rawKey = body.licenseKey.trim().toUpperCase();
        if (!rawKey || rawKey.length > 128) {
            return rejectFailedAttempt(db, ipHash, clientIp, res);
        }
    } else {
        if (typeof body.licenseHash !== "string") {
            return rejectFailedAttempt(db, ipHash, clientIp, res);
        }
        storedHash = body.licenseHash.trim().toLowerCase();
        if (!/^[a-f0-9]{64}$/.test(storedHash)) {
            return rejectFailedAttempt(db, ipHash, clientIp, res);
        }
    }

    try {
        let license;

        if (rawKey) {
            const hash = sha256(rawKey);
            const tempSnapshot = await db.collection("temp_keys").doc(hash).get();
            if (tempSnapshot.exists || hash === DEFAULT_TEMP_KEY_HASH) {
                license = await activateTemporaryLicense(
                    db,
                    hash,
                    deviceId,
                    typeof body.userName === "string" ? body.userName.slice(0, 40) : "",
                    typeof body.deviceHint === "string" ? body.deviceHint.slice(0, 80) : "web"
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
                        deviceId
                    };
                    if (typeof body.userName === "string" && body.userName.trim()) {
                        update.userName = body.userName.slice(0, 40);
                    }
                    transaction.set(ref, update, { merge: true });
                    return true;
                });
                if (activated) license = { licenseHash: hash, isTemp: false };
            }
        } else {
            license = await validateStoredLicense(db, storedHash, deviceId, validKeyHashes);
        }

        if (!license) return rejectFailedAttempt(db, ipHash, clientIp, res);
        if (body.updateProfile === true && typeof body.userName === "string") {
            const userName = body.userName.slice(0, 40);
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
