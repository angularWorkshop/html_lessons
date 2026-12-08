# Exercise: Mosaic Photo Gallery

## Goal
The eight photos in `index.html` stand one under another. Turn the gallery into a mosaic: a four-column grid where one photo takes a 2 × 2 block and another is two rows tall.

## Instructions
1. Open `styles.css` and read the TODO comments.
2. `.gallery`: a grid with `grid-template-columns: repeat(4, 1fr)`, `grid-auto-rows: 200px`, a `gap`, `max-width: 1000px` and `margin: 0 auto`.
3. `.gallery__item--featured`: `grid-column: span 2` and `grid-row: span 2`.
4. `.gallery__item--tall`: `grid-row: span 2`.
5. `.gallery__item img`: `width: 100%`, `height: 100%`, `display: block`, `object-fit: cover`.

## Checklist
- [ ] Four equal columns, rows of 200px, a gap between photos
- [ ] Gallery at most 1000px wide and centered
- [ ] Featured photo spans 2 columns and 2 rows, tall photo spans 2 rows
- [ ] The other six photos take one cell each
- [ ] Photos fill their cells and are cropped with `object-fit: cover`

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
