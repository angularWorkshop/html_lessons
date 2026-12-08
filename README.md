# Exercise: Responsive Card Grid

## Goal
Ten product cards in `index.html` stand one under another. Put them into a grid that picks the number of columns by itself: one on a phone, four on a wide screen, without media queries.

## Instructions
1. Open `styles.css` and read the TODO comments. The card styles are ready.
2. `.grid`: `display: grid` with `grid-template-columns: repeat(auto-fill, minmax(280px, 1fr))`, a `gap`, `max-width: 1200px` and `margin: 0 auto`.
3. `.card img`: `width: 100%`, `aspect-ratio: 4/3`, `object-fit: cover`, `display: block`.
4. No `@media` rules.

## Checklist
- [ ] `.grid` is a grid with `repeat(auto-fill, minmax(280px, 1fr))` columns
- [ ] A gap between the cards
- [ ] The grid is at most 1200px wide and centered
- [ ] No media queries in `styles.css`
- [ ] Card photos: full width, 4:3, cropped with `object-fit: cover`, `display: block`

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
