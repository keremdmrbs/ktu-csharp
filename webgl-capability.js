// Check once per page, before any Liquid Glass renderer initializes.
(() => {
    const canvas = document.createElement('canvas');
    let available = false;
    try {
        const gl = canvas.getContext('webgl2', {
            alpha: true, premultipliedAlpha: true, antialias: false,
            depth: false, stencil: false
        });
        available = !!gl && !gl.isContextLost();
        // The probe is not a renderer: release its GPU resources immediately.
        if (gl) gl.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
        // Disabled hardware acceleration, blocked contexts, or an unsupported browser.
    }
    document.documentElement.dataset.ktuWebgl2 = available ? 'available' : 'unavailable';
    window.ktuWebGL2 = Object.freeze({ available });
})();
