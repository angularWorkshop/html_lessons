# Exercise: Modern CSS Features

## Goal
Make the page scroll smoothly, turn the slides into a scroll-snap gallery, style the card parts with CSS nesting and drop the top padding of the card with a photo using `:has()`.

## Checklist
- [ ] `html`: `scroll-behavior: smooth`
- [ ] `.gallery`: `display: flex`, `overflow-x: auto`, `scroll-snap-type: x mandatory`
- [ ] `.gallery__slide`: `flex: 0 0 100%` (full width, no shrinking), `scroll-snap-align: start`
- [ ] `.card { … }` holds nested rules for `img`, `h3` and `p` (no separate `.card img` / `.card h3` / `.card p` rules)
- [ ] the nested `img` rule: `width: 100%`, `display: block`, `aspect-ratio`, `object-fit: cover`
- [ ] the nested `h3` rule: a bottom margin; the nested `p` rule: its own `color` and `line-height`
- [ ] `.card:has(img)`: `padding-top: 0`

Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
