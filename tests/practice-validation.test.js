import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { analyzeCSharpSource, validatePracticeCode, validateFinalPrepCode } from "../practice-validation.js";

// Representative, synthetic solutions for each public validationId. Actual
// exercise data is hosted behind the app's content licence and is not fetched.
const examples = {
    "w1-2-0": 'const string ad = "Kerem"; Console.WriteLine($"Merhaba {ad}");',
    "w1-2-1": 'int yas = 19; bool kayit = true; if (yas >= 18 && kayit) { Console.WriteLine("Evet"); } else { Console.WriteLine("Hayır"); }',
    "w1-2-2": 'int not = 55; string sonuc = (not >= 50) ? "Geçti" : "Kaldı"; Console.WriteLine(sonuc);',
    "w3-0": 'int toplam = 0; for (int i=1; i<=10; i++) { toplam += i; } Console.WriteLine(toplam);',
    "w3-1": 'for (int i=1; i<=10; i++) { if (i % 3 == 0) continue; Console.WriteLine(i); }',
    "w3-2": 'int[] dizi = {1,2,3}; foreach (int n in dizi) { if (n % 2 == 0) Console.WriteLine(n); }',
    "w4-0": 'for (int i=1; i<=5; i++) { for (int j=1; j<=i; j++) { Console.Write("*"); } Console.WriteLine(); }',
    "w4-1": 'Random r = new Random(); for (int i=0; i<5; i++) { Console.WriteLine(r.Next(1, 7)); }',
    "w4-2": 'int[] b = {1,2}; int[] c = new int[b.Length]; for (int i=0; i<b.Length; i++) { c[c.Length - 1 - i] = b[i]; } Console.WriteLine(c[0]);',
    "w5-0": 'int[,] a = {{1,2},{3,4}}; for (int i=0; i<a.GetLength(0); i++) { for(int j=0; j<a.GetLength(1); j++) Console.WriteLine(a[i,j]); }',
    "w5-1": 'int[,] d = new int[2,2]; Random r = new Random(); int max = int.MinValue, others = 0; int min = int.MaxValue; for(int i=0;i<d.GetLength(0);i++){ for(int j=0;j<d.GetLength(1);j++){ d[i,j]=r.Next(51); if(d[i,j]>max) max=d[i,j]; if(d[i,j]<min) min=d[i,j]; } }',
    "w5-2": 'int[] dizi={3,1,2}; for(int i=0;i<dizi.Length;i++){int indis=i;for(int j=i+1;j<dizi.Length;j++){if(dizi[j]>dizi[indis]) indis=j;} int gecici=dizi[i]; dizi[i]=dizi[indis]; dizi[indis]=gecici;} Console.WriteLine(dizi[0]);',
};
for (const [id, code] of Object.entries(examples)) {
    test(`${id}: real structure accepted, comment/string imitations rejected`, () => {
        assert.equal(validatePracticeCode(id, code).ok, true, validatePracticeCode(id, code).msg);
        assert.equal(validatePracticeCode(id, "/* " + code + " */").ok, false);
        assert.equal(validatePracticeCode(id, "/* " + code + ' */ Console.WriteLine("No solution");').ok, false);
        const escaped = JSON.stringify(code);
        assert.equal(validatePracticeCode(id, `Console.WriteLine(${escaped});`).ok, false);
    });
}

test("conditional checks reject fake keywords, empty bodies, and missing operands", () => {
    for (const code of [
        "// if (x && y) {} else {}",
        'Console.WriteLine("if (x && y) {} else {}");',
        'if (true && false) {} else {}',
        'if (true && false) { /* nothing */ ; } else { return; }',
        'if (true && false); else Console.WriteLine("no");',
        'if (true && ) { Console.WriteLine("yes"); } else Console.WriteLine("no");',
        'if (true) { Console.WriteLine("x"); } else { Console.WriteLine("&&"); }',
    ]) assert.equal(validatePracticeCode("w1-2-1", code).ok, false, code);
});

test("interpolation handles literal comments and escaped braces correctly", () => {
    const prefix = 'const string ad = "x"; ';
    for (const output of [
        'Console.WriteLine($"Ad: {ad}");',
        'Console.WriteLine($@"Ad: {ad}");',
        'Console.WriteLine(@$"Ad: {ad}");',
        'Console.WriteLine($"{ad.ToString()}");',
        'Console.WriteLine($"URL https://x/{ad}");',
        'Console.WriteLine($$"""value {{ad}}""");',
    ]) assert.equal(validatePracticeCode("w1-2-0", prefix + output).ok, true, output);
    for (const output of [
        'Console.WriteLine("Ad: {ad}");',
        'Console.WriteLine($"{{ad}}");',
        'Console.WriteLine($"{}");',
        'Console.WriteLine($"Ad: {ad");',
        'Console.WriteLine(@"$""Ad: {ad}""");',
        'Console.WriteLine("Ad:"); // $"Ad: {ad}"',
    ]) assert.equal(validatePracticeCode("w1-2-0", prefix + output).ok, false, output);
});

