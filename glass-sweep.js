// Liquid Glass Sweep v5 — ders tamamlama butonu için güvenli dalga + tik geçişi.
(function () {
    const SWEEP_COLORS = ["#0d4d1e", "#3fae2a", "#86d44a", "#e4f5dc"];
    const STATE_ATTR = "data-sweep-state";
    const IDLE_LABEL = "Konuyu Tamamla";
    const DONE_LABEL = "Tamamlandı";

    const CHECK_SVG =
        '<svg class="lg-sweep-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';

    let syncing = false;
    let scheduled = false;
    let cleanupTimer = 0;

    function prefersReducedMotion() {
        return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }

    function isCompleteButton(el) {
        if (!(el instanceof HTMLElement)) return false;
        if (el.matches("[data-complete-lesson], [data-lesson-complete], .lesson-complete-btn, .complete-lesson-btn")) {
            return true;
        }
        const inLesson = Boolean(el.closest(".lesson-card, #lessons-container > article"));
        if (!inLesson) return false;
        const txt = (el.textContent || "").trim().toLowerCase();
        const aria = (el.getAttribute("aria-label") || "").trim().toLowerCase();
        return (
            txt.includes("anladım") ||
            txt.includes("tamamla") ||
            txt.includes("tamamlandı") ||
            aria.includes("anladım") ||
            aria.includes("tamamla")
        );
    }

    function isCompletedState(btn, card) {
        if (btn.getAttribute("aria-pressed") === "true") return true;
        if (btn.classList.contains("is-completed") || btn.classList.contains("completed")) return true;
        if (card && card.classList.contains("completed")) return true;
        return false;
    }

    function ensureLabelStructure(btn, completed) {
        const nextText = completed ? DONE_LABEL : IDLE_LABEL;
        const nextState = completed ? "done" : "idle";
        let labelEl = btn.querySelector(".lg-sweep-label");

        if (!labelEl) {
            const existingSvg = btn.querySelector("svg:not(.lg-sweep-check)");
            const frag = document.createDocumentFragment();
            if (existingSvg) {
                existingSvg.classList.add("lg-sweep-icon");
                frag.appendChild(existingSvg);
            }
            labelEl = document.createElement("span");
            labelEl.className = "lg-sweep-label";
            labelEl.textContent = nextText;
            frag.appendChild(labelEl);

            const checkWrap = document.createElement("span");
            checkWrap.className = "lg-sweep-check-wrap";
            checkWrap.innerHTML = CHECK_SVG;
            frag.appendChild(checkWrap);

            btn.replaceChildren(frag);
        } else if (labelEl.textContent !== nextText) {
            labelEl.textContent = nextText;
        }

        if (btn.classList.contains("is-completed") !== completed) {
            btn.classList.toggle("is-completed", completed);
        }
        if (btn.getAttribute(STATE_ATTR) !== nextState) {
            btn.setAttribute(STATE_ATTR, nextState);
        }
    }

    function clearOverlay() {
        document.querySelectorAll(".lg-sweep-page-overlay").forEach((node) => node.remove());
        window.clearTimeout(cleanupTimer);
    }

    function launchSweep(btn) {
        if (prefersReducedMotion()) return;
        clearOverlay();

        const rect = btn.getBoundingClientRect();
        const vw = Math.max(window.innerWidth || 1, 1);
        const vh = Math.max(window.innerHeight || 1, 1);
        const ox = `${(((rect.left + rect.width / 2) / vw) * 100).toFixed(1)}%`;
        const oy = `${(((rect.top + rect.height / 2) / vh) * 100).toFixed(1)}%`;

        const overlay = document.createElement("div");
        overlay.className = "lg-sweep-page-overlay";
        overlay.setAttribute("aria-hidden", "true");
        overlay.style.setProperty("--sw-c0", SWEEP_COLORS[0]);
        overlay.style.setProperty("--sw-c1", SWEEP_COLORS[1]);
        overlay.style.setProperty("--sw-c2", SWEEP_COLORS[2]);
        overlay.style.setProperty("--sw-c3", SWEEP_COLORS[3]);
        overlay.style.setProperty("--sw-ox", ox);
        overlay.style.setProperty("--sw-oy", oy);

        const wake = document.createElement("div");
        wake.className = "lg-sweep-wake";
        overlay.appendChild(wake);

        document.documentElement.classList.add("lg-sweep-leaning");
        document.body.appendChild(overlay);

        requestAnimationFrame(() => {
            overlay.classList.add("is-gathering");
            requestAnimationFrame(() => {
                overlay.classList.add("is-striking");
            });

            window.setTimeout(() => {
                document.documentElement.classList.remove("lg-sweep-leaning");
                document.documentElement.classList.add("lg-sweep-snapping");
            }, 190);

            window.setTimeout(() => {
                overlay.classList.add("is-releasing");
                document.documentElement.classList.remove("lg-sweep-snapping");
            }, 560);

            cleanupTimer = window.setTimeout(() => {
                overlay.remove();
            }, 1150);
        });
    }

    function syncAllButtons() {
        if (syncing) return;
        syncing = true;
        try {
            const candidates = document.querySelectorAll(
                "#lessons-container article button, .lesson-card button, [data-complete-lesson], [data-lesson-complete]"
            );
            candidates.forEach((btn) => {
                if (!isCompleteButton(btn)) return;
                const card = btn.closest(".lesson-card, article");
                const done = isCompletedState(btn, card);
                if (!btn.classList.contains("lg-sweep-complete-btn")) {
                    btn.classList.add("lg-sweep-complete-btn");
                }
                ensureLabelStructure(btn, done);
            });
        } finally {
            syncing = false;
        }
    }

    function scheduleSync() {
        if (syncing || scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => {
            scheduled = false;
            syncAllButtons();
        });
    }

    document.addEventListener(
        "click",
        (event) => {
            const target = event.target instanceof Element ? event.target.closest("button") : null;
            if (!target || !isCompleteButton(target)) return;

            const card = target.closest(".lesson-card, article");
            const wasDone = isCompletedState(target, card);
            const nextDone = !wasDone;

            target.classList.add("lg-sweep-complete-btn");
            target.classList.remove("is-sweeping");
            void target.offsetWidth;
            target.classList.add("is-sweeping");
            ensureLabelStructure(target, nextDone);

            if (nextDone) {
                launchSweep(target);
            }

            window.setTimeout(() => {
                target.classList.remove("is-sweeping");
                scheduleSync();
            }, 720);
        },
        true
    );

    const container = document.getElementById("lessons-container") || document.body;
    const observer = new MutationObserver(() => scheduleSync());
    observer.observe(container, { childList: true, subtree: true });

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", syncAllButtons, { once: true });
    } else {
        syncAllButtons();
    }
})();
