# Exercise: Responsive Image Cards

## Goal
Lay out the travel cards in `styles.css`: a grid that goes from 1 to 3 columns, and photos that keep their frame.

## Checklist
- [ ] `.cards`: `display: grid` with a gap, 1 column by default, `repeat(2, 1fr)` from `min-width: 768px`, `repeat(3, 1fr)` from `min-width: 1024px`
- [ ] `.card img`: `width: 100%`, `max-width: 100%`, `aspect-ratio: 3/2`, `object-fit: cover`, `display: block`

Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
