// Integrated upstream React Bits components, Copyright 2026 David Haz.
// MIT + Commons Clause; see LICENSE.md and README.md.
import { createRoot } from 'react-dom/client';
import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import GradientWaves from './vendor/GradientWaves.jsx';
import SpotlightCard from './vendor/SpotlightCard.jsx';
import ShinyText from './vendor/ShinyText.jsx';
import StarBorder from './vendor/StarBorder.jsx';
import RubberSegment from './vendor/RubberSegment.jsx';
import LatticeLoader from './vendor/LatticeLoader.jsx';
import ScrollVelocity from './vendor/ScrollVelocity.jsx';

const html = document.documentElement;
const art = document.getElementById('rb-hero-art');
const extra = document.getElementById('rb-hero-extra');
const ui = document.getElementById('rb-hero-ui');
const hero = document.getElementById('hero-section');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const compact = matchMedia('(max-width: 767px)');
let uiRoot = null, artRoot = null, frame = 0, last = '';
let heroVisible = false;
const prepSegment = document.getElementById('rb-prep-segment');
const prepTabs = document.getElementById('prep-mode-tabs');
const prepContent = document.getElementById('prep-content');
const prepPage = document.getElementById('prep-page-view');
let segmentRoot = null, segmentSignature = '';
const loaders = new Map();
const loadingContainers = ['lessons-container','quiz-container','exam-schedule-list'].map(id => document.getElementById(id)).filter(Boolean);
function syncMicro(s) {
    const awake = s.active && !document.hidden && !motion.matches && !html.classList.contains('simple-mode');
    const prepActive = awake && prepSegment && prepTabs && prepContent && prepPage &&
        !prepContent.classList.contains('hidden') && !prepPage.classList.contains('hidden') &&
        !document.body.classList.contains('content-locked');
    if (!prepActive) {
        segmentRoot?.unmount(); segmentRoot = null; segmentSignature = '';
        prepSegment?.classList.remove('rb-segment-ready');
    } else {
        const current = prepTabs.querySelector('[data-prep-mode].accent-soft')?.dataset.prepMode || 'code';
        const sig = JSON.stringify([current,s.light,s.accent]);
        if (sig !== segmentSignature) {
            segmentSignature = sig;
            if (!segmentRoot) segmentRoot = createRoot(prepSegment);
            flushSync(() => segmentRoot.render(<RubberSegment aria-label="Sınava hazırlık modu" size="lg"
                items={[{value:'code',label:'Kod Yazma Görevleri'},{value:'test',label:'Testler'}]}
                value={current} onChange={value => prepTabs.querySelector(`[data-prep-mode="${value}"]`)?.click()}
                trackColor={s.light?'#ebebeb':'#222'} thumbColor={s.light?'#fff':'#fafafa'}
                textColor={s.light?'#404040':'#dedede'} activeTextColor="#171717" radius={13}
                speed={.95} stretch={75} squash={2} glide={30} />));
            prepSegment.classList.add('rb-segment-ready');
        }
    }
    const visibleHosts = awake ? loadingContainers.flatMap(node=>[...node.querySelectorAll('.rb-lattice-host')]).filter(node=>node.getClientRects().length || node.parentElement?.getClientRects().length) : [];
    for (const [node,root] of loaders) if (!visibleHosts.includes(node)) {
        root.unmount(); node.classList.remove('rb-loader-ready'); loaders.delete(node);
    }
    for (const node of visibleHosts) if (!loaders.has(node)) {
        const root=createRoot(node); loaders.set(node,root);
        root.render(<LatticeLoader label="" color="var(--accent)" pattern="orbit" cellSize={9} gap={3} showTimer={false} elapsed={0}/>);
        node.classList.add('rb-loader-ready');
    }
}

