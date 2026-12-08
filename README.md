# Exercise: Sticky Header & Modal

## Goal
Everything on the page is styled except positioning. Place the header, the card badge, the back-to-top button and the modal overlay in `styles.css`, and order their layers.

## Instructions
1. `.header`: `position: sticky`, `top: 0`, a `z-index` above the content.
2. `.card`: `position: relative`.
3. `.card__badge`: `position: absolute`, `top: -10px`, `right: -10px`.
4. `.back-to-top`: `position: fixed`, `bottom: 2rem`, `right: 2rem`, a `z-index` above the content but below the header.
5. `.modal-overlay`: `position: fixed`, `inset: 0`, a `z-index` above the header and the button, below 9999.

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
