import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const source = readFileSync(new URL('../webgl-capability.js', import.meta.url), 'utf8');
function probe(context) {
    let attempts = 0;
    let released = 0;
    const html = { dataset: {} };
    const window = {};
    runInNewContext(source, {
        document: {
            documentElement: html,
            createElement: tag => ({
                getContext(type) {
                    assert.equal(tag, 'canvas');
                    assert.equal(type, 'webgl2');
                    attempts++;
                    if (context === 'throws') throw new Error('Blocked context');
                    if (context === 'missing') return null;
                    return {
                        isContextLost: () => context === 'lost',
                        getExtension: () => ({ loseContext: () => released++ })
                    };
                }
            })
        },
        window,
    });
    return { available: window.ktuWebGL2.available, marker: html.dataset.ktuWebgl2, attempts, released };
}
test('WebGL2 probe detects support and releases its temporary context', () => {
    assert.deepEqual(probe('available'), { available: true, marker: 'available', attempts: 1, released: 1 });
});
test('WebGL2 returns a stable unsupported result when unavailable or blocked', () => {
    for (const result of ['missing', 'throws']) {
        assert.deepEqual(probe(result), { available: false, marker: 'unavailable', attempts: 1, released: 0 });
    }
});
test('WebGL2 considers an immediately lost context unavailable', () => {
    assert.deepEqual(probe('lost'), { available: false, marker: 'unavailable', attempts: 1, released: 1 });
});
