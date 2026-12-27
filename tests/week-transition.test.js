import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const script = readFileSync(new URL('../script.js', import.meta.url), 'utf8')
const code = script.slice(script.indexOf('        function cancelWeekTransitions()'), script.indexOf('        function renderLessonsHeader'))
function fixture(simpleMode = false, reduced = false) {
    let starts = 0, cancelled = 0, changed = 0, focus = 0
    const node = (visible = true) => ({
        getBoundingClientRect: () => ({ width: 100, height: 40, top: visible ? 20 : 2000, bottom: visible ? 60 : 2040 }),
        animate: (_, timing) => {
            assert.equal(timing.duration, 260); starts++
            return { cancel: () => cancelled++, finished: new Promise(() => {}) }
        },
    })
    const tab = { dataset: { wk: 'w2' }, closest: () => ({ id: 'week-tabs' }) }
    const state = { simpleMode }
    const els = { 'lessons-week-title': { parentElement: node() }, 'lessons-week-count': node(), 'lg-side': node(),
        'lessons-container': { children: [node(), node(false), node(), node()] },
        'week-tabs': { querySelectorAll: () => [{ dataset: { wk: 'w2' }, focus: () => focus++ }] } }
    const context = {
        state, weekEnterAnimations: new Set(), document: { activeElement: tab, getElementById: id => els[id] },
        matchMedia: () => ({ matches: reduced }), innerHeight: 800,
        getActiveWeekId: () => 'w1', setActiveWeek: () => changed++,
        switchPageView() {}, playInterfaceSound() {}, programmaticScrollUntil: 0, event: { target: { closest: () => tab } },
    }
    runInNewContext(code, context)
    return { context, counts: () => ({ starts, cancelled, changed, focus }), run: expression => runInNewContext(expression, context) }
}
test('week click fades only visible content, changes week and restores focus', () => {
    const f = fixture()
    f.run('onWeekTabClick(event)')
    assert.deepEqual(f.counts(), { starts: 5, cancelled: 0, changed: 1, focus: 1 })
    f.run('cancelWeekTransitions()')
    assert.equal(f.counts().cancelled, 5)
})
test('simple mode and reduced motion skip the visual effect, not week changes', () => {
    for (const f of [fixture(true), fixture(false, true)]) {
        f.run('onWeekTabClick(event)')
        assert.equal(f.counts().starts, 0)
        assert.equal(f.counts().changed, 1)
    }
})