function themeSettings() {
    return { active: html.dataset.pack === 'reactbits', light: html.classList.contains('light'),
        accent: getComputedStyle(html).getPropertyValue('--accent').trim() || '#b7a4ff',
        lightweight: motion.matches || !fine.matches || compact.matches || html.classList.contains('mobile-ui-mode') ||
            html.classList.contains('mobile-device') || html.classList.contains('simple-mode') };
}
function Arrow({ diag = false }) { return <span aria-hidden="true">{diag ? '↗' : '→'}</span>; }
function HeroUI({ light, accent, lightweight, playMotion }) {
    const theme = light ? 'light' : 'dark';
    const activeColor = light ? '#171717' : '#fafafa';
    const primary = (children) => lightweight
        ? <button type="button" className="rb-cta rb-primary" data-rb-action="lessons">{children}</button>
        : <StarBorder className="rb-primary" theme={theme} data-rb-action="lessons" color={accent}
            backgroundColor={light ? '#181818' : '#f7f7f7'} textColor={light ? '#fff' : '#111'}
            radius={13} thickness={1} duration={5.8} trailLength={.17} glow={.18} sparkle={false}>{children}</StarBorder>;
    const Panel = ({children}) => lightweight
        ? <div className="rb-ui-card">{children}</div>
        : <SpotlightCard className="rb-ui-card" theme={theme} spotlightColor={accent} intensity={.13}
            borderGlow={.4} spotlightSize={210} ambient={false} flare={false} grain={0}>{children}</SpotlightCard>;
    return <div className="rb-ui">
        <div className="rb-hero-actions">
            {primary(<>Derslere geç <Arrow /></>)}
            <button type="button" className="rb-cta" data-rb-action="prep">Sınava hazırlan <Arrow diag /></button>
        </div>
        <div className="rb-feature-grid">
            <Panel><div className="rb-ui-card-top"><span className="rb-dot-row"><i/><i/><i/></span><small>Program.cs</small><span>C#</span></div>
                <pre className="rb-code-sample"><code><span className="rb-code-key">Console</span><span className="rb-code-fn">.WriteLine</span>(<span className="rb-code-string">"Merhaba, C#!"</span>);</code></pre>
                <p><span className="rb-code-prompt">›</span> Merhaba, C#!</p></Panel>
            <Panel><div className="rb-ui-card-top"><span>ÇALIŞMA ALANI</span><span>01 / 02</span></div>
                <div className="rb-feature-title">{lightweight ? 'Kodla. Öğren. Tekrar et.' : <ShinyText text="Kodla. Öğren. Tekrar et." color={activeColor} shineColor={accent} speed={1.8} trigger="view" glow={0} />}</div>
                <p>Haftalık notlardan uygulamalı görevlere, final hazırlığına kadar tek bir çalışma alanı.</p>
                <button className="rb-inline-link" type="button" data-rb-action="prep">53 soru · Final provası <Arrow diag /></button></Panel>
        </div>
        {playMotion && !lightweight && <div className="rb-velocity-strip" aria-hidden="true">
            <ScrollVelocity texts={['C#  •  ÖĞREN  •  UYGULA  •  TEKRAR ET']} velocity={18}
                numCopies={4} gap={28} fontSize="1rem" fontWeight={600} color="var(--rb-muted)"
                fadeEdges pauseOnHover velocityMapping={{input:[0,1000],output:[0,1.5]}} />
        </div>}
    </div>;
}
function sync() {
    frame = 0;
    const s = themeSettings();
    syncMicro(s);
    const active = s.active && !document.body.classList.contains('content-locked') &&
        !document.getElementById('home-page-view')?.classList.contains('hidden');
    if (!active) {
        uiRoot?.unmount(); artRoot?.unmount(); uiRoot = null; artRoot = null;
        extra?.classList.remove('rb-ready'); art?.classList.remove('rb-art-live'); last = '';
        return;
    }
    if (!ui || !art || !extra) return;
    // Actual shader stays within the hero, downsamples rendering, and is unmounted offscreen.
    const drawArt = heroVisible && !document.hidden && !s.lightweight && window.ktuWebGL2?.available !== false;
    const playMotion = heroVisible && !document.hidden;
    const sig = JSON.stringify([s, drawArt, playMotion]);
    if (sig === last) return; last = sig;
    if (!uiRoot) uiRoot = createRoot(ui);
    flushSync(() => uiRoot.render(<HeroUI {...s} playMotion={playMotion}/>));
    extra.classList.add('rb-ready');
    if (drawArt) {
        if (!artRoot) artRoot = createRoot(art);
        art.classList.add('rb-art-live');
        artRoot.render(<GradientWaves className="rb-wave" lightMode={s.light} horizonColor={s.light ? '#d4c8fc' : '#393042'}
            waveColor={s.light ? '#e8e2f5' : '#323037'} crestColor={s.accent} backgroundColor="transparent"
            opacity={.78} brightness={.8} speed={.16} amplitude={1.8} waveScale={.52} swell={16} turbulence={7}
            quality="low" dpr={0.7} tilt={53} zoom={1.18} grain={0} mouseInteraction={false} swellOnClick={false} intro={false}/>);
    } else {
        artRoot?.unmount(); artRoot = null; art.classList.remove('rb-art-live');
    }
}
const schedule = () => { if (!frame) frame = requestAnimationFrame(sync); };
new MutationObserver(schedule).observe(html, {attributes:true,attributeFilter:['data-pack','class','style']});
new MutationObserver(schedule).observe(document.body, {attributes:true,attributeFilter:['class']});
const home = document.getElementById('home-page-view');
for (const node of [prepContent,prepPage,prepTabs]) if (node) new MutationObserver(schedule).observe(node,{attributes:true,attributeFilter:['class'],subtree:node===prepTabs});
for (const node of loadingContainers) new MutationObserver(schedule).observe(node,{childList:true});
if (home) new MutationObserver(schedule).observe(home, {attributes:true,attributeFilter:['class']});
if (hero && 'IntersectionObserver' in window) new IntersectionObserver(entries => {
    heroVisible = entries.some(entry => entry.isIntersecting); schedule();
}, {threshold:0.01}).observe(hero);
for (const query of [motion, fine, compact]) query.addEventListener('change',schedule);
document.addEventListener('visibilitychange',schedule);
window.ktuReactBits = { sync:schedule };
schedule();
