// Üst menü merceği + Test açılır listesi (yalnızca LiquidGlass teması)
const nav = document.getElementById("nav-links");
const menu = document.getElementById("nav-dd-menu");
const lens = document.createElement("span");
lens.className = "gl-lens";
nav?.prepend(lens);
const tabs = ":scope > a, :scope > .nav-dd > button";
let current = null, down = false, x = 0;

function move(el) {
    if (!el) { lens.style.opacity = 0; return; }
    const n = nav.getBoundingClientRect(), r = el.getBoundingClientRect();
    const left = r.left - n.left - nav.clientLeft;
    const dist = Math.abs(left - x);
    lens.style.opacity = 1;
    lens.style.width = `${r.width}px`;
    lens.style.translate = `${left}px 0`;
    if (dist > 4) lens.animate(
        [{ scale: "1 1" }, { scale: `${1 + Math.min(dist / 400, 0.45)} .82`, offset: 0.4 }, { scale: "1 1" }],
        { duration: 420, easing: "ease-out" });
    x = left;
}
const tabAt = (e) => [...nav.querySelectorAll(tabs)].find((t) => {
    const r = t.getBoundingClientRect();
    return e.clientX >= r.left && e.clientX <= r.right;
});

if (nav) {
    nav.addEventListener("pointerdown", (e) => { down = true; lens.classList.add("lifted"); move(tabAt(e)); });
    nav.addEventListener("pointermove", (e) => { const t = tabAt(e); if (t) move(t); });
    nav.addEventListener("pointerleave", () => move(current));
    window.addEventListener("pointerup", () => { down = false; lens.classList.remove("lifted"); });
    nav.addEventListener("click", (e) => { const t = e.target.closest("a, .nav-dd > button"); if (t) { current = t; move(t); } });
    window.addEventListener("resize", () => move(current));
}

// Seçili öğeye tik koy
menu?.addEventListener("click", (e) => {
    const item = e.target.closest(".nav-dd-item");
    if (!item) return;
    menu.querySelectorAll(".nav-dd-item").forEach((i) => i.setAttribute("aria-current", i === item));
});
