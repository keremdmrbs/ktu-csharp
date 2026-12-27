// GitHub butonu: tıklamada/klavyede yıldız nabzı + kısa geri bildirim ve mobil dock yüksekliği senkronu.
(function () {
    const link = document.getElementById("github-repo-link");
    if (link) {
        const text = link.querySelector(".github-star-text");
        if (text) {
            const idle = text.textContent;
            let timer = 0;
            const star = text.closest(".github-star");
            const icon = star?.querySelector(".github-star-icon");
            const measureStar = () => {
                if (!star || !icon) return;
                const gap = parseFloat(getComputedStyle(star).columnGap) || 0;
                const width = Math.ceil(icon.offsetWidth + gap + text.scrollWidth + 1);
                if (width > 2) link.style.setProperty("--gh-star-open-width", width + "px");
            };
            measureStar();
            document.fonts?.ready.then(measureStar);
            window.addEventListener("resize", measureStar, { passive: true });

            const triggerStarFeedback = () => {
                link.classList.remove("is-starring");
                void link.offsetWidth;
                link.classList.add("is-starring");
                link.setAttribute("data-star-hover", "true");
                text.textContent = "Yıldızlanıyor...";
                measureStar();
                clearTimeout(timer);
                timer = setTimeout(() => {
                    link.classList.remove("is-starring");
                    link.removeAttribute("data-star-hover");
                    text.textContent = idle;
                    measureStar();
                }, 1400);
            };

            link.addEventListener("click", triggerStarFeedback);
            link.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    triggerStarFeedback();
                }
            });
        }
    }

    const dock = document.getElementById("mobile-ui-dock");
    if (!dock || typeof ResizeObserver === "undefined") return;

    const syncDockHeight = () => {
        const rect = dock.getBoundingClientRect();
        if (rect.height > 0) {
            document.documentElement.style.setProperty("--mobile-dock-height", `${Math.ceil(rect.height)}px`);
        }
    };

    const ro = new ResizeObserver(syncDockHeight);
    ro.observe(dock);
    window.addEventListener("orientationchange", syncDockHeight, { passive: true });
    syncDockHeight();
})();
