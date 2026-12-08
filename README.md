# Exercise: Hover Effects with Transforms

## Goal
Make the buttons, cards and icons react to the mouse in `styles.css` with `transform` and `transition`.

## Checklist
- [ ] `.btn:hover`: `transform: translateY(<negative>)` and a `box-shadow`; `.btn:active`: back to `translateY(0)` or `none`
- [ ] `.card:hover`: `transform: scale(<more than 1, up to 1.1>)`
- [ ] `.icon:hover`: `transform` with `rotate(<not 0>deg)` and `scale(...)`; `.icon` is `display: inline-block`
- [ ] `.btn`, `.card`, `.icon` base rules: `transition` on `transform` (or `all`) with a duration above zero

Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
