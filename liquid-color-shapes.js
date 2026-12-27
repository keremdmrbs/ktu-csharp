// Shared decorative swatches: one soft glass silhouette per preset.
// Buttons keep their existing labels, pressed state and click handlers.
const shapes = Object.freeze({
    '#3291ff': { name:'diamond', path:'M24 3.5C27.2 3.5 29.2 5.5 32.2 8.5L39.5 15.8C45.3 21.6 45.3 26.4 39.5 32.2L32.2 39.5C26.4 45.3 21.6 45.3 15.8 39.5L8.5 32.2C2.7 26.4 2.7 21.6 8.5 15.8L15.8 8.5C18.8 5.5 20.8 3.5 24 3.5Z' },
    '#22d3ee': { name:'triangle', path:'M18.2 8.7C21.3 3.5 26.7 3.5 29.8 8.7L44 32.8C47.2 38.3 43.8 43 37.7 43H10.3C4.2 43 .8 38.3 4 32.8Z' },
    '#34d399': { name:'hexagon', path:'M19.4 4.7Q24 2 28.6 4.7L39 10.7Q44 13.5 44 19.3V28.7Q44 34.5 39 37.3L28.6 43.3Q24 46 19.4 43.3L9 37.3Q4 34.5 4 28.7V19.3Q4 13.5 9 10.7Z' },
    '#a78bfa': { name:'clover', path:'M24 3C30.5 3 34.1 7.5 35.1 13.2C40.9 14.1 45 18.2 45 24C45 29.8 40.9 33.9 35.1 34.8C34.1 40.5 30.5 45 24 45C17.5 45 13.9 40.5 12.9 34.8C7.1 33.9 3 29.8 3 24C3 18.2 7.1 14.1 12.9 13.2C13.9 7.5 17.5 3 24 3Z' },
    '#f472b6': { name:'sparkle', path:'M24 2.7C27.4 2.7 28.2 12.8 33.2 15.4C37.8 18 45.3 20.3 45.3 24C45.3 27.7 37.8 30 33.2 32.6C28.2 35.2 27.4 45.3 24 45.3C20.6 45.3 19.8 35.2 14.8 32.6C10.2 30 2.7 27.7 2.7 24C2.7 20.3 10.2 18 14.8 15.4C19.8 12.8 20.6 2.7 24 2.7Z' },
    '#fb923c': { name:'star', path:'M24 3C29 3 29.9 10.3 33.5 11.4C37.1 12.5 42.7 9.4 45 13.9C47.3 18.4 41.2 21.2 41.2 24C41.2 26.8 47.3 29.6 45 34.1C42.7 38.6 37.1 35.5 33.5 36.6C29.9 37.7 29 45 24 45C19 45 18.1 37.7 14.5 36.6C10.9 35.5 5.3 38.6 3 34.1C.7 29.6 6.8 26.8 6.8 24C6.8 21.2 .7 18.4 3 13.9C5.3 9.4 10.9 12.5 14.5 11.4C18.1 10.3 19 3 24 3Z' },
});
let id=0;
export function swatchShape(color) {
    const key=String(color).toLowerCase();
    return Object.hasOwn(shapes,key) ? shapes[key] : null;
}
const circle={name:'circle',path:'M24 3A21 21 0 1 1 24 45A21 21 0 1 1 24 3Z'};
function hueOf(hex) {
    const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
    const max=Math.max(r,g,b), d=max-Math.min(r,g,b);
    if(max===0 || d/max < .08) return null;
    const h=max===r?(g-b)/d:max===g?2+(b-r)/d:4+(r-g)/d;
    return (h*60+360)%360;
}
export function previewSwatchShape(color) {
    if(!/^#[0-9a-f]{6}$/i.test(color)) return circle;
    const direct=swatchShape(color);
    if(direct) return direct;
    const h=hueOf(color);
    if(h===null) return circle;
    let closest=null, distance=Infinity;
    for(const [preset,shape] of Object.entries(shapes)) {
        const d=Math.abs(h-hueOf(preset)), round=Math.min(d,360-d);
        if(round<distance) { distance=round; closest=shape; }
    }
    return closest || circle;
}
export function applyLiquidSwatchShape(button, color) {
    const shape=swatchShape(color);
    if (!shape) return;
    drawShape(button,shape,color,false);
}
export function applyLiquidPreviewShape(host, color) {
    if(!host || !/^#[0-9a-f]{6}$/i.test(color)) return;
    drawShape(host,previewSwatchShape(color),color,true);
}
function drawShape(button,shape,color,preview) {
    button.style.setProperty('--swatch', String(color).toLowerCase());
    if (button.dataset.swatchShape===shape.name && button.querySelector('.ktu-swatch-shape')) return;
    button.querySelector('.ktu-swatch-shape')?.remove();
    const uid='ktu-sw-'+(++id), path=shape.path;
    button.dataset.swatchShape=shape.name;
    // Only paths and validated preset colors from this module enter the SVG.
    button.insertAdjacentHTML('afterbegin', `<svg class="ktu-swatch-shape" viewBox="${preview ? '0 0 48 48' : '-4 -4 56 56'}" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="${uid}-light" x1=".25" y1="0" x2=".75" y2="1"><stop stop-color="#fff" stop-opacity=".58"/><stop offset=".42" stop-color="#fff" stop-opacity=".08"/><stop offset=".72" stop-color="#000" stop-opacity=".025"/><stop offset="1" stop-color="#11203a" stop-opacity=".25"/></linearGradient>
        <radialGradient id="${uid}-shine" cx=".29" cy=".2" r=".68"><stop stop-color="#fff" stop-opacity=".72"/><stop offset=".34" stop-color="#fff" stop-opacity=".24"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <linearGradient id="${uid}-rim" x1="0" y1="0" x2=".75" y2="1"><stop stop-color="#fff" stop-opacity=".65"/><stop offset=".48" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#102139" stop-opacity=".18"/></linearGradient>
      </defs>
      <path class="ktu-swatch-selection" d="${path}" fill="none" transform="translate(24 24) scale(1.2) translate(-24 -24)"/>
      <path class="ktu-swatch-base" d="${path}" fill="var(--swatch)"/>
      <path class="ktu-swatch-optics" d="${path}" fill="url(#${uid}-light)"/>
      <path class="ktu-swatch-optics" d="${path}" fill="url(#${uid}-shine)" stroke="url(#${uid}-rim)" stroke-width="1.2"/>
      <path class="ktu-swatch-check" d="M16 24.5l5.4 5.4L32 19.3" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`);
}
if (typeof document !== 'undefined') {
    for (const button of document.querySelectorAll('[data-liquid-accent],[data-lg18-accent]')) {
        applyLiquidSwatchShape(button,button.dataset.liquidAccent || button.dataset.lg18Accent);
    }
}