test("loop operations must occur in the loop; nested loops must actually nest", () => {
    assert.equal(validatePracticeCode("w3-0", 'int toplam=0; for(int i=0;i<10;i++){ Console.WriteLine(i); } toplam += 5; Console.WriteLine(toplam);').ok, false);
    assert.equal(validatePracticeCode("w4-0", 'for(int i=0;i<3;i++) Console.WriteLine(i); for(int j=0;j<=i;j++) Console.Write("*"); Console.WriteLine();').ok, false);
});

test("final prep applies the same scanner and respects literal rules and minCount", () => {
    const checks = [
        { pattern: String.raw`\bif\s*\(`, label: "if" },
        { pattern: String.raw`&&`, label: "and" },
        { pattern: String.raw`\belse\b`, label: "else" },
        { pattern: String.raw`Console\.WriteLine\s*\(`, label: "output", minCount: 2 },
    ];
    assert.equal(validateFinalPrepCode(checks, examples["w1-2-1"]).ok, true);
    assert.equal(validateFinalPrepCode(checks, 'Console.WriteLine("if(a&&b){}else{} Console.WriteLine()");').ok, false);
    assert.equal(validateFinalPrepCode(checks, '/* if(a&&b) Console.WriteLine("a"); else Console.WriteLine("b"); */ Console.WriteLine("none");').ok, false);
    assert.equal(validateFinalPrepCode(checks, 'if(true&&false){}else{} Console.WriteLine(1); Console.WriteLine(2);').ok, false);
    assert.equal(validateFinalPrepCode([{ pattern: String.raw`Console\.Write\s*\(\s*"\*"\s*\)` }], 'Console.Write("*");').ok, true);
    assert.equal(validateFinalPrepCode([{ pattern: String.raw`Console\.Write\s*\(\s*""\s*\)` }], 'Console.Write("not empty");').ok, false);
    assert.equal(validateFinalPrepCode([{ pattern: String.raw`Console\.Write\s*\(\s*"\*"\s*\)` }], 'Console.WriteLine("Console.Write(\\\"*\\\")");').ok, false);
    assert.equal(validateFinalPrepCode([{ pattern: "[" }], 'Console.WriteLine(1);').ok, false);
    assert.equal(validateFinalPrepCode([], 'Console.WriteLine(1);').ok, false);
});

test("basic lexical checks preserve C# escaped, verbatim and raw strings; reject broken delimiters", () => {
    for (const code of [
        'Console.WriteLine("https://a/b /* text */");',
        'Console.WriteLine(@"quote "" // text");',
        'Console.WriteLine("""if (true) { }""");',
        "Console.WriteLine('}');",
        'do { Console.WriteLine(1); } while (false);',
        'if(true) if(false) Console.WriteLine(1); else Console.WriteLine(2);',
        'if(true){ int[] x = {1,2}; }',
    ]) assert.equal(analyzeCSharpSource(code).ok, true, code);
    for (const code of [
        '/* unclosed comment',
        'Console.WriteLine("broken);',
        'Console.WriteLine(1;',
        'if(true){ Console.WriteLine(1);',
        'Console.WriteLine(1); }',
        'Console.WriteLine(); /* broken comment',
        'if () Console.WriteLine(1);',
        '// only comments\r/* and more */',
    ]) assert.equal(analyzeCSharpSource(code).ok, false, code);
});

test("browser integration entry points use the validators and label fixed sample output", () => {
    const js = readFileSync(new URL("../script.js", import.meta.url), "utf8");
    const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
    assert.match(js, /validatePracticeCode\(task\.validationId, code\)/);
    assert.match(js, /validateFinalPrepCode\(task\.checks, code\)/);
    assert.equal((js.match(/Beklenen örnek çıktı \(görev simülasyonu\)/g) || []).length, 2);
    assert.match(js, /Bu senin kodunun gerçek çıktısı değildir/);
    assert.match(js, /Gösterilen çıktı senin kodunun gerçek çıktısı değildir/);
    assert.doesNotMatch(html, /Kodu Kontrol Et ve Çalıştır/);
});

