// Conservative, local C# structure checker. This is not a C# parser/compiler;
// never executes the submitted code. Keep source strings separate from syntax.
const MAX_SOURCE_LENGTH = 100000;
const MAX_NESTING = 128;
const PAIRS = { "(": ")", "[": "]", "{": "}" };
const CONTROL = new Set(["if", "for", "foreach", "while", "switch", "lock", "fixed"]);
const SPACE = /\s/u;
const IDENT = /[\p{L}\p{N}_]/u;
const WORD_START = /[\p{L}_]/u;
const blank = (s) => s.replace(/[^\r\n]/g, " ");
const invalid = (msg) => ({ ok: false, msg });
const SYNTAX_MSG = "Kodun temel C# yapısı eksik veya dengeli değil. Parantezleri, süslü parantezleri, dizgeleri ve noktalı virgülleri kontrol et.";
const EMPTY_MSG = "Yalnızca yorum, metin veya boş bloklar yerine görevi gerçekleştiren C# ifadeleri yazmalısın.";

export function analyzeCSharpSource(source) {
    source = String(source ?? "");
    if (!source.trim()) return invalid("Önce çözüm kodunu editöre yazmalısın.");
    if (source.length > MAX_SOURCE_LENGTH) return invalid("Kod kontrolü için kaynak metin çok uzun.");
    const tokens = [];
    const literals = [];
    const masked = [];
    const withLiterals = [];
    let cursor = 0;

    function commentEnd(i) {
        if (source.startsWith("//", i)) {
            const nextLine = /[\r\n]/g;
            nextLine.lastIndex = i + 2;
            const end = nextLine.exec(source);
            return end ? end.index : source.length;
        }
        if (source.startsWith("/*", i)) {
            const end = source.indexOf("*/", i + 2);
            if (end < 0) throw new Error("comment");
            return end + 2;
        }
        return 0;
    }

    function stringStart(i) {
        if (source[i] === "'") return { quote: "'", opening: i, prefix: "", raw: false, dollars: 0, verbatim: false };
        const match = /^(?:\$+@?|@\$?)?"/.exec(source.slice(i, i + 140));
        if (!match) return null;
        const prefix = match[0].slice(0, -1);
        const opening = i + prefix.length;
        let quoteCount = 1;
        while (source[opening + quoteCount] === '"') quoteCount++;
        const raw = quoteCount >= 3 && !prefix.includes("@");
        if (raw && quoteCount > MAX_NESTING) throw new Error("raw delimiter");
        const dollars = (prefix.match(/\$/g) || []).length;
        if (!raw && dollars > 1) throw new Error("interpolation prefix");
        return { quote: '"', opening, prefix, raw, quoteCount: raw ? quoteCount : 1, dollars, verbatim: prefix.includes("@") };
    }

    // Scan interpolation expressions without treating their strings/comments as
    // the closing brace of the outer interpolated string.
    function interpolationEnd(i, closeWidth, depth) {
        let nested = 0;
        let meaningful = false;
        for (; i < source.length;) {
            const c = source[i];
            const comment = commentEnd(i);
            if (comment) { i = comment; continue; }
            const nestedString = stringStart(i);
            if (nestedString) {
                i = consumeString(i, nestedString, depth + 1).end;
                meaningful = true;
                continue;
            }
            if (c === "{") nested++;
            else if (c === "}") {
                if (nested) nested--;
                else if (source.startsWith("}".repeat(closeWidth), i)) {
                    if (!meaningful) throw new Error("empty interpolation");
                    return i + closeWidth;
                }
            } else if (!SPACE.test(c)) meaningful = true;
            i++;
        }
        throw new Error("interpolation");
    }

    function consumeString(start, info, depth = 0) {
        if (depth > MAX_NESTING) throw new Error("nesting");
        const { quote, opening, raw, dollars, verbatim, quoteCount = 1, prefix } = info;
        const delimiter = quote.repeat(quoteCount);
        const openEnd = opening + quoteCount;
        let i = openEnd, hasInterpolation = false;
        while (i < source.length) {
            if (source.startsWith(delimiter, i)) {
                if (verbatim && source.startsWith('""', i)) { i += 2; continue; }
                const end = i + quoteCount;
                return { type: "literal", value: source.slice(start, end), start, end, openEnd, closeStart: i, hasInterpolation, prefix };
            }
            const c = source[i];
            if (!raw && !verbatim && c === "\\") {
                if (i + 1 >= source.length || /[\r\n]/.test(source[i + 1])) throw new Error("escape");
                i += 2;
                continue;
            }
            if (!raw && !verbatim && /[\r\n]/.test(c)) throw new Error("string newline");
            if (dollars && c === "{") {
                if (!raw && source[i + 1] === "{") { i += 2; continue; }
                const braceWidth = raw ? dollars : 1;
                if (source.startsWith("{".repeat(braceWidth), i)) {
                    i = interpolationEnd(i + braceWidth, braceWidth, depth);
                    hasInterpolation = true;
                    continue;
                }
            }
            if (dollars && !raw && c === "}") {
                if (source[i + 1] === "}") { i += 2; continue; }
                throw new Error("unmatched interpolation close");
            }
            i++;
        }
        throw new Error("string");
    }

    try {
        while (cursor < source.length) {
            const c = source[cursor];
            const comment = commentEnd(cursor);
            if (comment) {
                const spaces = blank(source.slice(cursor, comment));
                masked.push(spaces);
                withLiterals.push(spaces);
                cursor = comment;
                continue;
            }
            if (SPACE.test(c)) {
                masked.push(c); withLiterals.push(c); cursor++;
                continue;
            }
            const info = c === '"' || c === "'" || c === "$" || c === "@" ? stringStart(cursor) : null;
            if (info) {
                const literal = consumeString(cursor, info);
                literals.push(literal);
                tokens.push(literal);
                // Keep the actual delimiters and prefix, but not keyword-looking
                // text or punctuation contained in a string/char literal.
                masked.push(source.slice(cursor, literal.openEnd) + blank(source.slice(literal.openEnd, literal.closeStart)) + source.slice(literal.closeStart, literal.end));
                withLiterals.push(literal.value);
                cursor = literal.end;
                continue;
            }

            const start = cursor;
            let type = "symbol";
            if (WORD_START.test(c) || (c === "@" && WORD_START.test(source[cursor + 1] || ""))) {
                cursor++;
                while (cursor < source.length && IDENT.test(source[cursor])) cursor++;
                type = "word";
            } else if (/\d/.test(c)) {
                cursor++;
                while (cursor < source.length && /[\w.]/.test(source[cursor])) cursor++;
                type = "number";
            } else {
                const compound = /^(?:\+\+|--|&&|\|\||==|!=|>=|<=|=>|\+=|-=|\*=|\/=|%=|\?\?|\?\.|<<|>>)/.exec(source.slice(cursor, cursor + 3));
                cursor += compound ? compound[0].length : 1;
            }
            const value = source.slice(start, cursor);
            tokens.push({ type, value, start, end: cursor });
            masked.push(value); withLiterals.push(value);
        }
    } catch {
        return invalid(SYNTAX_MSG);
    }

    const matching = new Map(), stack = [];
    for (let i = 0; i < tokens.length; i++) {
        const value = tokens[i].value;
        if (tokens[i].type === "literal") continue;
        if (Object.hasOwn(PAIRS, value)) {
            stack.push(i);
            if (stack.length > MAX_NESTING) return invalid(SYNTAX_MSG);
        } else if (Object.values(PAIRS).includes(value)) {
            const open = stack.pop();
            if (open == null || PAIRS[tokens[open].value] !== value) return invalid(SYNTAX_MSG);
            matching.set(open, i);
            matching.set(i, open);
        }
    }
    if (stack.length) return invalid(SYNTAX_MSG);

    const code = masked.join("");
    const binary = new Set(["&&", "||", "==", "!=", ">=", "<=", "+=", "-=", "*=", "/=", "%=", "%"]);
    for (let i = 0; i < tokens.length; i++) {
        const op = tokens[i];
        if (op.type === "literal" || !binary.has(op.value)) continue;
        const left = tokens[i - 1], right = tokens[i + 1];
        if (!left || !right ||
            ["(", "[", "{", ";", ",", "=", "&&", "||"].includes(left.value) ||
            [")", "]", "}", ";", ",", "=", "&&", "||"].includes(right.value)) return invalid(SYNTAX_MSG);
    }

    function bodyEnd(start, depth = 0) {
        if (depth > MAX_NESTING || start >= tokens.length) return null;
        if (tokens[start].value === "{") return matching.get(start);
        const keyword = tokens[start].value;
        // Respect brace-less nested controls, and allow else-if shorthand.
        if (CONTROL.has(keyword) && tokens[start + 1]?.value === "(") {
            const conditionEnd = matching.get(start + 1);
            if (conditionEnd == null) return null;
            const body = bodyEnd(conditionEnd + 1, depth + 1);
            if (body == null) return null;
            return keyword === "if" && tokens[body + 1]?.value === "else"
                ? bodyEnd(body + 2, depth + 1)
                : body;
        }
        for (let j = start; j < tokens.length; j++) {
            const value = tokens[j].value;
            if (value === ";" && tokens[j].type !== "literal") return j;
            if (Object.hasOwn(PAIRS, value) && tokens[j].type !== "literal") {
                j = matching.get(j);
                if (j == null) return null;
            } else if (value === "}" && tokens[j].type !== "literal") return null;
        }
        return null;
    }

    // A real statement must have something before its terminator; braces and
    // semicolons alone, even with comments or fake keywords in strings, aren't code.
    function hasStatement(start = 0, end = tokens.length - 1) {
        for (let j = start; j <= end; j++) {
            if (tokens[j]?.value !== ";" || tokens[j]?.type === "literal") continue;
            const previous = tokens[j - 1];
            if (!previous || j <= start || [";", "{"].includes(previous.value)) continue;
            // Lone identifiers, numbers or string literals aren't C# statement
            // expressions. Control statements such as "continue;" are valid.
            const alone = j === start + 1 || ["{", "}", ";"].includes(tokens[j - 2]?.value);
            if (alone && ["word", "literal", "number"].includes(previous.type) &&
                !["break", "continue", "return", "throw"].includes(previous.value)) continue;
            if (previous.value === "}") {
                const open = matching.get(j - 1);
                // A real initializer or switch-expression also ends in };.
                if (open == null || open + 1 === j - 1 ||
                    !["=", "=>", "]", "switch"].includes(tokens[open - 1]?.value)) continue;
            }
            return true;
        }
        return false;
    }

    // Do not count for-loop header terminators as work in their own empty body.
    if (!hasStatement()) return invalid(EMPTY_MSG);
    const controls = [];
    const doWhiles = new Set();
    for (let i = 0; i < tokens.length; i++) {
        const keyword = tokens[i].value;
        if (tokens[i].type !== "word") continue;
        let start;
        if (CONTROL.has(keyword)) {
            if (keyword === "while" && doWhiles.has(i)) continue;
            if (tokens[i + 1]?.value !== "(") {
                // A using declaration or other ordinary identifier isn't a
                // control token here. C# reserved controls require parentheses.
                return invalid(SYNTAX_MSG);
            }
            const conditionEnd = matching.get(i + 1);
            if (conditionEnd == null || conditionEnd === i + 2) return invalid(SYNTAX_MSG);
            start = conditionEnd + 1;
        } else if (keyword === "else" || keyword === "do") {
            start = i + 1;
        } else continue;
        const end = bodyEnd(start);
        if (end == null) return invalid(SYNTAX_MSG);
        const braceBlock = tokens[start].value === "{";
        if (!hasStatement(start + (braceBlock ? 1 : 0), end - (braceBlock ? 1 : 0))) return invalid(EMPTY_MSG);
        if (keyword === "do" && tokens[end + 1]?.value === "while") doWhiles.add(end + 1);
        controls.push({ keyword, index: i, start, end, condition: CONTROL.has(keyword) ? code.slice(tokens[i + 1].end, tokens[start - 1].start) : "" });
    }

    // Skip using directives and lone string statements as the only content.
    // Structural rules below still verify the task, not just that code exists.
    if (!/\b(?:Console|return|throw|if|for|foreach|while|switch|new)\b|(?:[=+\-*\/%]|\w\s*\()/.test(code)) return invalid(EMPTY_MSG);

    return {
        ok: true, code, literalCode: withLiterals.join(""), literals, tokens, controls,
        body(control) {
            return code.slice(tokens[control.start].start, tokens[control.end].end);
        },
        hasNested(outer, inner) {
            return inner.index >= outer.start && inner.end <= outer.end;
        },
    };
}

function countMatches(analysis, pattern, flags = "gi") {
    // Structural matching never reads the contents of comments or literals.
    // For a rule explicitly containing quote delimiters, also permit a real
    // source literal (not a matching fragment inside a different string).
    const literalRule = /["']/.test(pattern);
    const structural = [...analysis.code.matchAll(new RegExp(pattern, flags))];
    const ranges = new Set();
    const touches = (start, end) => analysis.literals.filter(x => x.start < end && x.end > start);
    // Literal-specific rules must match the real literal. A masked placeholder
    // must not turn every nonempty string into an apparent empty string.
    for (const m of structural) {
        if (!m[0].length) continue;
        const overlaps = touches(m.index, m.index + m[0].length);
        if (!literalRule || !overlaps.length) ranges.add(m.index);
    }
    if (literalRule) {
        for (const m of analysis.literalCode.matchAll(new RegExp(pattern, flags))) {
            if (!m[0].length) continue;
            const start = m.index, end = start + m[0].length;
            const overlaps = touches(start, end);
            if (!overlaps.length) continue;
            // A rule may cover a real literal or its opening delimiters (e.g.
            // interpolation prefix $"), but not begin inside a literal or
            // claim partial content as though it were C# code.
            if (overlaps.every(x => start <= x.start && (end >= x.end || end <= x.openEnd))) ranges.add(start);
        }
    }
    return ranges.size;
}

const includes = (analysis, pattern, flags = "g") => countMatches(analysis, pattern, flags) > 0;
const control = (analysis, keyword, condition = () => true) => analysis.controls.filter(x => x.keyword === keyword && condition(x));
const hasNestedLoops = (analysis) => {
    const loops = control(analysis, "for");
    return loops.some(outer => loops.some(inner => analysis.hasNested(outer, inner)));
};
const bodyHas = (analysis, keyword, pattern, condition) =>
    control(analysis, keyword, condition).some(c => pattern.test(analysis.body(c)));

const PRACTICE_TASK_VALIDATORS = {
    "w1-2-0": (code, analysis) => {
        const hasConst = /\bconst\s+\w+\s+\w+\s*=/.test(code);
        const hasWrite = /Console\.Write(Line)?\s*\(/.test(code);
        const hasInterp = analysis.literals.some(literal => literal.hasInterpolation);
        if (!hasConst) return { ok: false, msg: "Kodunda en az bir tane 'const' sabit tanımlaması eksik." };
        if (!hasWrite) return { ok: false, msg: "Ekrana yazdırmak için Console.WriteLine(...) kullanmalısın." };
        if (!hasInterp) return { ok: false, msg: "String interpolation ($\"...{degisken}...\") formatını kullanmalısın." };
        return { ok: true };
    },
    "w1-2-1": (code, analysis) => {
        const hasIf = /\bif\s*\(/.test(code);
        const hasAnd = control(analysis, "if", c => /&&/.test(c.condition)).length > 0;
        const hasElse = control(analysis, "if", c => /&&/.test(c.condition)).some(c => analysis.tokens[c.end + 1]?.value === "else");
        if (!hasIf) return { ok: false, msg: "'if (...)' koşul yapısını eklemelisin." };
        if (!hasAnd) return { ok: false, msg: "İki şartı tek satırda birleştirmek için '&&' (VE) operatörünü kullanmalısın." };
        if (!hasElse) return { ok: false, msg: "Şart sağlanmadığında çalışacak 'else' bloğunu da ekle." };
        return { ok: true };
    },
    "w1-2-2": (code, analysis) => {
        const hasTernary = /\?[^;]+:/.test(code);
        const hasCmp = /(>=|>|<=|<|==)/.test(code);
        const hasWrite = /Console\.Write(Line)?\s*\(/.test(code);
        if (!hasTernary) return { ok: false, msg: "Ternary operatörü '(koşul) ? doğru : yanlış;' şeklinde olmalıdır." };
        if (!hasCmp) return { ok: false, msg: "Koşul kısmında karşılaştırma operatörü (ör. >= 50) bulunmalı." };
        if (!hasWrite) return { ok: false, msg: "Sonucu Console.WriteLine(...) ile ekrana yazdır." };
        return { ok: true };
    },
    "w3-0": (code, analysis) => {
        if (!/\bfor\s*\(/.test(code)) return { ok: false, msg: "Tekrarlı işlem için bir for döngüsü yazmalısın." };
        if (!bodyHas(analysis, "for", /\+=/)) return { ok: false, msg: "Her turda sayıyı toplam değişkenine eklemelisin (+=)." };
        if (!/Console\.Write(Line)?\s*\(/.test(code)) return { ok: false, msg: "Hesaplanan toplamı Console.WriteLine(...) ile yazdırmalısın." };
        return { ok: true };
    },
    "w3-1": (code, analysis) => {
        if (!/\bfor\s*\(/.test(code)) return { ok: false, msg: "Sayıları dolaşmak için for döngüsü kullanmalısın." };
        if (!bodyHas(analysis, "for", /\bcontinue\s*;/)) return { ok: false, msg: "3'e bölünen turu atlamak için continue; yazmalısın." };
        if (!bodyHas(analysis, "for", /%/)) return { ok: false, msg: "3'e tam bölünmeyi kontrol etmek için mod (%) operatörünü kullanmalısın." };
        if (!/Console\.Write(Line)?\s*\(/.test(code)) return { ok: false, msg: "Atlanmayan sayıları ekrana yazdırmalısın." };
        return { ok: true };
    },
    "w3-2": (code, analysis) => {
        if (!/\bforeach\s*\(/.test(code)) return { ok: false, msg: "Dizinin elemanlarını sırayla gezmek için foreach kullanmalısın." };
        if (!control(analysis, "foreach").some(c => control(analysis, "if", x => /%\s*2/.test(x.condition)).some(x => analysis.hasNested(c, x)))) return { ok: false, msg: "Çift sayıları seçmek için if ve % 2 kontrolü eklemelisin." };
        if (!/Console\.Write(Line)?\s*\(/.test(code)) return { ok: false, msg: "Bulduğun çift sayıları Console.WriteLine ile yazdırmalısın." };
        return { ok: true };
    },
    "w4-0": (code, analysis) => {
        const loops = [...code.matchAll(/\bfor\s*\(\s*(?:int\s+)?(\w+)\s*=[^;]*;([^;]*);/g)];
        if (loops.length < 2 || !hasNestedLoops(analysis)) return { ok: false, msg: "Satırlar için dıştaki, yıldızlar için içteki olmak üzere iki for döngüsü yazmalısın." };
        if (!new RegExp("\\b" + loops[0][1] + "\\b").test(loops[1][2])) return { ok: false, msg: "Üçgen için iç döngünün şartı dış döngünün sayacına bağlı olmalı (ör. j <= i)." };
        if (!includes(analysis, String.raw`Console\s*\.\s*Write\s*\(\s*"\*"\s*\)`)) return { ok: false, msg: "Yıldızları alt satıra geçmeden yazmak için Console.Write(\"*\") kullanmalısın." };
        if (!/Console\.WriteLine\s*\(\s*\)/.test(code)) return { ok: false, msg: "Her satır bittiğinde Console.WriteLine(); ile alt satıra geçmelisin." };
        return { ok: true };
    },
    "w4-1": (code, analysis) => {
        if (!/new\s+Random\s*\(/.test(code)) return { ok: false, msg: "Önce new Random() ile bir Random nesnesi oluşturmalısın." };
        if (!/\bfor\s*\(/.test(code)) return { ok: false, msg: "5 kez zar atmak için bir for döngüsü kullanmalısın." };
        if (!/\.Next\s*\(\s*1\s*,\s*7\s*\)/.test(code)) return { ok: false, msg: "1 ile 6 arası (6 dahil) için Next(1, 7) yazmalısın; üst sınır dahil değildir." };
        if (!/Console\.Write(Line)?\s*\(/.test(code)) return { ok: false, msg: "Atılan zarı Console.WriteLine ile ekrana yazdırmalısın." };
        return { ok: true };
    },
    "w4-2": (code, analysis) => {
        if (!/new\s+int\s*\[\s*\w+\.Length\s*\]/.test(code)) return { ok: false, msg: "Yeni diziyi new int[b.Length] ile b'nin uzunluğunda tanımlamalısın." };
        if (!/\.Length\s*-\s*1\s*-\s*\w+\s*\]/.test(code)) return { ok: false, msg: "Ters yerleştirmek için c[c.Length - 1 - i] gibi bir indeks kullanmalısın." };
        if (!/Console\.Write(Line)?\s*\(/.test(code)) return { ok: false, msg: "Ters çevrilmiş diziyi Console.WriteLine ile yazdırmalısın." };
        return { ok: true };
    },
    "w5-0": (code, analysis) => {
        if (!/int\s*\[\s*,\s*\]/.test(code)) return { ok: false, msg: "İki boyutlu dizi için int[,] tanımını kullanmalısın." };
        if (!hasNestedLoops(analysis)) return { ok: false, msg: "Satır ve sütunları gezmek için iç içe iki for döngüsü gerekli." };
        if (!/GetLength\s*\(\s*0\s*\)/.test(code) || !/GetLength\s*\(\s*1\s*\)/.test(code)) return { ok: false, msg: "Satır sayısı için GetLength(0), sütun sayısı için GetLength(1) kullanmalısın." };
        if (!/Console\.Write(Line)?\s*\(/.test(code)) return { ok: false, msg: "Dizi elemanlarını Console.Write veya Console.WriteLine ile yazdırmalısın." };
        return { ok: true };
    },
    "w5-1": (code, analysis) => {
        if (!/int\s*\[\s*,\s*\]/.test(code)) return { ok: false, msg: "Önce int[,] türünde iki boyutlu dizi tanımlamalısın." };
        if (!/new\s+Random\s*\(/.test(code) || !/\.Next\s*\(\s*51\s*\)/.test(code)) return { ok: false, msg: "0–50 aralığı için Random ve Next(51) kullanmalısın." };
        if (!/int\s+max\s*=\s*int\.MinValue/.test(code) || !/int\s+min\s*=\s*int\.MaxValue/.test(code)) return { ok: false, msg: "Max/min başlangıçlarını int.MinValue ve int.MaxValue olarak belirlemelisin." };
        if (!/GetLength\s*\(\s*0\s*\)/.test(code) || !/GetLength\s*\(\s*1\s*\)/.test(code)) return { ok: false, msg: "İki boyutu GetLength(0) ve GetLength(1) ile dolaşmalısın." };
        if (!bodyHas(analysis, "if", /\bmax\s*=(?!=)/, c => />\s*max/.test(c.condition)) || !bodyHas(analysis, "if", /\bmin\s*=(?!=)/, c => /<\s*min/.test(c.condition))) return { ok: false, msg: "Her elemanı max ve min değişkenleriyle karşılaştırmalısın." };
        return { ok: true };
    },
    "w5-2": (code, analysis) => {
        if (!/int\s*\[\s*\]/.test(code)) return { ok: false, msg: "Sıralanacak değerleri bir int[] dizisinde tutmalısın." };
        if (!hasNestedLoops(analysis)) return { ok: false, msg: "Seçmeli sıralama için dış ve iç for döngüleri gerekli." };
        if (!/\>\s*\w+/.test(code) || !/indis/.test(code)) return { ok: false, msg: "Kalan bölümdeki en büyük elemanı karşılaştırıp indis bilgisini saklamalısın." };
        if (!/gecici/.test(code) || !/dizi\s*\[\s*\w+\s*\]\s*=\s*dizi\s*\[\s*indis\s*\]/.test(code)) return { ok: false, msg: "İki elemanı gecici değişken kullanarak yer değiştirmelisin." };
        if (!/Console\.Write(Line)?\s*\(/.test(code)) return { ok: false, msg: "Sıralanmış diziyi ekrana yazdırmalısın." };
        return { ok: true };
}
};

export function hasPracticeValidator(validationId) {
    return Object.hasOwn(PRACTICE_TASK_VALIDATORS, validationId);
}

export function validatePracticeCode(validationId, source) {
    if (!hasPracticeValidator(validationId)) return invalid("Bu görev için yapı kontrolü tanımlanmamış.");
    const analysis = analyzeCSharpSource(source);
    if (!analysis.ok) return analysis;
    return PRACTICE_TASK_VALIDATORS[validationId](analysis.code, analysis);
}

export function validateFinalPrepCode(checks, source) {
    const analysis = analyzeCSharpSource(source);
    if (!analysis.ok) return analysis;
    if (!Array.isArray(checks) || !checks.length) return invalid("Bu görev için yapı kontrolü tanımlanmamış.");
    try {
        const missing = checks.filter(check => {
            if (!check || typeof check.pattern !== "string" || !check.pattern) throw new Error("invalid check");
            return countMatches(analysis, check.pattern) < Math.max(1, Number(check.minCount) || 1);
        });
        return { ok: !missing.length, missing };
    } catch {
        return invalid("Bu görevin kontrol kuralları okunamadı.");
    }
}
