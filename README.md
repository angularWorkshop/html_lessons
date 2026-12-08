# Exercise: CSS Loader Animations

## Goal
Bring the three loaders to life in `styles.css` with `@keyframes` and `animation`, and stop them for people who asked for less motion.

## Checklist
- [ ] `@keyframes spin`: the `to` (or `100%`) frame is `rotate(360deg)`; `.spinner` runs `spin`, `linear`, `infinite`
- [ ] `@keyframes pulse`: a frame with `scale` above 1 and a frame with `opacity` below 1; `.pulse` runs `pulse`, `infinite`
- [ ] `@keyframes shimmer`: different `background-position` in the first and the last frame; `.skeleton` runs `shimmer`, `infinite`
- [ ] `@media (prefers-reduced-motion: reduce)`: `animation: none` for `.spinner`, `.pulse`, `.skeleton`

Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
