# React Bits integration for KTÜ C#

Seven React Bits components (GradientWaves, ShinyText, StarBorder, SpotlightCard, RubberSegment, LatticeLoader, and ScrollVelocity) from
https://github.com/DavidHDev/react-bits at `7b3b7c299dcb84a213443be19245cbdf9df617a4`
are integrated into this application. Copyright 2026 David Haz; see LICENSE.md
(MIT + Commons Clause). The source is included as part of the website, not
as a standalone component distribution. The upstream CSS is scoped to our
theme-specific mount points by the build; the existing LiquidGlass is unchanged.

Build from `lesson-button`: `npm ci && node build-react-bits.mjs`. The generated
assets are only loaded by the React Bits theme (the small scoped CSS is available
for immediate fallback). The app's normal navigation and authorization keep
ownership of all actions.
