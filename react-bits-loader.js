/* Mount the optional theme only while chosen. Existing app controls own navigation. */
(() => {
    const html = document.documentElement;
    let loading = false;
    function sync() {
        if (html.dataset.pack !== 'reactbits' || loading || window.ktuReactBits) return;
        loading = true;
        const css = document.createElement('link');
        css.rel = 'stylesheet';
        css.href = './react-bits.bundle.css';
        document.head.append(css);
        const js = document.createElement('script');
        js.src = './react-bits.bundle.js';
        js.defer = true;
        js.addEventListener('error', () => { loading = false; js.remove(); }, { once: true });
        document.head.append(js);
    }
    // Use the existing navigation handlers (including license and exam guest restrictions).
    document.addEventListener('click', event => {
        const action = event.target.closest('#rb-hero-extra [data-rb-action]');
        if (!action || html.dataset.pack !== 'reactbits') return;
        if (action.dataset.rbAction === 'lessons') document.querySelector('.nav-home-link[data-home-scroll="lessons-section"]')?.click();
        else if (action.dataset.rbAction === 'prep') document.getElementById('final-prep-fab')?.click();
    });
    new MutationObserver(sync).observe(html, { attributes: true, attributeFilter: ['data-pack'] });
    sync();
})();