test("a bare literal or identifier is not a meaningful condition body", () => {
    assert.equal(validatePracticeCode("w1-2-1", 'if(true && false) {"fake";} else {"fake";}').ok, false);
    assert.equal(validatePracticeCode("w1-2-1", 'if(true && false) { x; } else { 1; }').ok, false);
});

test("weekly and final prep entry point callbacks only persist a passed structure check", async () => {
    const { runInNewContext } = await import("node:vm");
    const js = readFileSync(new URL("../script.js", import.meta.url), "utf8");
    const between = (from, to) => {
        const start = js.indexOf(from);
        assert.ok(start >= 0, from);
        const end = js.indexOf(to, start);
        assert.ok(end > start, to);
        return js.slice(start, end);
    };
    const state = { authorized: true, userName: "Kerem" };
    const progress = { completedTasks: [] };
    const elements = {
        "practice-editor": { value: "" },
        "practice-feedback": { classList: { remove() {} }, textContent: "", innerHTML: "" },
        "prep-code-editor": { value: "" },
        "prep-task-feedback": {
            classList: { remove() {} }, textContent: "", innerHTML: "",
            insertAdjacentHTML(_where, text) { this.innerHTML += text; },
        },
        "prep-task-completed": { textContent: "" },
        "prep-task-status": { textContent: "" },
    };
    let saveCount = 0, openCount = 0;
    const sample = "Beklenen demo sonucu";
    const practiceTasks = { "w1-2": [{ validationId: "w1-2-1", simOut: sample, solution: examples["w1-2-1"] }] };
    const finalPrepState = { completed: [] };
    const finalTasks = [{ id: "task1", sampleOut: sample, checks: [{ pattern: String.raw`\bif\s*\(` }, { pattern: String.raw`&&` }, { pattern: String.raw`\belse\b` }] }];
    let click;
    elements["practice-check-btn"] = { addEventListener(_event, fn) { click = fn; } };
    const context = {
        document: { getElementById(id) { return elements[id]; } },
        state, finalPrepState, FINAL_PREP_TASKS: finalTasks, finalPrepUi: { taskIndex: 0 },
        PRACTICE_TASKS: practiceTasks, activePracticeIndex: 0,
        getActiveWeekId() { return "w1-2"; }, getWeekProgress() { return progress; },
        openLicenseModal() { openCount++; }, saveState() { saveCount++; }, saveFinalPrepState() { saveCount++; },
        playInterfaceSound() {}, renderPracticeTask() {}, renderFinalPrepTaskListOnly() {},
        escapeHtml(s) { return String(s); },
        hasPracticeValidator(id) { return Boolean(examples[id]); }, validatePracticeCode, validateFinalPrepCode,
    };
    // Evaluate only trusted, checked-in application handlers with mock DOM.
    // Submitted C# text itself is never evaluated as JavaScript or executed.
    runInNewContext(between("        function getPracticeTasks(", "        // ---------------------------------------------------------------------\n        // 6."), context);
    runInNewContext(between('            document.getElementById("practice-check-btn").addEventListener("click",', "\n        });"), context);
    runInNewContext(between("        function checkFinalPrepTask() {", "        function renderFinalPrepTaskListOnly()"), context);

    elements["practice-editor"].value = "if(true && false){}else{}";
    click();
    assert.deepEqual(progress.completedTasks, []);
    assert.equal(saveCount, 0);
    state.authorized = false;
    click();
    assert.equal(openCount, 1);
    state.authorized = true;
    elements["practice-editor"].value = examples["w1-2-1"];
    click();
    assert.deepEqual(progress.completedTasks, [0]);
    assert.equal(saveCount, 1);
    assert.match(elements["practice-feedback"].innerHTML, /Beklenen örnek çıktı \(görev simülasyonu\)/);
    assert.match(elements["practice-feedback"].innerHTML, /kodunun gerçek çıktısı değildir/);

    elements["prep-code-editor"].value = 'Console.WriteLine("if(a&&b) else");';
    context.checkFinalPrepTask();
    assert.deepEqual(finalPrepState.completed, []);
    assert.equal(saveCount, 1);
    elements["prep-code-editor"].value = examples["w1-2-1"];
    context.checkFinalPrepTask();
    assert.deepEqual(finalPrepState.completed, ["task1"]);
    assert.equal(saveCount, 2);
    assert.match(elements["prep-task-feedback"].innerHTML, /Beklenen örnek çıktı \(görev simülasyonu\)/);
    assert.match(elements["prep-task-feedback"].innerHTML, /kodunun gerçek çıktısı değildir/);
});
