// Mobil alt bar: bağımsız Liquid Glass katmanı.
// Kapsül biçimli SVG kırılma haritası (feImage + feDisplacementMap, kromatik RGB kayması),
// canvas ile çizilen kromatik kenar ışığı ve rAF yay fiziği. script.js'ten bağımsızdır.
(function () {
    const dock = document.getElementById("mobile-ui-dock");
    if (!dock) return;
    const NS = "http://www.w3.org/2000/svg";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    // --- Gizli SVG: lg-lens-refract ---
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
    svg.setAttribute("aria-hidden", "true");
    svg.style.cssText = "position:fixed;width:0;height:0;pointer-events:none";
    const ch = (m) => '<feColorMatrix type="matrix" values="' + m + '"/>';
    svg.innerHTML =
        '<filter id="lg-lens-refract" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
        '<feImage id="lg-lens-map" x="0" y="0" width="120" height="54" preserveAspectRatio="none" result="map"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="map" scale="10" xChannelSelector="R" yChannelSelector="G" result="dR"/>' +
        '<feColorMatrix in="dR" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="cR"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="map" scale="12" xChannelSelector="R" yChannelSelector="G" result="dG"/>' +
        '<feColorMatrix in="dG" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="cG"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="map" scale="14" xChannelSelector="R" yChannelSelector="G" result="dB"/>' +
        '<feColorMatrix in="dB" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="cB"/>' +
        '<feBlend in="cR" in2="cG" mode="screen" result="rg"/>' +
        '<feBlend in="rg" in2="cB" mode="screen"/>' +
        '</filter>';
    document.body.appendChild(svg);

    // backdrop-filter içinde url() yalnızca Chromium tabanlı (iOS dışı) tarayıcılarda çalışır.
    let refract = false;
    try {
        refract = CSS.supports("backdrop-filter", "url(#lg-lens-refract)") &&
            /Chrome|Chromium|Edg/.test(navigator.userAgent) && !/iPhone|iPad/.test(navigator.userAgent);
    } catch (e) {}
    dock.classList.toggle("dock-refract", refract);
    dock.classList.add("dock-lens-on");

    // --- Mercek katmanı ---
    const lens = document.createElement("div");
    lens.className = "m-dock-lens";
    lens.setAttribute("aria-hidden", "true");
    const shine = document.createElement("i");
    shine.className = "m-dock-lens-shine";
    const rim = document.createElement("canvas");
    rim.className = "m-dock-lens-rim";
    lens.appendChild(shine);
    lens.appendChild(rim);
    dock.prepend(lens);

    const btns = () => Array.from(dock.querySelectorAll("[data-mdock]"));
    const geom = (b) => ({ c: b.offsetLeft + b.offsetWidth / 2, w: b.offsetWidth });

    // Yay durumu
    const S = { x: 0, v: 0, tx: 0, w: 0, tw: 0, ready: false, pressing: false, raf: 0, pointerId: null };
    const K = 260, D = 22;

    // --- Kırılma haritası: kapsül kenarında içe doğru yer değiştirme ---
    const mapImg = svg.querySelector("#lg-lens-map");
    const dispNodes = svg.querySelectorAll("feDisplacementMap");
    const BASE = [10, 12, 14];
    let mapW = 0, mapH = 0, rimState = null;

    function buildMap(w, h) {
        w = Math.max(8, Math.round(w)); h = Math.max(8, Math.round(h));
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        const ctx = c.getContext("2d");
        const img = ctx.createImageData(w, h);
        const r = h / 2, edge = r * 0.85;
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                const cx = Math.min(w - r, Math.max(r, x + 0.5));
                let nx = x + 0.5 - cx, ny = y + 0.5 - r;
                const dist = Math.hypot(nx, ny);
                const inside = r - dist;
                let m = 0;
                if (inside > 0 && inside < edge) { const t = 1 - inside / edge; m = t * t; }
                if (dist > 0) { nx /= dist; ny /= dist; }
                const o = (y * w + x) * 4;
                img.data[o] = 128 + 127 * (-nx * m);
                img.data[o + 1] = 128 + 127 * (-ny * m);
                img.data[o + 2] = 128;
                img.data[o + 3] = 255;
            }
        }
        ctx.putImageData(img, 0, 0);
        const url = c.toDataURL();
        mapImg.setAttribute("width", w);
        mapImg.setAttribute("height", h);
        mapImg.setAttribute("href", url);
        mapImg.setAttributeNS("http://www.w3.org/1999/xlink", "href", url);
        mapW = w; mapH = h;
    }

    // --- Kromatik kenar ışığı (her tarayıcıda; kırılmayı desteklemeyenlerde bükülme hissi verir) ---
    function drawRim(w, h, pressing) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        rim.width = Math.round(w * dpr); rim.height = Math.round(h * dpr);
        rim.style.width = w + "px"; rim.style.height = h + "px";
        const g = rim.getContext("2d");
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, w, h);
        const r = h / 2, a = pressing ? 1 : 0.75;
        const path = (dx) => {
            g.beginPath();
            if (g.roundRect) g.roundRect(1 + dx, 1, w - 2, h - 2, r); else g.rect(1 + dx, 1, w - 2, h - 2);
        };
        g.globalCompositeOperation = "lighter";
        g.lineWidth = 1.4;
        [["rgba(255,255,255," + (0.07 * a) + ")", -0.7], ["rgba(235,235,235," + (0.05 * a) + ")", 0], ["rgba(200,200,200," + (0.07 * a) + ")", 0.7]]
            .forEach((p) => { path(p[1]); g.strokeStyle = p[0]; g.stroke(); });
        const top = g.createLinearGradient(0, 0, 0, h);
        top.addColorStop(0, "rgba(255,255,255," + (0.38 * a) + ")");
        top.addColorStop(0.35, "rgba(255,255,255,0)");
        top.addColorStop(0.8, "rgba(255,255,255,0)");
        top.addColorStop(1, "rgba(255,255,255," + (0.12 * a) + ")");
        path(0); g.lineWidth = 1.2; g.strokeStyle = top; g.stroke();
        rimState = { w, h, pressing };
    }

    function ensureLensGraphics() {
        const w = lens.offsetWidth, h = lens.offsetHeight;
        if (!w || !h) return;
        if (refract && (Math.abs(w - mapW) > 1 || Math.abs(h - mapH) > 1)) buildMap(w, h);
        if (!rimState || Math.abs(rimState.w - w) > 1 || rimState.h !== h || rimState.pressing !== S.pressing) {
            drawRim(w, h, S.pressing);
            if (refract) {
                const k = S.pressing ? 1.25 : 1;
                dispNodes.forEach((n, i) => n.setAttribute("scale", (BASE[i] * k).toFixed(1)));
            }
        }
    }

    function activeBtn() { return dock.querySelector("[data-mdock].is-active") || btns()[0]; }
    function restTarget() {
        const a = activeBtn();
        return a && a.offsetWidth ? geom(a) : null;
    }

    function render() {
        const stretch = reduce.matches ? 0 : Math.min(0.28, Math.abs(S.v) / 2600);
        const sc = S.pressing && !reduce.matches ? 1.08 : 1;
        lens.style.width = S.w + "px";
        lens.style.transform = "translate3d(" + (S.x - S.w / 2) + "px,0,0) scale(" + (sc * (1 + stretch)) + "," + sc + ")";
        ensureLensGraphics();
        btns().forEach((b) => {
            const g = geom(b);
            const k = Math.max(0, 1 - Math.abs(S.x - g.c) / (g.w * 1.25));
            const dx = reduce.matches ? 0 : ((S.x - g.c) / g.w) * 5 * k;
            b.style.setProperty("--dk", k.toFixed(3));
            b.style.setProperty("--dx", dx.toFixed(2) + "px");
        });
    }

    let last = 0;
    function tick(t) {
        const dt = Math.min(0.032, (t - last) / 1000 || 0.016);
        last = t;
        if (reduce.matches) {
            S.x = S.tx; S.v = 0; S.w = S.tw;
        } else {
            S.v += (-K * (S.x - S.tx) - D * S.v) * dt;
            S.x += S.v * dt;
            S.w += (S.tw - S.w) * Math.min(1, dt * 14);
        }
        render();
        const settled = Math.abs(S.x - S.tx) < 0.2 && Math.abs(S.v) < 2 && Math.abs(S.w - S.tw) < 0.2;
        if (settled && !S.pressing) {
            S.x = S.tx; S.v = 0; S.w = S.tw;
            render();
            S.raf = 0;
            btns().forEach((b) => { b.style.removeProperty("--dk"); b.style.removeProperty("--dx"); });
            return;
        }
        S.raf = requestAnimationFrame(tick);
    }
    function kick() { if (!S.raf) { last = performance.now(); S.raf = requestAnimationFrame(tick); } }

    function sync(snap) {
        if (S.pressing) return;
        const g = restTarget();
        if (!g) return;
        S.tx = g.c; S.tw = g.w;
        if (!S.ready || snap) { S.x = g.c; S.w = g.w; S.v = 0; S.ready = true; render(); }
        else kick();
    }

    const pointerX = (e) => e.clientX - dock.getBoundingClientRect().left;
    function clampX(x) {
        const b = btns();
        if (!b.length) return x;
        return Math.min(geom(b[b.length - 1]).c, Math.max(geom(b[0]).c, x));
    }
    function nearest(x) {
        let best = null, bd = Infinity;
        btns().forEach((b) => { const d = Math.abs(x - geom(b).c); if (d < bd) { bd = d; best = b; } });
        return best;
    }

    dock.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        S.pressing = true; S.pointerId = e.pointerId;
        dock.classList.add("is-pressing");
        try { dock.setPointerCapture(e.pointerId); } catch (err) {}
        S.tx = clampX(pointerX(e));
        const n = nearest(S.tx);
        if (n) S.tw = geom(n).w;
        kick();
    });
    dock.addEventListener("pointermove", (e) => {
        if (!S.pressing || e.pointerId !== S.pointerId) return;
        S.tx = clampX(pointerX(e));
        kick();
    });
    function end(e, cancel) {
        if (!S.pressing || e.pointerId !== S.pointerId) return;
        const x = clampX(pointerX(e));
        S.pressing = false; S.pointerId = null;
        dock.classList.remove("is-pressing");
        try { dock.releasePointerCapture(e.pointerId); } catch (err) {}
        const target = cancel ? null : nearest(x);
        if (target && target !== activeBtn()) target.click(); // mevcut gezinme akışını tetikler
        sync(false);
        kick();
    }
    dock.addEventListener("pointerup", (e) => end(e, false));
    dock.addEventListener("pointercancel", (e) => end(e, true));

    const mo = new MutationObserver(() => sync(false));
    btns().forEach((b) => mo.observe(b, { attributes: true, attributeFilter: ["class"] }));
    const resync = () => sync(true);
    window.addEventListener("resize", resync);
    window.addEventListener("orientationchange", resync);
    if (window.ResizeObserver) new ResizeObserver(resync).observe(dock);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(resync);
    sync(true);
})();
