import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hexToHsv,hsvToHex,normalizePickerHex } from '../liquid-color-picker.js';

test('color picker normalizes exact hex codes and rejects malformed values',()=>{
    assert.equal(normalizePickerHex(' #AbCdEf '),'#abcdef');
    assert.equal(normalizePickerHex('3291ff'),'#3291ff');
    for(const value of ['#fff','red','javascript:','<script>','1234567',null]) assert.equal(normalizePickerHex(value),null);
});
test('HSV picker round trips hues, black, white, gray and preset colors',()=>{
    for(const value of ['#000000','#ffffff','#808080','#ff0000','#00ff00','#0000ff','#3291ff','#22d3ee','#34d399','#a78bfa','#f472b6','#fb923c','#012345']) {
        assert.equal(hsvToHex(hexToHsv(value)),value);
    }
    assert.equal(hsvToHex({h:180,s:1,v:1}),'#00ffff');
    assert.equal(hsvToHex({h:0,s:0,v:1}),'#ffffff');
});
