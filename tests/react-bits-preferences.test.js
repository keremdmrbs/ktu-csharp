import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeReactBitsMode, normalizeReactBitsPalette, reactBitsAccent, REACT_BITS_PALETTES} from '../react-bits-preferences.js';
test('React Bits defaults safely and rejects unknown or inherited choices', () => {
  for (const value of [undefined, null, '', 'system', '__proto__']) assert.equal(normalizeReactBitsMode(value), 'dark');
  for (const value of [undefined, null, '', 'constructor', '__proto__', 'toString', 'unknown']) assert.equal(normalizeReactBitsPalette(value), 'violet');
  assert.equal(normalizeReactBitsMode('light'), 'light');
});
test('React Bits palettes independently support both appearances with matching RGB accents', () => {
  for (const key of Object.keys(REACT_BITS_PALETTES)) {
    const light = reactBitsAccent('light', key), dark = reactBitsAccent('dark', key);
    assert.notEqual(light.main, dark.main);
    for (const colors of [light,dark]) {
      assert.match(colors.main, /^#[0-9a-f]{6}$/);
      assert.equal(colors.rgb.split(', ').map(n=>Number(n).toString(16).padStart(2,'0')).join(''), colors.main.slice(1));
    }
  }
});
