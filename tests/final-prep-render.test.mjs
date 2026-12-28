import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";

const app = readFileSync(new URL("../script.js", import.meta.url), "utf8");
const source = app.slice(app.indexOf("        function renderFinalPrepTest("),
    app.indexOf("        function checkFinalPrepTask()"));

function fixture() {
    const ids = new Map();
    const card = { outerHTML: "" };
    const host = { writes: 0, html: "", contains: el => el === card,
        set innerHTML(v) { this.writes++; this.html = v; },
        get innerHTML() { return this.html; } };
    ids.set("prep-quiz-container", host);
    for (const id of ["prep-test-score", "prep-test-progress", "prep-count-easy", "prep-count-medium", "prep-count-hard"]) ids.set(id, {});
    const questions = Array.from({ length: 53 }, (_, i) => ({
        id: "q" + i, level: i % 2 ? "Orta" : "Kolay", question: "C# soru <1>", options: ["a", "b"], correct: 1, explanation: "Açıklama"
    }));
    const state = { answers: {} };
    const ui = { filter: "all" };
    const document = { getElementById: id => ids.get(id), querySelectorAll: () => [] };
    const render = new Function("document", "FINAL_PREP_QUESTIONS", "finalPrepState", "finalPrepUi", "escapeHtml", "prepLevelClass",
        source + "\nreturn renderFinalPrepTest;")(document, questions, state, ui,
        s => String(s).replace(/</g, "&lt;"), () => "prep-level-easy");
    return { host, card, questions, state, ui, ids, render };
}

test("answering one exam question updates only that card and the score", () => {
    const f = fixture();
    f.render();
    assert.equal((f.host.innerHTML.match(/<article /g) || []).length, 53);
    const original = f.host.innerHTML;
    f.state.answers.q0 = 1;
    f.render(f.questions[0], f.card);
    assert.equal(f.host.writes, 1);
    assert.equal(f.host.innerHTML, original);
    assert.match(f.card.outerHTML, /Doğru cevap/);
    assert.match(f.card.outerHTML, /disabled/);
    assert.match(f.card.outerHTML, /C# soru &lt;1>/);
    assert.equal(f.ids.get("prep-test-score").textContent, "1 / 53");
    assert.equal(f.ids.get("prep-test-progress").textContent, "1 / 53 cevaplandı");
});

test("filter and reset redraw the question list with persistent answer state", () => {
    const f = fixture();
    f.state.answers.q0 = 0;
    f.ui.filter = "Kolay";
    f.render();
    assert.equal((f.host.innerHTML.match(/<article /g) || []).length, 27);
    assert.match(f.host.innerHTML, /Doğru yanıt: B/);
    f.state.answers = {};
    f.render();
    assert.equal(f.host.writes, 2);
    assert.doesNotMatch(f.host.innerHTML, /Doğru yanıt:/);
    assert.equal(f.ids.get("prep-test-progress").textContent, "0 / 53 cevaplandı");
});
