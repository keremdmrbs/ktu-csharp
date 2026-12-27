// Theme-specific preferences: the midpoint keeps the original surface tints.
export const DEFAULT_LIQUID_BLUR = 2
export const DEFAULT_LIQUID_TRANSPARENCY = 50
export const MIN_LIQUID_BLUR = 2
export const MAX_LIQUID_BLUR = 16
export const MIN_LIQUID_TRANSPARENCY = 15
const bounded = (value, fallback, min, max) => {
    if (value === '' || value == null || typeof value === 'boolean') return fallback
    const n = Number(value)
    return Number.isFinite(n) ? Math.round(Math.min(max, Math.max(min, n))) : fallback
}
export const normalizeLiquidBlur = value => bounded(value, DEFAULT_LIQUID_BLUR, MIN_LIQUID_BLUR, MAX_LIQUID_BLUR)
export const normalizeLiquidTransparency = value => bounded(value, DEFAULT_LIQUID_TRANSPARENCY, MIN_LIQUID_TRANSPARENCY, 100)

// Increase / decrease the existing tint without removing the readable surface
// of high-contrast action buttons. No text/icon opacity is ever changed.
export function liquidTint(base, transparency, min = Math.min(base, .12)) {
    const level = normalizeLiquidTransparency(transparency)
    return level <= 50
        ? base + (1 - base) * (50 - level) / 50
        : base + (min - base) * (level - 50) / 50
}
export function liquidBlur(base, blur, mobile = false) {
    const level = normalizeLiquidBlur(blur)
    const extra = (level - 2) / 14 * (mobile ? 4 : 14)
    return base + extra
}
