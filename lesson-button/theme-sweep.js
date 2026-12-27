// Liquid Glass UI'nin tema geçişi: aynı WebGL sweepPage bandı ve sayfa eğilmesi.
// MIT — Bilal Abdullah Gürşen, https://github.com/bilalgursen/liquid-glass
import { sweepFrom, sweepPage } from './.lg-src/src/components/liquid-glass/glass-sweep'

const TURN = {
    look: 'band',
    gather: 620, hold: 1, strike: 1, snap: 440, release: 220, run: 2700,
    tight: 28, curve: .12, alpha: 1.1, brightness: 1.15, dim: 1.15,
    swell: .15, tones: 0, soft: 1.2, dusk: .09,
    // Referanstaki ince ışık bandı; özel renkler kullanırken uzun kuyruk açılmaz.
    wake: 0,
}

function mix(color, other, amount) {
    const a = color.slice(1), b = other.slice(1)
    const channel = i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - amount) +
        parseInt(b.slice(i, i + 2), 16) * amount).toString(16).padStart(2, '0')
    return '#' + [0, 2, 4].map(channel).join('')
}

let pending = false
window.ktuThemeSweep = (control, accent, change) => {
    const html = document.documentElement
    if (window.ktuWebGL2?.available === false) return false
    if (pending || html.hasAttribute('data-sweep')) return true
    if (!control?.isConnected || !control.getBoundingClientRect().width ||
        html.classList.contains('simple-mode') || html.classList.contains('mobile-ui-mode') ||
        document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    const color = /^#[0-9a-f]{6}$/i.test(accent) ? accent : '#3291ff'
    const colors = [mix(color, '#000000', .28), color, mix(color, '#ffffff', .32), mix(color, '#ffffff', .64)]
    let changed = false
    let watchdog = 0
    const commit = () => {
        if (changed) return
        changed = true
        pending = false
        clearTimeout(watchdog)
        const existing = new Set(document.getAnimations())
        change()
        // Tema değişiminde oluşan renk geçişlerini bitir; sayfanın eski/yeni
        // görüntülerini yalnızca sweep karıştırsın (önceden çalışan animasyonlara dokunma).
        if (typeof ResizeObserver !== 'undefined' && typeof CSSTransition !== 'undefined') {
            const swap = new ResizeObserver(() => {
                swap.disconnect()
                for (const animation of document.getAnimations()) {
                    if (animation instanceof CSSTransition && !existing.has(animation)) animation.finish()
                }
            })
            swap.observe(html)
        }
    }
    pending = true
    try {
        const { at, keep, above } = sweepFrom(control, 'center')
        const played = sweepPage({ at, keep, above, from: 'top', colors, tune: TURN, work: Promise.resolve(), change: commit })
        if (!played) {
            pending = false
            return false
        }
        // WebGL bağlamı askıya alınırsa tema tıklaması kaybolmasın.
        watchdog = window.setTimeout(commit, 5000)
        return true
    } catch {
        pending = false
        clearTimeout(watchdog)
        return changed
    }
}
