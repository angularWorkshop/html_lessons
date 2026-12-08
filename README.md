# Exercise: Responsive Dashboard

## Goal
Finish the dashboard in `styles.css`: theme variables with a dark mode, the flex and grid layout, two breakpoints, the striped table, the skeleton animation and the skip link. The look of each part is ready; `index.html` stays as it is.

## Checklist
- [ ] `:root` declares `--color-bg`, `--color-surface`, `--color-text`, `--color-muted`, `--color-primary`, `--color-border`, `--color-sidebar-bg`, `--color-sidebar-text`
- [ ] `body:has(.theme-toggle__input:checked)` overrides at least four of them with dark values
- [ ] `@media (prefers-color-scheme: dark)` gives `:root` dark `--color-bg` and `--color-text`
- [ ] `.dashboard`: flex row, `min-height: 100vh`; `.sidebar`: flex column with a width; `.dashboard__main`: `flex: 1`, flex column
- [ ] `.header`: flex row, `justify-content: space-between`, `align-items: center`
- [ ] `.kpi-grid`: grid, `repeat(auto-fill, minmax(…))`, a gap
- [ ] `@media (max-width: 768px)`: `.sidebar` hidden, `.kpi-grid` two columns
- [ ] `@media (max-width: 480px)`: `.header` column, `.header__input` `width: 100%`, `.kpi-grid` one column
- [ ] `.table-wrapper` `overflow-x: auto`; `.data-table` `width: 100%`, `border-collapse: collapse`; even body rows use `var(--color-surface)`
- [ ] `@keyframes shimmer` moves `background-position`; `.skeleton` runs it `infinite`; `prefers-reduced-motion: reduce` sets its `animation: none`
- [ ] `.skip-link` is `position: absolute` above the window (negative `top`) and `.skip-link:focus` brings it back (`top: 0`)

Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
