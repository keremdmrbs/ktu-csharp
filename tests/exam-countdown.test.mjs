import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

// Run the exact timer code used by script.js in a small, deterministic DOM
// fixture: no Firebase requests, third-party libraries, or real student data.
const app = readFileSync(new URL("../script.js", import.meta.url), "utf8");
const source = app.slice(app.indexOf("        function formatTurkishExamDate("),
    app.indexOf("        let SCREEN_ANNOUNCEMENTS ="));
const DAY = 86400000;
const NOW = Date.UTC(2027, 0, 1, 12);

function fixture(exams) {
    const ids = new Map();
    const handlers = new Map();
    const intervals = new Map();
    let nextTimer = 0;
    let time = NOW;
    let spotlightBinds = 0;
    class TestDate extends Date { static now() { return time; } }

    class Element {
        constructor(text = "") {
            this.writes = 0;
            this.htmlWrites = 0;
            this._text = text;
            this._html = "";
            this.children = [];
            const classes = new Set();
            this.classList = {
                add: (name) => classes.add(name),
                remove: (name) => classes.delete(name),
                contains: (name) => classes.has(name),
                toggle: (name, value) => value ? classes.add(name) : classes.delete(name)
            };
            this.className = "";
        }
        get textContent() { return this._text; }
        set textContent(value) { this.writes++; this._text = String(value); }
        get innerHTML() { return this._html; }
        set innerHTML(value) {
            this.htmlWrites++;
            this._html = value;
            this.children = [];
            this._text = value.replace(/<[^>]+>/g, " ").trim();
            if (this === ids.get("exam-schedule-list")) {
                for (const match of value.matchAll(/<article class="([^"]+)">([\s\S]*?)<\/article>/g)) {
                    const card = new Element();
                    card.className = match[1];
                    card.selectors = {};
                    for (const node of match[2].matchAll(/<span[^>]*data-exam-(badge|countdown)[^>]*>([^<]*)<\/span>/g)) {
                        card.selectors[`[data-exam-${node[1]}]`] = new Element(node[2]);
                    }
                    this.children.push(card);
                }
            }
            if (this === ids.get("home-exam-timer-grid")) {
                for (const id of ["cd-days", "cd-hours", "cd-mins", "cd-secs"]) {
                    ids.delete(id);
                    if (value.includes(`id="${id}"`)) ids.set(id, new Element("--"));
                }
            }
            if (this === ids.get("home-exam-meta")) this.children.push(new Element());
        }
        querySelector(selector) { return this.selectors?.[selector] || null; }
    }
    for (const id of ["exam-schedule-list", "home-exam-countdown-card", "home-exam-status-pill",
        "home-exam-type-pill", "home-exam-title", "home-exam-meta", "home-exam-timer-grid",
        "cd-days", "cd-hours", "cd-mins", "cd-secs", "nav-exams-urgent-dot", "mobile-exams-urgent-dot",
        "exam-stat-total", "exam-stat-urgent", "exam-stat-upcoming", "exam-stat-past"]) {
        ids.set(id, new Element());
    }
    const document = {
        hidden: false,
        getElementById: id => ids.get(id) || null,
        addEventListener: (name, fn) => handlers.set(name, fn)
    };
    const ctx = new Function("document", "Date", "setInterval", "clearInterval", "EXAM_SCHEDULE", "attachCardSpotlights", `
        let currentExamFilter = "all", currentExamTypeFilter = "all", currentPageView = "exams";
        let state = { authorized: false }, contentLoading = false, licenseVerified = false;
        const escapeHtml = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
        const buildContentLoadingCardHtml = () => "<div>loading</div>";
        ${source}
        return {
            list: renderExamSchedulePage,
            home: renderHomeExamCountdown,
            start: startExamVisualTimers,
            setFilters: (type, status) => { currentExamTypeFilter = type; currentExamFilter = status; },
            setPage: page => currentPageView = page,
            setSchedule: exams => EXAM_SCHEDULE = exams,
            setLoading: value => {state.authorized = true; contentLoading = value;}
        };
    `)(document, TestDate, (fn) => { const id = ++nextTimer; intervals.set(id, fn); return id; },
        id => intervals.delete(id), exams, () => spotlightBinds++);
    return {
        ...ctx, get: id => ids.get(id), intervals, binds: () => spotlightBinds,
        advance: ms => { time += ms; }, setHidden: value => { document.hidden = value; handlers.get("visibilitychange")?.(); }
    };
}

function exam(id, offset, overrides = {}) {
    return { id, code: `C${id}`, course: `Course ${id}`, instructor: "Teacher", examType: "Yarıyıl Sonu",
        dateISO: new Date(NOW + offset).toISOString(), room: "Room A", isPrimary: true, isStandard: true, ...overrides };
}

