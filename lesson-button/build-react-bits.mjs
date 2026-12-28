import { build } from 'esbuild';
import postcss from 'postcss';

const scope = 'html[data-pack="reactbits"] :is(#rb-hero-extra,#rb-hero-art,#rb-prep-segment,.rb-lattice-host)';
await build({
    entryPoints: ['react-bits/entry.jsx'], bundle: true, minify: true,
    format: 'iife', target: 'es2020', jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"production"' },
    banner: { js: '/*! React Bits components © 2026 David Haz | MIT + Commons Clause | see lesson-button/react-bits/LICENSE.md */',
        css: '/*! React Bits components © 2026 David Haz | MIT + Commons Clause */' },
    outfile: '../react-bits.bundle.js',
    plugins: [{
        name: 'scope-react-bits-css',
        setup(api) {
            api.onLoad({ filter: /react-bits\/vendor\/.*\.css$/ }, async args => {
                const { readFile } = await import('node:fs/promises');
                const css = postcss.parse(await readFile(args.path, 'utf8'));
                css.walkRules(rule => {
                    for (let p = rule.parent; p; p = p.parent) {
                        if (p.type === 'atrule' && /keyframes$/i.test(p.name)) return;
                    }
                    rule.selectors = rule.selectors.map(selector => scope + ' ' + selector);
                });
                return {contents:css.toString(),loader:'css'};
            });
        }
    }]
});
