# Exercise: Fluid Typography

## Goal
Replace the fixed px sizes in `styles.css` with fluid ones: `clamp()` for text, `min()` for the column width, `rem` for the base size.

## Checklist
- [ ] `body`: `font-size: 1rem`
- [ ] `h1`, `h2`, `h3`, `.lead`: `font-size: clamp(<min in rem>, <value with vw>, <max in rem>)`, h1 > h2 > h3 > body text at any width
- [ ] `.container`: `width: min(<%>, <max width>)`
- [ ] No `font-size` in px

Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