test("exam tick retains all 32 card nodes, updates only timer text, and keeps spotlight bindings", () => {
    const f = fixture(Array.from({ length: 32 }, (_, i) => exam(i, DAY + (i + 1) * 10000)));
    f.list(NOW);
    const list = f.get("exam-schedule-list");
    const cards = list.children.slice();
    const timer = cards[0].querySelector("[data-exam-countdown]");
    const before = timer.textContent;
    f.list(NOW + 1000);
    assert.equal(list.children.length, 32);
    list.children.forEach((card, i) => assert.strictEqual(card, cards[i]));
    assert.strictEqual(cards[0].querySelector("[data-exam-countdown]"), timer);
    assert.notEqual(timer.textContent, before);
    assert.equal(list.htmlWrites, 1);
    assert.equal(f.binds(), 1);
    assert.equal(f.get("exam-stat-total").textContent, "32");
    assert.equal(f.get("exam-stat-total").writes, 1);
    assert.equal(f.get("nav-exams-urgent-dot").classList.contains("hidden"), false);
});

test("upcoming -> urgent -> past rebuilds once per boundary, updates filters and counts", () => {
    const f = fixture([exam(0, 3 * DAY + 1000)]);
    const list = f.get("exam-schedule-list");
    f.list(NOW);
    const upcoming = list.children[0];
    f.list(NOW + 1000);
    const urgent = list.children[0];
    assert.notStrictEqual(urgent, upcoming);
    assert.match(urgent.className, /exam-urgent-card/);
    f.list(NOW + 2000);
    assert.strictEqual(list.children[0], urgent);
    f.list(NOW + 3 * DAY + 1000);
    assert.notStrictEqual(list.children[0], urgent);
    assert.match(list.children[0].className, /opacity-65/);
    assert.equal(f.get("exam-stat-past").textContent, "1");
    assert.equal(f.get("exam-stat-upcoming").textContent, "0");
    assert.equal(f.get("nav-exams-urgent-dot").classList.contains("hidden"), true);
    f.setFilters("all", "urgent");
    f.list(NOW + 3 * DAY + 1001);
    assert.match(list.innerHTML, /Bu filtrede/);
    assert.equal(list.children.length, 0);
});

test("badge day boundary and identical data refresh preserve nodes; changed data or filter rebuilds", () => {
    const exams = [exam(0, DAY + 1000), exam(1, 5 * DAY, { examType: "Bütünleme" })];
    const f = fixture(exams);
    f.list(NOW);
    const list = f.get("exam-schedule-list");
    const card = list.children[0];
    const badge = card.querySelector("[data-exam-badge]");
    assert.match(badge.textContent, /YARIN/);
    f.list(NOW + 2000);
    assert.strictEqual(card, list.children[0]);
    assert.equal(badge.textContent, "BUGÜN!");
    f.setSchedule(exams.map(e => ({...e})));
    f.list(NOW + 3000);
    assert.strictEqual(card, list.children[0]);
    f.setSchedule([{ ...exams[0], room: "Room B" }, exams[1]]);
    f.list(NOW + 3000);
    assert.notStrictEqual(card, list.children[0]);
    assert.match(list.innerHTML, /Room B/);
    f.setFilters("Bütünleme", "all");
    f.list(NOW + 3000);
    assert.equal(list.children.length, 1);
    assert.match(list.innerHTML, /Bütünleme/);
    assert.equal(f.get("exam-stat-total").textContent, "1");
});

test("home metadata and SVGs stay retained while seconds tick; next exam and past state update", () => {
    const f = fixture([exam(0, 3000), exam(1, DAY + 5000)]);
    const meta = f.get("home-exam-meta");
    const status = f.get("home-exam-status-pill");
    f.home(NOW);
    const icon = meta.children[0];
    const second = f.get("cd-secs");
    f.home(NOW + 1000);
    assert.equal(meta.htmlWrites, 1);
    assert.equal(status.htmlWrites, 1);
    assert.strictEqual(meta.children[0], icon);
    assert.strictEqual(f.get("cd-secs"), second);
    assert.equal(second.textContent, "02");
    f.home(NOW + 3000);
    assert.match(f.get("home-exam-title").textContent, /Course 1/);
    assert.equal(meta.htmlWrites, 2);
    f.home(NOW + DAY + 5000);
    assert.match(f.get("home-exam-timer-grid").innerHTML, /Bu sınav tamamlandı/);
    f.home(NOW + DAY + 6000);
    assert.equal(f.get("home-exam-timer-grid").htmlWrites, 1);
});

test("visual interval is removed on hide and re-established once with immediate refresh on resume", () => {
    const f = fixture([exam(0, 12000)]);
    f.start();
    const list = f.get("exam-schedule-list");
    const card = list.children[0];
    assert.equal(f.intervals.size, 1);
    f.setHidden(true);
    assert.equal(f.intervals.size, 0);
    f.advance(5000);
    f.setHidden(false);
    assert.equal(f.intervals.size, 1);
    assert.strictEqual(card, list.children[0]);
    assert.match(card.querySelector("[data-exam-countdown]").textContent, /07sn/);
    f.setHidden(false);
    assert.equal(f.intervals.size, 1);
    // License checks have a dedicated interval and are not gated by document.hidden.
    assert.match(app, /startExamVisualTimers\(\);\s*setInterval\(\(\) => \{\s*if \(state\.authorized && state\.isTempLicense\) \{\s*if \(!checkTempLicenseExpiry\(true\)\)/);
});
