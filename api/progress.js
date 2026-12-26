import { getAuth } from "firebase-admin/auth";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { getValidKeyHashes } from "./license-utils.js";

const MAX_PROGRESS_BYTES = 800 * 1024;
const EMPTY_PROGRESS = {
    course: {
        completedLessons: [],
        completedTasks: [],
        quizAnswers: {},
        weeklyProgress: {},
        favoriteLessons: [],
        resetAt: 0,
        itemChanges: { lessons: {}, favorites: {} }
    },
    finalPrep: { answers: {}, drafts: {}, completed: [], answersResetAt: 0 },
    notes: { notes: [], active: null, deleted: [] },
    study: { cleared: {}, bug: {} }
};

function isRecord(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

function getFirebaseApp() {
    const rawServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
    if (!rawServiceAccount) throw new Error("FIREBASE_SERVICE_ACCOUNT is not configured");

    let serviceAccount;
    try {
        serviceAccount = JSON.parse(rawServiceAccount);
    } catch {
        throw new Error("FIREBASE_SERVICE_ACCOUNT is not valid JSON");
    }

    return getApps().length
        ? getApps()[0]
        : initializeApp({ credential: cert(serviceAccount) });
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

async function hasActiveLicenseForUid(db, uid, validKeyHashes) {
    const keySnapshot = await db.collection("access_keys").where("uid", "==", uid).get();
    if (keySnapshot.docs.some((document) => {
        const data = document.data();
        return validKeyHashes.has(document.id) && data.used === true && data.revoked !== true;
    })) {
        return true;
    }

    const tempSnapshot = await db.collection("temp_keys").where("linkedUids", "array-contains", uid).get();
    const now = Date.now();
    return tempSnapshot.docs.some((document) => {
        const data = document.data();
        if (data.active === false || (data.expiresAtMs && Number(data.expiresAtMs) <= now)) return false;
        if (!isRecord(data.sessions)) return false;
        return Object.values(data.sessions).some((session) =>
            isRecord(session) && session.uid === uid && session.revoked !== true &&
            Number(session.expiresAtMs) > now
        );
    });
}

function parseBody(req) {
    if (isRecord(req.body)) return req.body;
    if (typeof req.body !== "string") return null;
    try {
        return JSON.parse(req.body);
    } catch {
        return null;
    }
}

function cleanString(value, maxLength = 200) {
    return typeof value === "string" ? value.slice(0, maxLength) : "";
}

function cleanPrimitive(value) {
    if (typeof value === "string") return value.slice(0, 500);
    if (typeof value === "number" && Number.isFinite(value)) return value;
    if (typeof value === "boolean" || value === null) return value;
    return undefined;
}

function cleanMap(value, transform = cleanPrimitive, maxEntries = 5000) {
    const result = {};
    if (!isRecord(value)) return result;
    for (const [key, entry] of Object.entries(value).slice(0, maxEntries)) {
        if (!key || key.length > 150 || ["__proto__", "constructor", "prototype"].includes(key)) continue;
        const cleaned = transform(entry);
        if (cleaned !== undefined) result[key] = cleaned;
    }
    return result;
}

function cleanArray(value, maxItems = 5000) {
    if (!Array.isArray(value)) return [];
    return [...new Set(value.slice(0, maxItems).filter((entry) =>
        (typeof entry === "string" && entry.length <= 200) ||
        (typeof entry === "number" && Number.isFinite(entry))
    ))];
}

function cleanNotes(value) {
    if (!Array.isArray(value)) return [];
    return value.slice(0, 200).filter((note) => isRecord(note) && typeof note.id === "string" && note.id.length > 0)
        .map((note) => ({
            id: cleanString(note.id, 100),
            title: cleanString(note.title, 200),
            html: cleanString(note.html, 150000),
            updated: Number.isFinite(note.updated) ? note.updated : 0
        }));
}

function cleanDeletedNotes(value) {
    if (!Array.isArray(value)) return [];
    return value.slice(-2000).filter((item) =>
        isRecord(item) && typeof item.id === "string" && item.id.length > 0 && Number.isFinite(item.deletedAt)
    ).map((item) => ({ id: cleanString(item.id, 100), deletedAt: item.deletedAt }));
}

function cleanItemChanges(value) {
    const cleanChanges = (changes) => cleanMap(changes, (change) => {
        if (!isRecord(change) || typeof change.value !== "boolean") return undefined;
        return {
            value: change.value,
            updated: Number.isFinite(change.updated) ? change.updated : 0
        };
    });
    const changes = isRecord(value) ? value : {};
    return {
        lessons: cleanChanges(changes.lessons),
        favorites: cleanChanges(changes.favorites)
    };
}

function cleanWeeklyProgress(value) {
    const result = {};
    if (!isRecord(value)) return result;
    for (const [weekId, progress] of Object.entries(value).slice(0, 100)) {
        if (!/^[A-Za-z0-9_-]{1,80}$/.test(weekId) || !isRecord(progress)) continue;
        result[weekId] = {
            quizAnswers: cleanMap(progress.quizAnswers),
            completedTasks: cleanArray(progress.completedTasks)
        };
    }
    return result;
}

function sanitizeProgress(value) {
    const progress = isRecord(value) ? value : {};
    const course = isRecord(progress.course) ? progress.course : {};
    const finalPrep = isRecord(progress.finalPrep) ? progress.finalPrep : {};
    const notes = isRecord(progress.notes) ? progress.notes : {};
    const study = isRecord(progress.study) ? progress.study : {};
    const noteItems = cleanNotes(notes.notes);
    const deletedNotes = cleanDeletedNotes(notes.deleted);
    const active = typeof notes.active === "string" && noteItems.some((note) => note.id === notes.active)
        ? cleanString(notes.active, 100)
        : noteItems.length ? noteItems[0].id : null;

    return {
        course: {
            completedLessons: cleanArray(course.completedLessons),
            completedTasks: cleanArray(course.completedTasks),
            quizAnswers: cleanMap(course.quizAnswers),
            weeklyProgress: cleanWeeklyProgress(course.weeklyProgress),
            favoriteLessons: cleanArray(course.favoriteLessons),
            resetAt: Number.isFinite(course.resetAt) ? course.resetAt : 0,
            itemChanges: cleanItemChanges(course.itemChanges)
        },
        finalPrep: {
            answers: cleanMap(finalPrep.answers),
            drafts: cleanMap(finalPrep.drafts, (draft) =>
                typeof draft === "string" ? draft.slice(0, 80000) : undefined
            ),
            completed: cleanArray(finalPrep.completed),
            answersResetAt: Number.isFinite(finalPrep.answersResetAt) ? finalPrep.answersResetAt : 0
        },
        notes: { notes: noteItems, active, deleted: deletedNotes },
        study: {
            cleared: cleanMap(study.cleared, (cleared) => typeof cleared === "boolean" ? cleared : undefined),
            bug: cleanMap(study.bug, (entry) => {
                if (!isRecord(entry)) return undefined;
                const level = cleanPrimitive(entry.l);
                return {
                    r: cleanString(entry.r, 20),
                    ...(level !== undefined ? { l: level } : {})
                };
            })
        }
    };
}

function mergeMaps(local, cloud) {
    return { ...cloud, ...local };
}

function mergeArrays(local, cloud) {
    return [...new Set([...cloud, ...local])];
}

function mergeNotes(local, cloud) {
    const notesById = new Map(cloud.notes.map((note) => [note.id, note]));
    for (const note of local.notes) {
        const existing = notesById.get(note.id);
        if (!existing || note.updated >= existing.updated) notesById.set(note.id, note);
    }
    const deletedById = new Map(cloud.deleted.map((item) => [item.id, item.deletedAt]));
    for (const item of local.deleted) {
        deletedById.set(item.id, Math.max(deletedById.get(item.id) || 0, item.deletedAt));
    }
    return {
        notes: [...notesById.values()].filter((note) => (deletedById.get(note.id) || 0) < note.updated),
        deleted: [...deletedById.entries()].map(([id, deletedAt]) => ({ id, deletedAt }))
    };
}

function mergeItemChanges(local, cloud) {
    const mergeChanges = (localChanges, cloudChanges) => {
        const result = { ...cloudChanges };
        for (const [id, change] of Object.entries(localChanges)) {
            if (!result[id] || change.updated >= result[id].updated) result[id] = change;
        }
        return result;
    };
    return {
        lessons: mergeChanges(local.lessons, cloud.lessons),
        favorites: mergeChanges(local.favorites, cloud.favorites)
    };
}

function applyItemChanges(items, changes, resetAt = 0) {
    const result = new Set(items);
    for (const [id, change] of Object.entries(changes)) {
        if (change.updated <= resetAt) continue;
        if (change.value) result.add(id);
        else result.delete(id);
    }
    return [...result];
}

export function mergeProgress(localValue, cloudValue) {
    const local = sanitizeProgress(localValue);
    const cloud = sanitizeProgress(cloudValue);
    const localResetAt = local.course.resetAt;
    const cloudResetAt = cloud.course.resetAt;
    const useLocalCourse = localResetAt > cloudResetAt;
    const useCloudCourse = cloudResetAt > localResetAt;
    const mergedResetAt = Math.max(localResetAt, cloudResetAt);
    const weekIds = new Set([
        ...Object.keys(local.course.weeklyProgress),
        ...Object.keys(cloud.course.weeklyProgress)
    ]);
    const weeklyProgress = {};

    for (const weekId of weekIds) {
        const localWeek = local.course.weeklyProgress[weekId] || {};
        const cloudWeek = cloud.course.weeklyProgress[weekId] || {};
        weeklyProgress[weekId] = {
            quizAnswers: mergeMaps(localWeek.quizAnswers || {}, cloudWeek.quizAnswers || {}),
            completedTasks: mergeArrays(localWeek.completedTasks || [], cloudWeek.completedTasks || [])
        };
    }

    const mergedNotes = mergeNotes(local.notes, cloud.notes);
    const notes = mergedNotes.notes;
    const activeNote = notes.some((note) => note.id === local.notes.active)
        ? local.notes.active
        : notes.some((note) => note.id === cloud.notes.active)
            ? cloud.notes.active
            : notes[0]?.id || null;
    const itemChanges = mergeItemChanges(local.course.itemChanges, cloud.course.itemChanges);
    const selectedCourse = useLocalCourse ? local.course : cloud.course;
    const completedLessons = useLocalCourse || useCloudCourse
        ? selectedCourse.completedLessons
        : mergeArrays(local.course.completedLessons, cloud.course.completedLessons);
    const mergedFavorites = applyItemChanges(
        mergeArrays(local.course.favoriteLessons, cloud.course.favoriteLessons),
        itemChanges.favorites
    );
    const finalPrepAnswers = local.finalPrep.answersResetAt > cloud.finalPrep.answersResetAt
        ? local.finalPrep.answers
        : cloud.finalPrep.answersResetAt > local.finalPrep.answersResetAt
            ? cloud.finalPrep.answers
            : mergeMaps(local.finalPrep.answers, cloud.finalPrep.answers);
    const selectedWeeklyProgress = useLocalCourse
        ? local.course.weeklyProgress
        : useCloudCourse
            ? cloud.course.weeklyProgress
            : weeklyProgress;

    return {
        course: {
            completedLessons: applyItemChanges(completedLessons, itemChanges.lessons, mergedResetAt),
            completedTasks: useLocalCourse || useCloudCourse
                ? selectedCourse.completedTasks
                : mergeArrays(local.course.completedTasks, cloud.course.completedTasks),
            quizAnswers: useLocalCourse || useCloudCourse
                ? selectedCourse.quizAnswers
                : mergeMaps(local.course.quizAnswers, cloud.course.quizAnswers),
            weeklyProgress: selectedWeeklyProgress,
            favoriteLessons: mergedFavorites,
            resetAt: mergedResetAt,
            itemChanges
        },
        finalPrep: {
            answers: finalPrepAnswers,
            drafts: mergeMaps(local.finalPrep.drafts, cloud.finalPrep.drafts),
            completed: mergeArrays(local.finalPrep.completed, cloud.finalPrep.completed),
            answersResetAt: Math.max(local.finalPrep.answersResetAt, cloud.finalPrep.answersResetAt)
        },
        notes: { notes, active: activeNote, deleted: mergedNotes.deleted },
        study: {
            cleared: mergeMaps(local.study.cleared, cloud.study.cleared),
            bug: mergeMaps(local.study.bug, cloud.study.bug)
        }
    };
}

export default async function progressHandler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "GET" && req.method !== "PUT") {
        res.setHeader("Allow", "GET, PUT");
        return res.status(405).json({ error: "Yalnızca GET ve PUT istekleri desteklenir." });
    }

    const body = req.method === "PUT" ? parseBody(req) : null;
    if (req.method === "PUT" && !body) {
        return res.status(400).json({ error: "Geçersiz JSON gövdesi." });
    }
    if (req.method === "PUT" && !isRecord(body.progress)) {
        return res.status(400).json({ error: "İlerleme verisi geçersiz." });
    }
    if (req.method === "PUT" && Buffer.byteLength(JSON.stringify(body.progress), "utf8") > MAX_PROGRESS_BYTES) {
        return res.status(413).json({ error: "İlerleme verisi izin verilen boyutu aşıyor." });
    }

    let token;
    try {
        token = getBearerToken(req);
    } catch (error) {
        console.warn("Progress API authentication failed:", error.code || error.message);
        return res.status(401).json({ error: "Google oturumu doğrulanamadı." });
    }
    if (!token) return res.status(401).json({ error: "Google ile giriş yapmanız gerekiyor." });

    let auth;
    try {
        auth = getAuth(getFirebaseApp());
    } catch (error) {
        console.error("Progress API Firebase Auth initialization failed:", error.code || error.message);
        return res.status(500).json({ error: "İlerleme servisi şu anda kullanılamıyor." });
    }

    let decoded;
    try {
        decoded = await auth.verifyIdToken(token);
    } catch (error) {
        console.warn("Progress API token verification failed:", error.code || error.message);
        if (["auth/argument-error", "auth/id-token-expired", "auth/id-token-revoked", "auth/invalid-id-token", "auth/user-disabled"].includes(error.code)) {
            return res.status(401).json({ error: "Google oturumu doğrulanamadı." });
        }
        return res.status(500).json({ error: "Google oturumu şu anda doğrulanamıyor." });
    }
    if (!decoded || typeof decoded.uid !== "string" || !decoded.uid ||
        !decoded.firebase || decoded.firebase.sign_in_provider !== "google.com") {
        return res.status(401).json({ error: "Google oturumu doğrulanamadı." });
    }
    const uid = decoded.uid;

    try {
        const db = getFirestore(getFirebaseApp());
        let validKeyHashes;
        try {
            validKeyHashes = getValidKeyHashes();
        } catch (error) {
            console.error("Progress API license allowlist is not configured:", error.message);
            return res.status(500).json({ error: "Lisans servisi yapılandırması eksik." });
        }
        if (!await hasActiveLicenseForUid(db, uid, validKeyHashes)) {
            return res.status(403).json({ error: "Bulut eşitlemesi için bu Google hesabına bağlı etkin bir lisans gerekiyor." });
        }

        const ref = db.collection("user_progress").doc(uid);
        if (req.method === "GET") {
            const snapshot = await ref.get();
            return res.status(200).json({
                ok: true,
                progress: snapshot.exists ? sanitizeProgress(snapshot.data().progress) : sanitizeProgress(EMPTY_PROGRESS)
            });
        }

        const incoming = sanitizeProgress(body.progress);
        let mergedProgress;
        await db.runTransaction(async (transaction) => {
            const snapshot = await transaction.get(ref);
            const cloudProgress = snapshot.exists ? snapshot.data().progress : EMPTY_PROGRESS;
            mergedProgress = mergeProgress(incoming, cloudProgress);
            if (Buffer.byteLength(JSON.stringify(mergedProgress), "utf8") > MAX_PROGRESS_BYTES) {
                const error = new Error("Merged progress exceeds the Firestore document size limit");
                error.code = "progress/too-large";
                throw error;
            }
            transaction.set(ref, {
                progress: mergedProgress,
                updatedAt: FieldValue.serverTimestamp()
            }, { merge: true });
        });
        return res.status(200).json({ ok: true, progress: mergedProgress });
    } catch (error) {
        if (error.code === "progress/too-large") {
            return res.status(413).json({ error: "Birleşen ilerleme verisi izin verilen boyutu aşıyor." });
        }
        console.error("Progress API request failed:", error.code || error.message);
        return res.status(500).json({ error: "İlerleme verisi şu anda eşitlenemiyor." });
    }
}
