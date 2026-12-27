import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'

const script = readFileSync(new URL('../script.js', import.meta.url), 'utf8')
const code = script.slice(script.indexOf('        function cancelWeekTransitions('), script.indexOf('        function renderLessonsHeader'))
function fixture(simpleMode = false, reduced = false) {
    let changed = [], focus = 0
    const animations = []
    const node = (near = true) => ({
        getBoundingClientRect: () => ({ width: 100, height: 40, top: near ? 20 : 2000, bottom: near ? 60 : 2040 }),
        animate: (frames, timing) => {
            let resolve, reject
            const finished = new Promise((res, rej) => { resolve = res; reject = rej })
            const a = { timing, frames, finished, finish: resolve, cancelled: false, cancel() { a.cancelled = true; reject(new Error('canceled')) } }
            animations.push(a)
            return a
        },
    })
    const tab = id => ({ dataset: { wk: id }, closest: () => ({ id: 'week-tabs' }) })
    const tabs = ['w1','w2','w3'].map(tab)
    const state = { simpleMode }
    const body = {}
    const document = { body, activeElement: tabs[1], getElementById: id => els[id] }
    const els = {
        'lessons-week-title': { parentElement: { parentElement: node() } },
        'lg-side': node(), 'lessons-container': { children: [node(), node(false), node(), node(false)] },
        'week-tabs': { querySelectorAll: () => tabs.map(t => ({ ...t, focus: () => focus++ })) }
    }
    const context = {
        state, weekEnterAnimations: new Set(), pendingWeekChange: null, currentPageView: 'home', document,
        matchMedia: () => ({ matches: reduced }), innerHeight: 800,
        getActiveWeekId: () => changed.at(-1) || 'w1', setActiveWeek(id) { changed.push(id); runInNewContext('cancelWeekTransitions(false)', context); document.activeElement = body },
        switchPageView() {}, playInterfaceSound() {}, programmaticScrollUntil: 0
    }
    runInNewContext(code, context)
    return { context, animations, changed, get focus(){return focus}, click(id) {context.event={target:{closest:()=>tabs.find(t=>t.dataset.wk===id)}};runInNewContext('onWeekTabClick(event)',context)},
        run: expression => runInNewContext(expression,context) }
}
const flush = () => new Promise(resolve => setImmediate(resolve))
test('old week fades out, then new week enters slowly; keyboard focus restored', async () => {
    const f = fixture()
    f.click('w2')
    assert.deepEqual(f.changed, [])
    assert.ok(f.animations.length>0)
    assert.ok(f.animations.every(a=>a.timing.duration===210 && a.frames[1].opacity===.05))
    f.animations.forEach(a=>a.finish())
    await flush()
    assert.deepEqual(f.changed,['w2'])
    assert.equal(f.focus,1)
    const entering = f.animations.filter(a=>a.timing.duration===580)
    assert.ok(entering.length>0 && entering.every(a=>a.frames[0].opacity===.05))
    entering.forEach(a=>a.finish())
    await flush()
    assert.equal(f.context.weekEnterAnimations.size,0)
})
test('rapid clicks commit only latest requested week', async () => {
    const f=fixture()
    f.click('w2')
    const old=[...f.animations]
    f.click('w3')
    assert.ok(old.every(a=>a.cancelled))
    f.animations.filter(a=>!a.cancelled).forEach(a=>a.finish())
    await flush()
    assert.deepEqual(f.changed,['w3'])
})
test('simple mode and reduced motion skip animation; enabling during fade finishes selection', async () => {
    for (const f of [fixture(true), fixture(false,true)]) {
        f.click('w2')
        assert.equal(f.animations.length,0)
        assert.deepEqual(f.changed,['w2'])
    }
    const f=fixture()
    f.click('w2')
    f.context.state.simpleMode=true
    f.run('cancelWeekTransitions()')
    await flush()
    assert.deepEqual(f.changed,['w2'])
    assert.ok(f.animations.every(a=>a.cancelled))
})
