// Kullanım: cd lesson-button && npm install && npm run bundle
// Çıktılar: ../lesson-button.bundle.js ve ../lesson-button.css
import { execSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import * as esbuild from 'esbuild'
import postcss from 'postcss'

const COMMIT = '2107a389cc0afecacc98e94c3ebb935123eea4d9'
const run = (cmd) => execSync(cmd, { stdio: 'inherit' })

if (!existsSync('.lg-src')) run('git clone -q https://github.com/bilalgursen/liquid-glass.git .lg-src')
run(`git -C .lg-src checkout -qf ${COMMIT}`)

// Daha önce tamamlanmış ders, buton "Tamamlandı" halinde açılsın.
const file = '.lg-src/src/components/liquid-glass/glass-action-button.tsx'
let source = readFileSync(file, 'utf8')
const patch = (from, to) => {
    if (!source.includes(from)) throw new Error(`Yama noktası bulunamadı: ${from}`)
    source = source.replace(from, to)
}
patch('  resetKey,\n  icon,\n', '  resetKey,\n  defaultDone = false,\n  icon,\n')
patch("useState<GlassActionState>('idle')", "useState<GlassActionState>(defaultDone ? 'success' : 'idle')")
patch('export type GlassActionButtonProps = {\n', 'export type GlassActionButtonProps = {\n  defaultDone?: boolean\n')
writeFileSync(file, source)

// Siteye ait sabit paneller ayrı bir cam katmanıdır. Kütüphanenin dialog
// sınırını özel panel işaretiyle genişlet; arkadaki FAB ile birleşmeyi önle.
const engineFile = '.lg-src/src/components/liquid-glass/engine.ts'
const engineSource = readFileSync(engineFile, 'utf8')
const scopeSelector = `dialog, [role="dialog"], [role="alertdialog"]`
if (!engineSource.includes(scopeSelector)) throw new Error('Cam panel sınırı yama noktası bulunamadı')
const engineGetter = 'export function getGlassEngine(): GlassEngine | null {'
if (!engineSource.includes(engineGetter)) throw new Error('WebGL2 yama noktası bulunamadı')
writeFileSync(engineFile, engineSource
    .replace(scopeSelector, scopeSelector + ', [data-ktu-glass-scope]')
    .replace(engineGetter, engineGetter + '\n  if (typeof window !== "undefined" && (window as Window & { ktuWebGL2?: { available: boolean } }).ktuWebGL2?.available === false) return null'))

// A cached lens picture cannot survive a hidden → visible transition.
const layerFile = '.lg-src/src/components/liquid-glass/glass-layer.tsx'
const layerSource = readFileSync(layerFile, 'utf8')
const viewVisibility = '      view.visible = entry.isIntersecting'
if (!layerSource.includes(viewVisibility)) throw new Error('Cam görünürlük yama noktası bulunamadı')
writeFileSync(layerFile, layerSource.replace(viewVisibility,
    '      if (view.visible !== entry.isIntersecting) { page.stale = true; view.repaint = true }\n' + viewVisibility))

await esbuild.build({
    entryPoints: ['entry.jsx'],
    bundle: true,
    minify: true,
    format: 'iife',
    target: 'es2020',
    jsx: 'automatic',
    nodePaths: ['node_modules'],
    define: { 'process.env.NODE_ENV': '"production"' },
    legalComments: 'none',
    banner: { js: '/*! Liquid Glass UI (MIT, (c) 2026 Bilal Abdullah Gürşen) | UI SDK (Apache-2.0) | React (MIT, (c) Meta) */' },
    outfile: '../lesson-button.bundle.js',
})

// Tailwind sınıflarını yalnızca butonun içine kapsa; sitenin geri kalanına dokunmasın.
writeFileSync('.tw.css', `@import "tailwindcss/theme.css" layer(theme);
@import "tailwindcss/utilities.css" layer(utilities) source(none);
@source "./entry.jsx";
@source "./.lg-src/src/components/liquid-glass/glass-action-button.tsx";
@source "./.lg-src/src/components/liquid-glass/glass-layer.tsx";
`)
run('npx @tailwindcss/cli -i .tw.css -o .tw.out.css')
const css = postcss.parse(readFileSync('.tw.out.css', 'utf8'))
css.walkAtRules('layer', (at) => (at.nodes ? at.replaceWith(at.nodes) : at.remove()))
css.walkRules((rule) => {
    for (let p = rule.parent; p && p.type !== 'root'; p = p.parent) {
        if (p.type === 'rule' || (p.type === 'atrule' && p.name.endsWith('keyframes'))) return
    }
    rule.selectors = rule.selectors.map((s) =>
        s === ':root' || s === ':host' ? '.ktu-lesson-action' : s.startsWith('*') || s.startsWith('::') ? s : `.ktu-lesson-action ${s}`,
    )
})
writeFileSync('../lesson-button.css', css.toString() + '\n' + readFileSync('site.css', 'utf8'))
