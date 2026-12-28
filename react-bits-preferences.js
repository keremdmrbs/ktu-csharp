// Separate from LiquidGlass settings: selecting a palette cannot modify other packs.
export const REACT_BITS_PALETTES = Object.freeze({
    violet: { dark: '#b7a4ff', light: '#6341cf', secondary: '#8b5cf6' },
    cyan: { dark: '#67e8f9', light: '#087990', secondary: '#22d3ee' },
    mint: { dark: '#86efac', light: '#166b42', secondary: '#34d399' },
    rose: { dark: '#f9a8d4', light: '#be185d', secondary: '#ec4899' }
});
export const normalizeReactBitsMode = mode => mode === 'light' ? 'light' : 'dark';
export const normalizeReactBitsPalette = key => Object.hasOwn(REACT_BITS_PALETTES, key) ? key : 'violet';
export function reactBitsAccent(mode, key) {
    const palette = REACT_BITS_PALETTES[normalizeReactBitsPalette(key)];
    const main = palette[normalizeReactBitsMode(mode)];
    return { main, rgb: [1, 3, 5].map(i => parseInt(main.slice(i, i + 2), 16)).join(', '), sec: palette.secondary };
}
