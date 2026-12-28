// GlassButton'ın kendi GlassLayer altyapısı (Liquid Glass UI, MIT).
// Var olan DOM düğmelerine sadece optik katman eklenir; event listener, ölçü,
// klavye davranışı, erişim kontrolü ve dinamik sınıflar yerinde kalır.
import { createPortal, flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { liquidTint, liquidBlur, normalizeLiquidBlur, normalizeLiquidTransparency } from '../liquid-appearance.js'
import { GlassLayer } from './.lg-src/src/components/liquid-glass/glass-layer'

const SELECTOR = [
    '#key-card button', '#link-license-google-btn',
    '#tour-tip button', '#welcome-modal button', '#onboarding-modal button', '#notes-fab', '#final-prep-fab', '#week-tabs button', '#lesson-week-tabs button',
    '#banner-activate-btn', '#drawer-activate-btn', '#prep-guest-unlock', '.guest-activate-btn', '#home-open-exams-btn', '#back-to-home-btn', '#prep-back-home', '#guide-info-icon', '#practice-tabs button',
    '#practice-check-btn', '#practice-solution-btn',
    '#save-name-btn', '#reset-progress-btn', '#confirm-reset-yes', '#confirm-reset-no',
    '#settings-drawer [data-lg18-open]', '#github-repo-link',
    '#ktu-color-dialog[open] .ktu-color-footer button', '#ktu-color-dialog[open] .ktu-color-close', '#ktu-color-dialog[open] .ktu-color-eyedrop:not([hidden])',
    '.exam-type-filter-btn', '.exam-filter-btn',
    '[data-prep-mode]', '#prep-task-check-btn', '#prep-task-solution-btn',
    '[data-prep-filter]:not([data-prep-filter="all"])',
].join(', ')

// A button in a modal must bend only that panel, never the underlying page.
const PANEL_BACKDROP = '[data-ktu-glass-backdrop]'
const FLOATING_OVERLAYS = '#key-modal, #welcome-modal, #onboarding-modal, #tour-overlay, #settings-drawer, #settings-backdrop, #lg17-layer, #ktu-search-overlay, #ktu-color-dialog, #prefs-popover, #notif-popover, #notes-panel, #screen-announcement-layer'
const ALWAYS_EXCEPT = '#final-prep-fab, #notes-fab'

const motion = matchMedia('(prefers-reduced-motion: reduce)')
// This bundle loads before script.js can apply the saved mobile preferences.
const physicalMobile = navigator.userAgentData?.mobile ||
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(navigator.userAgent) ||
    (matchMedia('(pointer: coarse)').matches && navigator.maxTouchPoints > 1 &&
        Math.min(screen.width || 9999, screen.height || 9999, innerWidth || 9999) <= 840)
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
        mobile: html.classList.contains('mobile-ui-mode') || physicalMobile
    }
}

