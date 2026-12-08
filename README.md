# Exercise: CSS Custom Properties & Themes

## Goal
Move the page colors into CSS custom properties and switch them to a dark theme with the checkbox and with the system setting.

## Checklist
- [ ] `:root` defines `--color-bg`, `--color-text`, `--color-primary`, `--color-surface`, `--color-border`
- [ ] `body`, `.card`, `.card h2`, `.theme-toggle__label` take every color through `var(--…)`
- [ ] `body:has(.theme-toggle__input:checked)` overrides the variables with dark values
- [ ] `@media (prefers-color-scheme: dark)` gives `:root` dark values for at least `--color-bg` and `--color-text`

Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
