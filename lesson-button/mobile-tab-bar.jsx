// Mobile navigation uses the actual pinned Liquid Glass UI TabBar (MIT).
// The original native links continue to own the app's navigation.  The TabBar
// is a controlled view of their state, so header links and back buttons stay in sync.
import { createRoot } from 'react-dom/client'
import { createElement, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { GlassTabBar } from './.lg-src/src/components/liquid-glass/glass-tab-bar'
import { liquidBlur, liquidTint, normalizeLiquidBlur, normalizeLiquidTransparency } from '../liquid-appearance.js'

const dock = document.getElementById('mobile-ui-dock')
if (dock) {
    const buttons = [...dock.querySelectorAll('button[data-mdock]')]
    const selected = () => buttons.find(button => button.classList.contains('is-active'))?.dataset.mdock || 'lessons'
    const icons = buttons.map(button => {
        const svg = button.querySelector('svg')
        return createElement('svg', {
            viewBox: svg.getAttribute('viewBox'),
            fill: svg.getAttribute('fill'),
            stroke: svg.getAttribute('stroke'),
            strokeWidth: svg.getAttribute('stroke-width'),
            'aria-hidden': true,
            dangerouslySetInnerHTML: { __html: svg.innerHTML },
        })
    })
    const items = buttons.map((button, i) => ({
        value: button.dataset.mdock,
        label: button.textContent.trim(),
        icon: icons[i],
    }))
    const host = document.createElement('div')
    host.className = 'ktu-mobile-tabbar-host'
    dock.append(host)
    const root = createRoot(host)
    const html = document.documentElement
    const panelIds = ['lessons-section', 'practice-section', 'study-page-view', 'prep-page-view', 'exam-page-view']
    let mounted = false

    function navigate(value) {
        buttons.find(button => button.dataset.mdock === value)?.click()
    }

    const appearance = () => {
        if (html.dataset.pack !== 'liquid') return 'default'
        const blur = normalizeLiquidBlur(html.style.getPropertyValue('--lg-appearance-blur'))
        const transparency = normalizeLiquidTransparency(html.style.getPropertyValue('--lg-appearance-transparency'))
        return blur === 2 && transparency === 50 ? 'default' : blur + ':' + transparency
    }

    function MobileTabBar() {
        const [value, setValue] = useState(selected)
        const [look, setLook] = useState(appearance)
        useEffect(() => {
            const observer = new MutationObserver(() => setValue(selected()))
            for (const button of buttons) observer.observe(button, { attributes: true, attributeFilter: ['class'] })
            const settings = new MutationObserver(() => setLook(appearance()))
            settings.observe(html, { attributes: true, attributeFilter: ['style', 'data-pack'] })
            return () => { observer.disconnect(); settings.disconnect() }
        }, [])
        // The navigation targets are existing application sections, not SDK panels.
        useEffect(() => {
            host.querySelectorAll('[role="tab"]').forEach((button, i) => {
                button.setAttribute('aria-controls', panelIds[i])
                button.setAttribute('aria-current', button.getAttribute('aria-selected') === 'true' ? 'page' : 'false')
            })
        }, [value])
        const [blur, transparency] = look === 'default' ? [2, 50] : look.split(':').map(Number)
        // The stock hybrid is retained at defaults. Custom settings use the
        // reference's clear/liquid surface, whose tint and blur are adjustable;
        // the original frosted lens and motion stay unchanged.
        const custom = look !== 'default'
        const tune = custom ? { surface: 'liquid', lens: 'frosted',
            blur: liquidBlur(10, blur, true), tint: liquidTint(.6, transparency) } : {}
        const style = custom ? { '--ktu-tabbar-cover': liquidTint(.7, transparency),
            '--ktu-tabbar-blur': liquidBlur(12, blur, true) + 'px' } : undefined
        return <GlassTabBar {...tune} style={style} aria-label="Mobil Alt Gezinme" items={items} value={value}
            onValueChange={navigate} className="ktu-mobile-tabbar" />
    }

    function sync() {
        const enabled = html.classList.contains('mobile-ui-mode') && !html.classList.contains('mobile-device') && !html.classList.contains('simple-mode') && window.ktuWebGL2?.available !== false
        if (enabled !== mounted) {
            mounted = enabled
            // No hidden GPU view remains when the mobile UI or Simple Mode is off.
            flushSync(() => root.render(enabled ? <MobileTabBar /> : null))
            dock.classList.toggle('ktu-tabbar-active', enabled)
        }
        buttons.forEach(button => {
            const active = button.classList.contains('is-active')
            button.setAttribute('aria-current', active ? 'page' : 'false')
        })
    }
    new MutationObserver(sync).observe(html, { attributes: true, attributeFilter: ['class'] })
    const observer = new MutationObserver(sync)
    for (const button of buttons) observer.observe(button, { attributes: true, attributeFilter: ['class'] })
    sync()
}
