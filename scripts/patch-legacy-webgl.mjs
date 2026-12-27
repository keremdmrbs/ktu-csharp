// Reproducible compatibility patch for the checked-in legacy generated bundles.
// Those bundles predate lesson-button/build.mjs and contain no separate source in this repository.
// Run again after replacing a legacy artifact; fails closed if its known patch points change.
import { readFileSync, writeFileSync } from 'node:fs';

function patch(file, replacements) {
    const url = new URL('../' + file, import.meta.url);
    let source = readFileSync(url, 'utf8');
    for (const [from, to] of replacements) {
        if (source.includes(to)) continue;
        if (source.split(from).length !== 2) throw new Error('Unexpected patch point in ' + file);
        source = source.replace(from, to);
    }
    writeFileSync(url, source);
}

patch('liquid-controls.bundle.js', [
    // Start in the CSS fallback state when the shared capability check says no.
    ['let u=t.current;if(!u)return;let o=!1;return Promise.resolve().then(()=>(qy(),Gy))',
     'let u=t.current;if(!u)return;if(window.ktuWebGL2?.available===!1){i(!0);return}let o=!1;return Promise.resolve().then(()=>(qy(),Gy))'],
    // The legacy runtime already caches its promise (including rejection). Warn only once.
    ['console.warn("Liquid glass renderer unavailable",s),o||i(!0)',
     'window.__ktuGlassControlWarning||(window.__ktuGlassControlWarning=!0,console.warn("Liquid glass renderer unavailable",s)),o||i(!0)'],
]);

patch('script.js', [
    ['function $2(){let e=document.createElement("canvas")',
     'function $2(){if(window.ktuWebGL2?.available===!1)return null;let e=document.createElement("canvas")'],
    ['function Ib(){if(Fo!==void 0)return Fo;',
     'function Ib(){if(window.ktuWebGL2?.available===!1)return null;if(Fo!==void 0)return Fo;'],
    ['let a=t.getContext("webgl2",{antialias:!1,premultipliedAlpha:!0,alpha:this.alpha',
     'let a=window.ktuWebGL2?.available===!1?null:t.getContext("webgl2",{antialias:!1,premultipliedAlpha:!0,alpha:this.alpha'],
]);
