// A thin adapter around the pinned MIT Liquid Glass Search component.
// Only the application's existing authorized index is passed to React.
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { useState } from 'react'
import { GlassSearch } from './.lg-src/src/components/liquid-glass/glass-search'
import { liquidBlur, liquidTint, normalizeLiquidBlur, normalizeLiquidTransparency } from '../liquid-appearance.js'

const pageIcons = [
    "M3 10 12 3l9 7v11h-6v-7H9v7H3z",
    "M4 6h16v15H4zM4 10h16M8 3v6M16 3v6",
    "M2 9l10-5 10 5-10 5zM6 11v6q6 4 12 0v-6M22 9v6",
    "M8 5 2 12l6 7M16 5l6 7-6 7M14 3l-4 18",
    "M6 3h12v18H6zM9 7h6M9 11h6M9 15l2 2 4-4",
]
const groups = [
    { value: 'pages', label: 'Sayfalar', path: 'M3 10 12 3l9 7v11h-6v-7H9v7H3z' },
    { value: 'lessons', label: 'Dersler', path: 'M5 4h14v16H5a2 2 0 0 1 0-4h14M5 4a2 2 0 0 0-2 2v12M7 8h9M7 11h7' },
    { value: 'exams', label: 'Sınavlar', path: 'M4 6h16v15H4zM4 10h16M8 3v6M16 3v6M8 14h2M14 14h2' },
    { value: 'notes', label: 'Notlar', path: 'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6' },
]
function Icon({ path }) {
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
}
function Search({ items, onSelect, onClose }) {
    const [query, setQuery] = useState('')
    const [layer, setLayer] = useState(null)
    const [shortcut, setShortcut] = useState(null)
    const [generation, setGeneration] = useState(0)
    const html = document.documentElement
    const isLiquid = html.dataset.pack === 'liquid'
    const blur = isLiquid ? normalizeLiquidBlur(html.style.getPropertyValue('--lg-appearance-blur')) : 2
    const transparency = isLiquid ? normalizeLiquidTransparency(html.style.getPropertyValue('--lg-appearance-transparency')) : 50
    const custom = isLiquid && (blur !== 2 || transparency !== 50)
    const light = html.classList.contains('light')
    // A modal's dimmer is part of the backdrop sampled by the glass engine.
    // Explicitly use bright glass in light mode instead of relying on the
    // sampled tone (which could become dark gray under the old dimmer).
    const appearance = light ? {
        surface: 'liquid',
        tint: liquidTint(.88, transparency, .76),
        blur: liquidBlur(3.5, blur, html.classList.contains('mobile-ui-mode')),
        optics: { tintColor: '#f8f9fc', borderColor: '#ffffff', borderAlpha: .55,
            outlineColor: '#667085', outlineAlpha: .15, reflection: .4, rim: .85 }
    } : custom ? { surface:'liquid', blur:liquidBlur(3.5,blur,html.classList.contains('mobile-ui-mode')), tint:liquidTint(.74,transparency,.5) } : {}
    const layers = groups.map(g => ({
        value: g.value, label: g.label, icon: <Icon path={g.path} />,
        items: items.flatMap((item, index) => item.group === g.value ? [{
            value: String(index), label: item.t, description: item.sub,
            icon: item.group === "pages" && pageIcons[index] ? <Icon path={pageIcons[index]} /> : undefined,
            keywords: [item.sub, item.hay].filter(Boolean).map(v => String(v).replace(/<[^>]*>/g, '')),
        }] : []),
    })).filter(g => g.items.length)
    const idle = !query && !layer
    return <div className="ktu-search-ui">
        <div className="ktu-search-header"><span>Hızlı Arama</span><button type="button" onClick={onClose} aria-label="Aramayı kapat" className="ktu-search-close">Esc <span aria-hidden="true">×</span></button></div>
        <GlassSearch key={generation} className="ktu-search-field" label="Ders, sınav veya not ara"
            placeholder="Ders, sınav veya not ara…" layers={layers} limit={12}
            defaultLayer={shortcut} layersAfter={650} arrive tempo="quick"
            empty="Sonuç bulunamadı." onQueryChange={setQuery} onLayerChange={setLayer}
            {...appearance}
            onAction={item => onSelect(Number(item.value))} />
        {idle && <div className="ktu-search-hints">
            <div className="ktu-search-categories">
                {layers.map(g => <button key={g.value} type="button" onClick={() => {
                    setShortcut(g.value); setLayer(g.value); setGeneration(n=>n+1)
                    requestAnimationFrame(() => document.querySelector('#ktu-search-host input')?.focus())
                }}>{g.icon}<span>{g.label}</span></button>)}
            </div>
            <p>Yazmaya başla veya bir kategori seç. <span>↑↓ gezin · Enter aç</span></p>
        </div>}
    </div>
}
window.ktuGlassSearch = {
    mount(host, items, onSelect, onClose) {
        const root = createRoot(host)
        flushSync(() => root.render(<Search items={items} onSelect={onSelect} onClose={onClose} />))
        host.querySelector('input')?.focus({ preventScroll:true })
        return () => queueMicrotask(() => root.unmount())
    },
}
