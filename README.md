# Exercise: Gradient Cards

## Goal
Four cards share one layout. Give each its own background in `styles.css`: a linear gradient, a radial gradient, a gradient over a photo and a "glass" card. All colors in HSL.

## Instructions
1. `.card`: `border: 2px solid currentColor`.
2. `.card--linear`: HSL text, `linear-gradient(135deg, …)` of two HSL colors.
3. `.card--radial`: HSL text, `radial-gradient(circle …)` of two HSL colors.
4. `.card--overlay`: white text; `linear-gradient(to bottom, …)` of two semi-transparent HSL colors over `url("https://picsum.photos/600/400") center/cover`.
5. `.card--glass`: HSL text, background `hsla(0, 0%, 100%, 0.25)`, `backdrop-filter: blur(10px)`, border `1px solid hsla(0, 0%, 100%, 0.3)`.

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
