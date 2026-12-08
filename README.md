# Exercise: Grid Areas Layout

## Goal
The four blocks in `index.html` stand one under another. Turn `.layout` into a CSS grid page with named areas: header on top, sidebar and content in the middle, footer at the bottom.

## Instructions
1. Open `styles.css` and read the TODO comment. Colors and padding are ready.
2. Make `.layout` a grid at least as tall as the screen (`min-height: 100vh`).
3. Draw the map with `grid-template-areas`: `"header header"`, `"sidebar content"`, `"footer footer"`.
4. Columns `250px 1fr`, rows `auto 1fr auto`.
5. Put each block into its area with `grid-area`: `header`, `sidebar`, `content`, `footer`.

## Checklist
- [ ] `.layout` has `display: grid` and `min-height: 100vh`
- [ ] `grid-template-areas` with the three rows above
- [ ] `grid-template-columns: 250px 1fr`, `grid-template-rows: auto 1fr auto`
- [ ] `.layout__header`, `.layout__sidebar`, `.layout__content`, `.layout__footer` sit in their areas

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
