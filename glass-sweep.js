// Liquid Glass Sweep — ders tamamlama butonu için bağımsız dalga + tik/durum geçişi.
(function () {
    const SWEEP_COLORS = ["#0d4d1e", "#3fae2a", "#86d44a", "#e4f5dc"];
    const STATE_ATTR = "data-sweep-state";
    const IDLE_LABEL = "Konuyu Tamamla";
    const DONE_LABEL = "Tamamlandı";

    const CHECK_SVG = `<svg class="lg-sweep-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>`;

    let syncing = false;
    let scheduled = false;

    function prefersReducedMotion() {
        return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    function isCompleteButton(el) {
        if (!(el instanceof HTMLElement)) return false;
        if (el.matches("[data-complete-lesson], [data-lesson-complete], .lesson-complete-btn, .complete-lesson-btn")) return true;
        const txt = (el.textContent || "").trim().toLowerCase();
        const aria = (el.getAttribute("aria-label") || "").trim().toLowerCase();
        const inLesson = Boolean(el.closest(".lesson-card, #lessons-container > article"));
        if (!inLesson) return false;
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
        let labelEl = btn.querySelector(".lg-sweep-label");
        const nextText = completed ? DONE_LABEL : IDLE_LABEL;
        const nextState = completed ? "done" : "idle";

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

    function launchSweepWave(button, fromSide = "right") {
        if (prefersReducedMotion()) return;
        const rect = button.getBoundingClientRect();
        if (!rect.width && !rect.height) return;

        const layer = document.createElement("div");
        layer.className = "lg-sweep-wave-layer";
        layer.setAttribute("aria-hidden", "true");
        layer.style.setProperty("--sweep-c0", SWEEP_COLORS[0]);
        layer.style.setProperty("--sweep-c1", SWEEP_COLORS[1]);
        layer.style.setProperty("--sweep-c2", SWEEP_COLORS[2]);
        layer.style.setProperty("--sweep-c3", SWEEP_COLORS[3]);
        layer.style.setProperty("--sweep-origin-x", `${Math.round(rect.left + rect.width / 2)}px`);
        layer.style.setProperty("--sweep-origin-y", `${Math.round(rect.top + rect.height / 2)}px`);
        layer.dataset.from = fromSide;

        document.body.appendChild(layer);
        requestAnimationFrame(() => layer.classList.add("is-active"));

        window.setTimeout(() => {
            layer.classList.add("is-leaving");
            window.setTimeout(() => layer.remove(), 420);
        }, 520);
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

    document.addEventListener("click", (event) => {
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
            launchSweepWave(target, "right");
        }

        window.setTimeout(() => {
            target.classList.remove("is-sweeping");
            scheduleSync();
        }, 760);
    }, true);

    const container = document.getElementById("lessons-container") || document.body;
    const observer = new MutationObserver(() => scheduleSync());
    observer.observe(container, { childList: true, subtree: true });

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", syncAllButtons, { once: true });
    } else {
        syncAllButtons();
    }
})();
