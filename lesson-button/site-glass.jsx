// GlassButton'ın kendi GlassLayer altyapısı (Liquid Glass UI, MIT).
// Var olan DOM düğmelerine sadece optik katman eklenir; event listener, ölçü,
// klavye davranışı, erişim kontrolü ve dinamik sınıflar yerinde kalır.
import { createPortal, flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { liquidTint, liquidBlur, normalizeLiquidBlur, normalizeLiquidTransparency } from '../liquid-appearance.js'
import { GlassLayer } from './.lg-src/src/components/liquid-glass/glass-layer'

const SELECTOR = [
    '#key-card button', '#link-license-google-btn',
    '#tour-tip', '#tour-tip button', '#onboarding-modal .onboarding-card',
    '#onboarding-modal .onboarding-version-card', '#onboarding-modal .ready-mark', '#onboarding-modal button', '#notes-fab', '#final-prep-fab', '#week-tabs button', '#lesson-week-tabs button',
    '#home-open-exams-btn', '#back-to-home-btn', '#prep-back-home', '#guide-info-icon', '#practice-tabs button',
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
let previousAppearance = ''
let frame = 0

function activeAccent() {
    const html = document.documentElement
    const inline = html.style.getPropertyValue('--accent').trim()
    const color = inline || getComputedStyle(html).getPropertyValue('--accent').trim()
    return /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : '#3291ff'
}

function accentTint(hex) {
    const base = '0c1425', accent = hex.slice(1)
    const channel = i => Math.round(parseInt(base.slice(i, i + 2), 16) * .62 +
        parseInt(accent.slice(i, i + 2), 16) * .38).toString(16).padStart(2, '0')
    return '#' + [0, 2, 4].map(channel).join('')
}

function appearance() {
    const html = document.documentElement
    return {
        accent: activeAccent(),
        blur: normalizeLiquidBlur(html.style.getPropertyValue('--lg-appearance-blur')),
        transparency: normalizeLiquidTransparency(html.style.getPropertyValue('--lg-appearance-transparency')),
        mobile: html.classList.contains('mobile-ui-mode')
    }
}

function modeOf(host) {
    if (host.matches('#tour-tip, .onboarding-card')) return 'card'
    if (host.matches('.onboarding-version-card')) return 'card-inner'
    if (host.matches('.ready-mark')) return 'ready'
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
    const { accent, blur, transparency, mobile } = appearance()
    previousAppearance = JSON.stringify({ accent, blur, transparency, mobile })
    const signature = hosts.map(host => {
        if (!keys.has(host)) keys.set(host, ++nextKey)
        const mode = modeOf(host)
        if (host.dataset.ktuGlass !== mode) host.dataset.ktuGlass = mode
        if (!host.hasAttribute('data-glass-host')) host.setAttribute('data-glass-host', '')
        return keys.get(host) + ':' + mode + ':' + host.disabled
    }).join('|') + ':' + dark + ':' + motion.matches + ':' + previousAppearance
    if (signature === previousSignature) return
    previousSignature = signature
    // Keep the host markers and CSS glass style; do not mount GPU layers without WebGL2.
    if (window.ktuWebGL2?.available === false) return
    const neutral = dark ? '#10131c' : '#f9fafc'
    const strong = dark ? '#f2f3f5' : '#141820'
    // Düğmenin var olan zemin/yazı kontrastına uygun cam rengi.
    const optics = mode => ({
        tintColor: mode === 'card' ? (dark ? '#0e121b' : '#f8f9fc') : mode === 'card-inner' ? neutral : mode === 'ready' ? (dark ? accentTint(accent) : '#f5f8ff') : mode === 'github' ? '#080b14' : mode === 'news' ? accentTint(accent) : mode === 'primary' ? strong : mode === 'danger' ? '#db335e' : neutral,
        refraction: ['card', 'card-inner'].includes(mode) ? .55 : mode === 'github' ? .45 : 1,
        reflection: ['card', 'card-inner'].includes(mode) ? .65 : mode === 'github' ? .75 : 1.15,
        rim: mode === 'github' ? .7 : 1.1, mirror: mode === 'github' ? .4 : .9,
        borderColor: ['news', 'ready'].includes(mode) ? accent : mode === 'warning' ? '#e85c77' : mode === 'selected' ? (dark ? '#e1e9ff' : '#65718b') : (dark ? '#fff' : '#242936'),
        borderAlpha: mode === 'ready' ? .55 : mode === 'card' ? .32 : mode === 'news' ? .52 : mode === 'selected' ? .43 : mode === 'warning' ? .38 : mode === 'github' ? .09 : .14,
        shadow: mode === 'card' ? .85 : mode === 'github' ? .28 : .55,
    })
    flushSync(() => root.render(hosts.map(host => {
        const mode = modeOf(host)
        const baseTint = mode === 'card' ? (dark ? .88 : .94) : mode === 'card-inner' ? .72 : mode === 'ready' ? .76 : mode === 'github' ? .78 : mode === 'news' ? (dark ? .82 : .92) : mode === 'primary' || mode === 'danger' ? .92 : mode === 'selected' ? (dark ? .54 : .76) : (dark ? .28 : .6)
        const minTint = mode === 'card' ? .76 : mode === 'card-inner' ? .55 : mode === 'ready' ? .5 : ['primary', 'danger'].includes(mode) ? .78 : ['github', 'news'].includes(mode) ? .62 : mode === 'selected' || !dark ? .30 : .12
        return createPortal(
            <GlassLayer
                material="clear" surface="liquid"
                tint={liquidTint(baseTint, transparency, minTint)}
                blur={liquidBlur(mode === 'card' ? 8 : mode === 'card-inner' ? 4 : 2, blur, mobile)} optics={optics(mode)}
                except="#final-prep-fab, #notes-fab"
                swell={!['card', 'card-inner', 'ready'].includes(mode) && !motion.matches && !host.disabled && !['guide-info-icon', 'github-repo-link'].includes(host.id)}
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
        if (change.type === 'attributes') {
            if (change.target === document.documentElement) return change.attributeName !== 'style' || JSON.stringify(appearance()) !== previousAppearance
            return change.target.matches?.(SELECTOR)
        }
        return [...change.addedNodes, ...change.removedNodes].some(node =>
            node.nodeType === 1 && (node.matches(SELECTOR) || node.querySelector(SELECTOR)))
    })) schedule()
})
observer.observe(document.body, { childList: true, subtree: true, attributes: true,
    attributeFilter: ['class', 'disabled', 'aria-pressed', 'data-pack'] })
observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-pack', 'style'] })
motion.addEventListener('change', schedule)
schedule()
