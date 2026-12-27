import test from 'node:test'
import assert from 'node:assert/strict'
import { normalizeLiquidBlur, normalizeLiquidTransparency, liquidTint, liquidBlur } from '../liquid-appearance.js'

test('appearance defaults are compatible with stored profiles, malformed values are safe', () => {
    for (const value of [undefined, null, '', NaN, Infinity, 'bad', false]) {
        assert.equal(normalizeLiquidBlur(value), 2)
        assert.equal(normalizeLiquidTransparency(value), 50)
    }
    assert.equal(normalizeLiquidBlur(999), 16)
    assert.equal(normalizeLiquidTransparency(-1), 15)
    assert.equal(normalizeLiquidTransparency(0), 15)
    assert.equal(normalizeLiquidBlur(0), 2)
    assert.equal(normalizeLiquidBlur(-5), 2)
    assert.equal(normalizeLiquidTransparency('75'), 75)
})
test('center preserves original tint; higher transparency reduces only fill', () => {
    for (const [base,min] of [[.28,.12],[.92,.78],[.78,.62],[.55,.30]]) {
        assert.equal(liquidTint(base,50,min),base)
        assert.equal(liquidTint(base,0,min),liquidTint(base,15,min))
        assert.ok(liquidTint(base,15,min)<1 && liquidTint(base,15,min)>base)
        assert.ok(Math.abs(liquidTint(base,100,min)-min)<1e-10)
        assert.ok(liquidTint(base,65,min)<base)
        assert.ok(liquidTint(base,25,min)>base)
    }
})
test('minimum preserves original blur, mobile maximum is capped', () => {
    for (const base of [2,10,24,28]) {
        assert.equal(liquidBlur(base,0),base)
        assert.equal(liquidBlur(base,2),base)
        assert.equal(liquidBlur(base,16),base+14)
        assert.equal(liquidBlur(base,16,true),base+4)
    }
})
