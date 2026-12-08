# Exercise: Holy Grail Layout

## Goal
A header, a three-column middle and a footer. The footer stays at the bottom of the window, the sidebars keep 200px, the content takes the rest. Lay it out with Flexbox in `styles.css`.

## Instructions
1. Open `styles.css` and read the TODO comments.
2. `body`: `display: flex`, `flex-direction: column`, `min-height: 100vh`.
3. `.middle`: `display: flex` and a `flex-grow` above zero (for example `flex: 1`).
4. `.sidebar`: `flex: 0 0 200px`.
5. `.content`: a `flex-grow` above zero.

## Checklist
- [ ] Body is a flex column at least as tall as the window
- [ ] Middle grows and is a flex row
- [ ] Sidebars fixed at 200px
- [ ] Content grows

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
