import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";

const app = readFileSync(new URL("../script.js", import.meta.url), "utf8");
const source = app.slice(app.indexOf("            function maybeStartOnboarding("), app.indexOf("            function continueAfterEntry("));

function fixture(mobileDevice, mobileUiMode, seen = false) {
    let started = 0, finished = 0;
    const run = new Function("detectMobileDevice", "state", "onboardingDone", "startOnboardingTour",
        "let onboardingAfterFinish = null;\n" + source + "\nreturn maybeStartOnboarding;")(
        () => mobileDevice, { mobileUiMode }, () => seen, () => started++);
    run(() => finished++);
    return { started, finished };
}

test("phones skip the automatic guide and continue the entry flow even with mobile UI disabled", () => {
    assert.deepEqual(fixture(true, true), { started: 0, finished: 1 });
    assert.deepEqual(fixture(true, false), { started: 0, finished: 1 });
    assert.deepEqual(fixture(false, true), { started: 0, finished: 1 });
});

test("desktop continues to show the first-visit tour and skips it if already seen", () => {
    assert.deepEqual(fixture(false, false), { started: 1, finished: 0 });
    assert.deepEqual(fixture(false, false, true), { started: 0, finished: 1 });
});