function pickerAccent() {
    const value = document.getElementById('ktu-color-dialog')?.style.getPropertyValue('--picker-color').trim()
    return /^#[0-9a-f]{6}$/i.test(value || '') ? value.toLowerCase() : '#3291ff'
}
function paleTint(hex) {
    return '#' + [1,3,5].map(i => Math.round(255*.52 + parseInt(hex.slice(i,i+2),16)*.48).toString(16).padStart(2,'0')).join('')
}
function modeOf(host) {
    if (host.classList.contains('ktu-color-apply')) return 'picker-primary'
    if (host.closest('#ktu-color-dialog')) return 'picker-clear'
    if (host.id === 'drawer-activate-btn' || host.id === 'prep-guest-unlock' || host.classList.contains('guest-activate-btn')) return 'license-neutral'
    if (host.id === 'banner-activate-btn') return host.classList.contains('bg-sky-400') ? 'license-blue' : 'license-amber'
    if (host.classList.contains('google-led-button')) return 'google'
    if (host.id === 'key-submit-btn') return 'key-primary'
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
    const pickerColor = document.getElementById('ktu-color-dialog')?.open ? pickerAccent() : ''
    const signature = hosts.map(host => {
        if (!keys.has(host)) keys.set(host, ++nextKey)
        const mode = modeOf(host)
        if (host.dataset.ktuGlass !== mode) host.dataset.ktuGlass = mode
        if (!host.hasAttribute('data-glass-host')) host.setAttribute('data-glass-host', '')
        return keys.get(host) + ':' + mode + ':' + host.disabled
    }).join('|') + ':' + dark + ':' + motion.matches + ':' + previousAppearance + ':' + pickerColor
    if (signature === previousSignature) return
    previousSignature = signature
    // Keep the host markers and CSS glass style; do not mount GPU layers without WebGL2.
    // Use the CSS glass appearance in Mobile UI; a page-sized GPU snapshot
    // and refraction per control are disproportionately expensive on phones.
    // Unmount the previous portals as well when changing modes.
    if (mobile || window.ktuWebGL2?.available === false) {
        flushSync(() => root.render(null))
        return
    }
    const neutral = dark ? '#10131c' : '#f9fafc'
    const strong = dark ? '#f2f3f5' : '#141820'
    // Düğmenin var olan zemin/yazı kontrastına uygun cam rengi.
    const license = mode => mode.startsWith('license-')
    const optics = mode => mode === 'picker-primary' || mode === 'picker-clear' ? {
        tintColor: mode === 'picker-primary' ? paleTint(pickerColor || '#3291ff') : (dark ? '#252933' : '#eef0f5'),
        refraction: .68, reflection: .65, rim: .75, mirror: .4,
        borderColor: dark ? '#fff' : '#242936', borderAlpha: .16, shadow: .36,
    } : license(mode) ? {
        tintColor: mode === 'license-neutral' ? (dark ? '#dce1e8' : '#141820') : mode === 'license-blue' ? '#70c7ec' : '#e8bb49',
        refraction: .34, reflection: .32, rim: .42, mirror: .24,
        borderColor: '#fff', borderAlpha: .12, shadow: .24,
    } : ({
        tintColor: mode === 'google' ? (dark ? '#080a10' : '#e6e9ef') : mode === 'key-primary' ? (dark ? '#cbd0d8' : '#141820') : mode === 'github' ? '#080b14' : mode === 'news' ? accentTint(accent) : mode === 'primary' ? strong : mode === 'danger' ? '#db335e' : neutral,
        refraction: mode === 'google' ? .40 : mode === 'github' ? .45 : 1,
        reflection: mode === 'google' ? .32 : mode === 'key-primary' ? .72 : mode === 'github' ? .75 : 1.15,
        rim: mode === 'google' ? .42 : mode === 'key-primary' ? .75 : mode === 'github' ? .7 : 1.1, mirror: mode === 'google' ? .22 : mode === 'key-primary' ? .5 : mode === 'github' ? .4 : .9,
        borderColor: mode === 'news' ? accent : mode === 'warning' ? '#e85c77' : mode === 'selected' ? (dark ? '#e1e9ff' : '#65718b') : (dark ? '#fff' : '#242936'),
        borderAlpha: mode === 'google' ? .07 : mode === 'key-primary' ? .12 : mode === 'news' ? .52 : mode === 'selected' ? .43 : mode === 'warning' ? .38 : mode === 'github' ? .09 : .14,
        shadow: mode === 'google' ? .22 : mode === 'github' ? .28 : .55,
    })
    flushSync(() => root.render(hosts.map(host => {
        const mode = modeOf(host)
        const baseTint = mode === 'picker-primary' ? .94 : mode === 'picker-clear' ? .82 : license(mode) ? .93 : mode === 'google' ? (dark ? .76 : .9) : mode === 'key-primary' ? .94 : mode === 'github' ? .78 : mode === 'news' ? (dark ? .82 : .92) : mode === 'primary' || mode === 'danger' ? .92 : mode === 'selected' ? (dark ? .54 : .76) : (dark ? .28 : .6)
        const minTint = mode === 'picker-primary' ? .86 : mode === 'picker-clear' ? .70 : license(mode) ? .86 : mode === 'google' ? (dark ? .62 : .78) : mode === 'key-primary' ? .86 : ['primary', 'danger'].includes(mode) ? .78 : ['github', 'news'].includes(mode) ? .62 : mode === 'selected' || !dark ? .30 : .12
        const scoped = !!host.closest(PANEL_BACKDROP)
        return createPortal(
            <GlassLayer
                material="clear" surface="liquid"
                tint={liquidTint(baseTint, transparency, minTint)}
                blur={liquidBlur(2, blur, mobile)} optics={optics(mode)}
                backdrop={scoped ? PANEL_BACKDROP : undefined}
                except={scoped ? ALWAYS_EXCEPT : ALWAYS_EXCEPT + ', ' + FLOATING_OVERLAYS}
                swell={mode !== 'google' && !motion.matches && !host.disabled && !['guide-info-icon', 'github-repo-link'].includes(host.id)}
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
            return change.target.id === 'ktu-color-dialog' || change.target.matches?.(SELECTOR)
        }
        return [...change.addedNodes, ...change.removedNodes].some(node =>
            node.nodeType === 1 && (node.matches(SELECTOR) || node.querySelector(SELECTOR)))
    })) schedule()
})
observer.observe(document.body, { childList: true, subtree: true, attributes: true,
    attributeFilter: ['class', 'disabled', 'aria-pressed', 'data-pack', 'open', 'hidden'] })
observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-pack', 'style'] })
document.addEventListener('ktu:picker-color', schedule)
motion.addEventListener('change', schedule)
schedule()
