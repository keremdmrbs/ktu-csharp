// Liquid Glass accent picker: a single, keyboard-accessible dialog for both
// existing color inputs. Native inputs remain the fallback without dialog support.
const clamp = n => Math.max(0, Math.min(1, n));
export function normalizePickerHex(value) {
    const hex = String(value ?? '').trim().replace(/^#/, '');
    return /^[\da-f]{6}$/i.test(hex) ? '#' + hex.toLowerCase() : null;
}
export function hexToHsv(hex) {
    const value = normalizePickerHex(hex) || '#3291ff';
    const [r,g,b] = [1,3,5].map(i => parseInt(value.slice(i,i+2),16)/255);
    const v = Math.max(r,g,b), d = v-Math.min(r,g,b);
    let h = d === 0 ? 0 : v === r ? (g-b)/d : v === g ? 2+(b-r)/d : 4+(r-g)/d;
    return { h: ((h*60+360)%360), s: v ? d/v : 0, v };
}
export function hsvToHex({h,s,v}) {
    h = ((h%360)+360)%360; s=clamp(s); v=clamp(v);
    const f = n => {
        const k = (n+h/60)%6;
        return Math.round(255*v*(1-s*Math.max(0,Math.min(k,4-k,1)))).toString(16).padStart(2,'0');
    };
    return '#' + f(5)+f(3)+f(1);
}
const triggers = new Map();
export function syncLiquidColorPicker(input) {
    const trigger = triggers.get(input);
    if (trigger) {
        const hex = normalizePickerHex(input.value) || '#3291ff';
        trigger.style.setProperty('--picker-color',hex);
        trigger.querySelector('.ktu-color-code').textContent = hex.toUpperCase();
    }
}
function install() {
    if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
    const sources = ['liquid-accent-input','lg18-color-input'].map(id=>document.getElementById(id)).filter(Boolean);
    if (!sources.length) return;
    const dialog = document.createElement('dialog');
    dialog.id='ktu-color-dialog';
    dialog.setAttribute('aria-labelledby','ktu-color-title');
    dialog.innerHTML=`
      <div class="ktu-color-head">
        <div><span class="ktu-color-kicker">LIQUID GLASS</span><h2 id="ktu-color-title">Vurgu rengini seç</h2></div>
        <button type="button" class="ktu-color-close" aria-label="Kapat">×</button>
      </div>
      <div class="ktu-color-preview"><span class="ktu-color-orb"></span><div><strong>Renk önizlemesi</strong><small>Temanın kişisel dokunuşu</small></div><span class="ktu-color-demo" aria-hidden="true">Aa</span></div>
      <div class="ktu-color-plane" aria-hidden="true"><span class="ktu-color-cursor"></span></div>
      <div class="ktu-color-controls">
        <label><span>Renk tonu</span><input data-hsv="h" class="ktu-color-hue" type="range" min="0" max="359" step="1"></label>
        <div class="ktu-color-pair">
          <label><span>Doygunluk</span><input data-hsv="s" type="range" min="0" max="100" step="1"></label>
          <label><span>Parlaklık</span><input data-hsv="v" type="range" min="0" max="100" step="1"></label>
        </div>
      </div>
      <div class="ktu-color-hex-row"><label for="ktu-color-hex">HEX</label><input id="ktu-color-hex" type="text" maxlength="7" spellcheck="false" autocapitalize="characters" aria-describedby="ktu-color-error"><button type="button" class="ktu-color-eyedrop" hidden aria-label="Ekrandan renk seç" title="Ekrandan renk seç"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m15 4 5 5-3 3-5-5 3-3ZM12 8 4 16v4h4l8-8M14 10l3 3"/></svg></button></div>
      <p id="ktu-color-error" role="status" hidden>6 haneli bir HEX renk kodu gir.</p>
      <div class="ktu-color-presets" role="group" aria-label="Hazır renkler"></div>
      <div class="ktu-color-footer"><button type="button" class="ktu-color-cancel">Vazgeç</button><button type="button" class="ktu-color-apply">Rengi seç <span aria-hidden="true">✓</span></button></div>`;
    document.body.append(dialog);
    const $ = selector => dialog.querySelector(selector);
    const plane = $('.ktu-color-plane'), cursor = $('.ktu-color-cursor'), hex = $('#ktu-color-hex'), error = $('#ktu-color-error'), apply = $('.ktu-color-apply');
    const ranges = [...dialog.querySelectorAll('[data-hsv]')];
    const presets = [['#3291ff','Mavi'],['#22d3ee','Turkuaz'],['#34d399','Yeşil'],['#a78bfa','Mor'],['#f472b6','Pembe'],['#fb923c','Turuncu']];
    let source = null, state = hexToHsv('#3291ff'), color = '#3291ff', activePointer = null, generation = 0;
    function render({keepHex=false}={}) {
        color = hsvToHex(state);
        dialog.style.setProperty('--picker-color', color);
        dialog.style.setProperty('--picker-hue', `hsl(${state.h} 100% 50%)`);
        cursor.style.left = `${state.s*100}%`;
        cursor.style.top = `${(1-state.v)*100}%`;
        for (const range of ranges) range.value = Math.round(state[range.dataset.hsv]*(range.dataset.hsv==='h'?1:100));
        if (!keepHex) hex.value = color.toUpperCase();
        hex.removeAttribute('aria-invalid'); error.hidden=true; apply.disabled=false;
        dialog.querySelectorAll('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.color===color)));
    }
    function choose(value, options) {
        state = hexToHsv(value);
        render(options);
    }
    for (const [value,name] of presets) {
        const b=document.createElement('button');
        b.type='button'; b.dataset.color=value; b.style.setProperty('--swatch',value);
        b.setAttribute('aria-label',name); b.title=name;
        b.addEventListener('click',()=>choose(value));
        $('.ktu-color-presets').append(b);
    }
    function open(input) {
        if (dialog.open || input.disabled) return;
        source=input; ++generation;
        choose(input.value);
        // Reflect the actual theme even when opened from the color news card.
        dialog.classList.toggle('is-light',document.documentElement.classList.contains('light'));
        dialog.showModal();
    }
    for (const input of sources) {
        const trigger=document.createElement('button');
        trigger.type='button'; trigger.className='ktu-color-trigger';
        trigger.setAttribute('aria-label',input.getAttribute('aria-label') || 'Özel vurgu rengi');
        trigger.setAttribute('aria-haspopup','dialog'); trigger.setAttribute('aria-controls',dialog.id);
        trigger.innerHTML='<span class="ktu-color-orb" aria-hidden="true"></span><span class="ktu-color-code"></span><svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m5 3 5 5-5 5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        trigger.addEventListener('click',()=>open(input));
        input.addEventListener('input',()=>syncLiquidColorPicker(input));
        input.insertAdjacentElement('afterend',trigger);
        input.hidden=true;
        triggers.set(input,trigger); syncLiquidColorPicker(input);
    }
    ranges.forEach(range=>range.addEventListener('input',()=>{
        const key=range.dataset.hsv; state[key]=Number(range.value)/(key==='h'?1:100); render();
    }));
    function fromPoint(e) {
        const r=plane.getBoundingClientRect();
        state.s=clamp((e.clientX-r.left)/r.width);
        state.v=clamp(1-(e.clientY-r.top)/r.height);
        render();
    }
    plane.addEventListener('pointerdown',e=>{
        if(e.button!==0 || activePointer!==null) return;
        activePointer=e.pointerId; plane.setPointerCapture(e.pointerId); fromPoint(e);
    });
    plane.addEventListener('pointermove',e=>{if(e.pointerId===activePointer) fromPoint(e);});
    plane.addEventListener('lostpointercapture',()=>{activePointer=null;});
    hex.addEventListener('input',()=>{
        const value=normalizePickerHex(hex.value);
        if(value) choose(value,{keepHex:true});
        else { hex.setAttribute('aria-invalid','true'); error.hidden=false; apply.disabled=true; }
    });
    hex.addEventListener('blur',()=>{if(normalizePickerHex(hex.value)) hex.value=color.toUpperCase();});
    function restoreTrigger() {
        if (!source) return;
        ++generation;
        const trigger=triggers.get(source);
        source=null; activePointer=null;
        if(trigger?.isConnected) trigger.focus({preventScroll:true});
    }
    function close() {
        if(dialog.open) dialog.close();
        restoreTrigger();
    }
    $('.ktu-color-close').addEventListener('click',close);
    $('.ktu-color-cancel').addEventListener('click',close);
    apply.addEventListener('click',()=>{
        if(!source || apply.disabled) return;
        const input=source;
        input.value=color;
        input.dispatchEvent(new Event('input',{bubbles:true}));
        syncLiquidColorPicker(input); close();
    });
    dialog.addEventListener('click',e=>{
        if(e.target!==dialog) return;
        const r=dialog.getBoundingClientRect();
        if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) close();
    });
    // Don't allow the announcement's own keyboard handler to close or trap
    // focus behind this native modal. Browser handles Tab inside the dialog.
    dialog.addEventListener('keydown',e=>{
        if(e.key==='Tab'||e.key==='Escape') e.stopPropagation();
        if(e.key==='Escape') { e.preventDefault(); close(); }
        else if(e.key==='Enter' && e.target===hex && !apply.disabled) {e.preventDefault(); apply.click();}
    });
    dialog.addEventListener('cancel',e=>{ e.preventDefault(); close(); });
    dialog.addEventListener('close',()=>{ if(!dialog.open) restoreTrigger(); });
    if('EyeDropper' in window) {
        const eye=$('.ktu-color-eyedrop'); eye.hidden=false;
        eye.addEventListener('click',async()=>{
            const current=generation;
            try { const picked=await new window.EyeDropper().open(); if(dialog.open&&current===generation) choose(picked.sRGBHex); } catch {}
        });
    }
}
if(typeof document !== 'undefined') install();
