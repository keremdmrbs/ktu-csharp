import { test } from 'node:test';
import assert from 'node:assert/strict';
import { swatchShape,previewSwatchShape } from '../liquid-color-shapes.js';

test('each Liquid Glass preset has a distinct silhouette', () => {
    const presets=['#3291ff','#22d3ee','#34d399','#a78bfa','#f472b6','#fb923c'];
    assert.deepEqual(presets.map(c=>swatchShape(c).name),['diamond','triangle','hexagon','clover','sparkle','star']);
    assert.equal(new Set(presets.map(c=>swatchShape(c).path)).size,6);
    assert.equal(swatchShape('#3291FF').name,'diamond');
    assert.equal(swatchShape('#ffffff'),null);
});

test('live preview follows preset and neighboring hues; neutral colors stay round',()=>{
    assert.equal(previewSwatchShape('#f472b6').name,'sparkle');
    assert.equal(previewSwatchShape('#a78bfa').name,'clover');
    assert.equal(previewSwatchShape('#ff9f44').name,'star');
    assert.equal(previewSwatchShape('#00d3d9').name,'triangle');
    assert.equal(previewSwatchShape('#999999').name,'circle');
});
