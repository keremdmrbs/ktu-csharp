// GlassButton'ın kendi GlassLayer altyapısı (Liquid Glass UI, MIT).
// Var olan DOM düğmelerine sadece optik katman eklenir; event listener, ölçü,
// klavye davranışı, erişim kontrolü ve dinamik sınıflar yerinde kalır.
import { createPortal, flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { GlassLayer } from './.lg-src/src/components/liquid-glass/glass-layer'

const SELECTOR = [
    '#notes-fab', '#final-prep-fab', '#week-tabs button', '#lesson-week-tabs button',
    '#home-open-exams-btn', '#guide-info-icon', '#practice-tabs button',
    '#practice-check-btn', '#practice-solution-btn',
    '#save-name-btn', '#reset-progress-btn', '#confirm-reset-yes', '#confirm-reset-no',
    '#settings-drawer [data-lg18-open]', '#github-repo-link',
    '.exam-type-filter-btn', '.exam-filter-btn',
    '[data-prep-mode]', '#prep-task-check-btn', '#prep-task-solution-btn',
    '[data-prep-filter]:not([data-prep-filter="all"])',
].join(', ')

const motion = matchMedia('(prefers-reduced-motion: reduce)')
const root = createRoot(document.createElement('div'))
const keys = new WeakMap()
let nextKey = 0
let current = []
let previousSignature = ''
let frame = 0

function modeOf(host) {
    if (host.id === 'github-repo-link') return 'github'
    if (host.matches('[data-lg18-open]')) return 'news'
    if (host.id === 'confirm-reset-yes') return 'danger'
    if (host.classList.contains('accent-btn')) return 'primary'
    if (host.classList.contains('accent-soft') || host.getAttribute('aria-pressed') === 'true') return 'selected'
    if (host.id === 'reset-progress-btn') return 'warning'
    return 'clear'
}

function sync() {
    frame = 0
    const html = document.documentElement
    const enabled = html.dataset.pack === 'liquid' && !html.classList.contains('simple-mode')
    const hosts = enabled ? [...document.querySelectorAll(SELECTOR)] : []
    const next = new Set(hosts)
    for (const old of current) {
        if (!next.has(old)) {
            old.removeAttribute('data-glass-host')
            old.removeAttribute('data-ktu-glass')
        }
    }
    current = hosts
    const dark = !html.classList.contains('light')
    const signature = hosts.map(host => {
        if (!keys.has(host)) keys.set(host, ++nextKey)
        const mode = modeOf(host)
        if (host.dataset.ktuGlass !== mode) host.dataset.ktuGlass = mode
        if (!host.hasAttribute('data-glass-host')) host.setAttribute('data-glass-host', '')
        return keys.get(host) + ':' + mode + ':' + host.disabled
    }).join('|') + ':' + dark + ':' + motion.matches
    if (signature === previousSignature) return
    previousSignature = signature
    const neutral = dark ? '#10131c' : '#f9fafc'
    const strong = dark ? '#f2f3f5' : '#141820'
    // Düğmenin var olan zemin/yazı kontrastına uygun cam rengi.
    const optics = mode => ({
        tintColor: mode === 'github' ? '#080b14' : mode === 'news' ? '#15253d' : mode === 'primary' ? strong : mode === 'danger' ? '#db335e' : neutral,
        refraction: mode === 'github' ? .45 : 1,
        reflection: mode === 'github' ? .75 : 1.15,
        rim: mode === 'github' ? .7 : 1.1, mirror: mode === 'github' ? .4 : .9,
        borderColor: mode === 'warning' ? '#e85c77' : mode === 'selected' ? (dark ? '#e1e9ff' : '#65718b') : (dark ? '#fff' : '#242936'),
        borderAlpha: mode === 'selected' ? .43 : mode === 'warning' ? .38 : mode === 'github' ? .09 : .14,
        shadow: mode === 'github' ? .28 : .55,
    })
    flushSync(() => root.render(hosts.map(host => {
        const mode = modeOf(host)
        return createPortal(
            <GlassLayer
                material="clear" surface="liquid"
                tint={mode === 'github' ? .78 : mode === 'news' ? .76 : mode === 'primary' || mode === 'danger' ? .92 : mode === 'selected' ? (dark ? .54 : .76) : (dark ? .28 : .6)}
                blur={2} optics={optics(mode)}
                except="#final-prep-fab, #notes-fab"
                swell={!motion.matches && !host.disabled && !['guide-info-icon', 'final-prep-fab', 'github-repo-link'].includes(host.id)}
                pull={false}
            />,
            host, String(keys.get(host)),
        )
    })))
}

const schedule = () => { if (!frame) frame = requestAnimationFrame(sync) }
// Dinamik haftalar, pratik görevleri ve filtreler className/innerHTML ile yeniden çizilir.
const observer = new MutationObserver(changes => {
    if (changes.some(change => {
        if (change.type === 'attributes') return change.target === document.documentElement ||
            change.target.matches?.(SELECTOR)
        return [...change.addedNodes, ...change.removedNodes].some(node =>
            node.nodeType === 1 && (node.matches(SELECTOR) || node.querySelector(SELECTOR)))
    })) schedule()
})
observer.observe(document.body, { childList: true, subtree: true, attributes: true,
    attributeFilter: ['class', 'disabled', 'aria-pressed', 'data-pack'] })
observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-pack'] })
motion.addEventListener('change', schedule)
schedule()
