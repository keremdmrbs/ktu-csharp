import test from "node:test";
import assert from "node:assert/strict";
import { activeInvite, examInvite } from "../lib/exam-invite.js";

const token = "a".repeat(48);
const valid = { token, enabled: true, start: 10, end: 20 };

test("invite requires exact token, explicit enablement and a bounded server window", () => {
    for (const c of [undefined, {}, { ...valid, enabled: false }, { ...valid, end: "20" }]) {
        assert.equal(activeInvite(c, token, 15), false);
    }
    assert.equal(activeInvite(valid, token, 9), false);
    assert.equal(activeInvite(valid, token, 10), true);
    assert.equal(activeInvite(valid, token, 20), false);
    assert.equal(activeInvite(valid, "b".repeat(48), 15), false);
});

function fixture() {
    const config = { ...valid, start: 0, end: Date.now() + 60000 };
    const visits = new Set();
    const ref = {
        get: async () => ({ data: () => config }),
        collection: () => ({ doc: key => key })
    };
    const course = {
        doc: id => id === "exam_invite_preview.test" ? ref : { get: async () => ({ data: () => undefined }) },
        where: () => ({ get: async () => ({ docs: ["FINAL_PREP_TASKS", "FINAL_PREP_QUESTIONS", "FLASHCARDS"]
            .map(name => ({ data: () => ({ name, type: "dataset", content: [name] }) })) }) })
    };
    const db = {
        collection: () => course,
        runTransaction: fn => fn({
            get: key => key === ref ? ref.get() : { exists: visits.has(key) },
            create: key => visits.add(key),
            update: (_, patch) => Object.assign(config, patch)
        })
    };
    const call = (payload = {}, host = "preview.test") => examInvite(db, host,
        { examToken: token, deviceId: "device1", ...payload },
        { status: status => ({ json: data => ({ status, data }) }) });
    return { call, config };
}

test("only the two prep arrays are delivered, repeated visits and checks do not inflate counts", async () => {
    const { call, config } = fixture();
    const { data } = await call({ licenseKey: "ignored" });
    assert.deepEqual(Object.keys(data).sort(), ["ok", "questions", "remaining", "tasks"]);
    assert.deepEqual(data.tasks, ["FINAL_PREP_TASKS"]);
    assert.deepEqual(data.questions, ["FINAL_PREP_QUESTIONS"]);
    await call();
    assert.equal(config.visits, 1);
    const check = await call({ checkOnly: true, deviceId: "device2" });
    assert.deepEqual(Object.keys(check.data).sort(), ["ok", "remaining"]);
    assert.equal(config.visits, 1);
    await call({ deviceId: "device2" });
    assert.equal(config.visits, 2);
});

test("other hosts, disabled, revoked and rotated links are rejected", async () => {
    const { call, config } = fixture();
    assert.equal((await call({}, "live.test")).status, 403);
    config.enabled = false;
    assert.equal((await call()).status, 403);
    config.enabled = true;
    config.token = "b".repeat(48);
    assert.equal((await call({ checkOnly: true })).status, 403);
    config.token = "";
    assert.equal((await call({ examToken: "" })).status, 403);
    assert.equal(config.visits, undefined);
});
