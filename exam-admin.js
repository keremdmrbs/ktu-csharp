import { doc, onSnapshot, runTransaction } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const field = id => document.getElementById("invite-" + id);
const localTime = ms => ms ? new Date(ms + 10800000).toISOString().slice(0, 16) : "";
const timestamp = id => Date.parse(field(id).value + ":00+03:00");

export function invitePanel(input, button) {
    return `<p class="text-xs text-slate-300">Yalnızca sınav görevleri ve testler açılır. Bağlantıyı alan herkes kullanabilir. Saatler Türkiye saatidir.</p>
    <p id="invite-status" class="text-sm text-sky-300" role="status"></p>
    <fieldset id="invite-controls" disabled class="space-y-3">
      <div class="grid sm:grid-cols-2 gap-3">
        <label class="text-xs">Başlangıç<input id="invite-start" type="datetime-local" class="${input}"></label>
        <label class="text-xs">Bitiş<input id="invite-end" type="datetime-local" class="${input}"></label>
      </div>
      <input class="${input}" readonly id="invite-url" aria-label="Sınav bağlantısı" placeholder="Henüz bağlantı oluşturulmadı">
      <div class="flex flex-wrap gap-2">
        <button id="invite-new" class="${button}bg-white/10">Bağlantı oluştur</button>
        <button id="invite-copy" class="${button}bg-white/10">Kopyala</button>
        <button id="invite-enable" class="${button}bg-sky-400 text-slate-950">Kaydet ve etkinleştir</button>
        <button id="invite-disable" class="${button}bg-white/10">Kapat</button>
        <button id="invite-revoke" class="${button}bg-rose-500/20 text-rose-200">Bağlantıyı iptal et</button>
      </div>
    </fieldset>`;
}

export function setupInvites(db, toast) {
    const ref = doc(db, "course_content", "exam_invite_" + location.host.toLowerCase());
    let unsubscribe, timer, config;
    function render() {
        const status = !config.enabled ? "Kapalı" : Date.now() < config.start ? "Planlandı" :
            Date.now() >= config.end ? "Süresi doldu" : "Açık";
        field("status").textContent = status + " · " + (config.visits || 0) + " tekil tarayıcı · " + location.host;
    }
    field("copy").onclick = async () => {
        if (!config?.token) return toast("Önce bağlantı oluştur.", true);
        try {
            await navigator.clipboard.writeText(field("url").value);
            toast("Bağlantı kopyalandı.", true);
        } catch {
            field("url").select();
            toast("Seçili bağlantıyı elle kopyala.", true);
        }
    };
    for (const action of ["new", "enable", "disable", "revoke"]) {
        field(action).onclick = async () => {
            if (!config) return;
            const revision = config.revision || 0;
            let changes;
            if (action === "new" || action === "revoke") {
                if (config.token && !confirm("Eski bağlantı iptal edilsin mi? Sayaç sıfırlanır ve erişim kapanır.")) return;
                const token = action === "new" ? Array.from(crypto.getRandomValues(new Uint8Array(24)),
                    n => n.toString(16).padStart(2, "0")).join("") : "";
                changes = { token, visits: 0, enabled: false };
            } else if (action === "enable") {
                const start = timestamp("start"), end = timestamp("end");
                if (!config.token) return toast("Önce bağlantı oluştur.", true);
                if (!(end > start && end > Date.now())) return toast("Başlangıç ve gelecekte bir bitiş seç.", true);
                changes = { start, end, enabled: true };
            } else changes = { enabled: false };
            field("controls").disabled = true;
            try {
                await runTransaction(db, async tx => {
                    const latest = (await tx.get(ref)).data();
                    if ((latest?.revision || 0) !== revision) throw new Error("Ayarlar değişti. Tekrar dene.");
                    tx.set(ref, { ...changes, revision: revision + 1 }, { merge: true });
                });
                toast("Sınav erişimi güncellendi.", true);
            } catch (e) { toast(e.message, true); }
            finally { field("controls").disabled = !config; }
        };
    }
    return user => {
        unsubscribe?.();
        clearInterval(timer);
        config = null;
        field("controls").disabled = true;
        for (const id of ["url", "start", "end"]) field(id).value = "";
        field("status").textContent = "";
        if (!user) return;
        unsubscribe = onSnapshot(ref, snap => {
            const next = snap.data() || {};
            if (!config || next.start !== config.start || next.end !== config.end) {
                field("start").value = localTime(next.start);
                field("end").value = localTime(next.end);
            }
            config = next;
            field("controls").disabled = false;
            field("url").value = config.token ? location.origin + "/#sinav/" + config.token : "";
            field("new").textContent = config.token ? "Bağlantıyı yenile" : "Bağlantı oluştur";
            render();
            clearInterval(timer);
            timer = setInterval(render, 10000);
        }, () => {
            clearInterval(timer);
            field("controls").disabled = true;
            field("status").textContent = "Sınav ayarları okunamadı. Yönetici yetkisini kontrol et.";
        });
    };
}
