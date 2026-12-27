// GitHub butonu: tıklamada/klavyede yıldız nabzı + kısa geri bildirim ve mobil dock yüksekliği senkronu.
(function () {
    const link = document.getElementById("github-repo-link");
    if (link) {
        const text = link.querySelector(".github-star-text");
        if (text) {
            const idle = text.textContent;
            let timer = 0;

            const triggerStarFeedback = () => {
                link.classList.remove("is-starring");
                void link.offsetWidth;
                link.classList.add("is-starring");
                link.setAttribute("data-star-hover", "true");
                text.textContent = "Yıldızlanıyor...";
                clearTimeout(timer);
                timer = setTimeout(() => {
                    link.classList.remove("is-starring");
                    link.removeAttribute("data-star-hover");
                    text.textContent = idle;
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
