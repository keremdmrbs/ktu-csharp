import { createHash } from "node:crypto";

const digest = value => createHash("sha256").update(value).digest("hex");

export function activeInvite(config, token, now) {
    return config?.enabled === true && typeof token === "string" &&
        /^[a-f0-9]{48}$/.test(token) && config.token === token &&
        Number.isSafeInteger(config.start) && Number.isSafeInteger(config.end) &&
        config.start <= now && now < config.end;
}

export async function examInvite(db, host, body, res) {
    const { examToken, deviceId, checkOnly } = body;
    const denied = () => res.status(403).json({ error: "Sınav bağlantısı geçersiz veya erişim şu anda kapalı." });
    if (typeof host !== "string" || !/^[a-z0-9.:-]{1,255}$/i.test(host) ||
        typeof deviceId !== "string" || !/^[\w-]{6,100}$/.test(deviceId) ||
        typeof examToken !== "string" || !/^[a-f0-9]{48}$/.test(examToken)) return denied();

    const course = db.collection("course_content");
    const ref = course.doc("exam_invite_" + host.toLowerCase());
    const config = (await ref.get()).data();
    if (!activeInvite(config, examToken, Date.now())) return denied();
    if (checkOnly === true) return res.status(200).json({ ok: true, remaining: config.end - Date.now() });

    // Never serialize lessons, custom lessons or unrelated datasets for this route.
    const rows = await course.where("name", "in", ["FINAL_PREP_TASKS", "FINAL_PREP_QUESTIONS"]).get();
    const prep = new Map(rows.docs.map(row => row.data()).filter(row => row.type === "dataset")
        .map(row => [row.name, row.content]));
    const tasks = prep.get("FINAL_PREP_TASKS");
    const questions = prep.get("FINAL_PREP_QUESTIONS");
    if (!Array.isArray(tasks) || !Array.isArray(questions)) throw new Error("Missing exam data");

    const visitor = ref.collection("visits").doc(digest(examToken + ":" + deviceId));
    const end = await db.runTransaction(async tx => {
        const current = (await tx.get(ref)).data();
        if (!activeInvite(current, examToken, Date.now())) return 0;
        if (!(await tx.get(visitor)).exists) {
            tx.create(visitor, { expiresAt: new Date(current.end) });
            tx.update(ref, { visits: (current.visits || 0) + 1 });
        }
        return current.end;
    });
    const remaining = end - Date.now();
    if (remaining <= 0) return denied();
    return res.status(200).json({ ok: true, remaining, tasks, questions });
}
