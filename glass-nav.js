// Test açılır listesi: seçili öğeyi işaretler
const menu = document.getElementById("nav-dd-menu");

// Seçili öğeye tik koy
menu?.addEventListener("click", (e) => {
    const item = e.target.closest(".nav-dd-item");
    if (!item) return;
    menu.querySelectorAll(".nav-dd-item").forEach((i) => i.setAttribute("aria-current", i === item));
});
