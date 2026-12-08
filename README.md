# Exercise: Custom Form Styling

## Goal
Replace the browser's own checkboxes, toggle and file field with controls drawn in CSS. The native inputs stay in the page, hidden but still reachable by a click on the label and by the keyboard.

## Checklist
- [ ] `.checkbox__input` and `.toggle__input`: `appearance: none`, `opacity: 0`, `position: absolute` (not `display: none`)
- [ ] `.checkbox__box`: a square with a border, `position: relative`, smooth `transition` of the background
- [ ] `.checkbox__input:checked + .checkbox__box`: another background and border color; `::before` with `content` and `position: absolute` draws the check mark
- [ ] `.toggle__slider`: a rounded track wider than tall, with a background and `position: relative`
- [ ] `.toggle__slider::before`: a round knob (`content`, `position: absolute`, equal width and height, `border-radius: 50%`) with a `transition` on `transform`
- [ ] `.toggle__input:checked + .toggle__slider`: another background; its `::before` moves right with `translateX(…)`
- [ ] `.file-upload__input` hidden like the checkboxes; `.file-upload__label` is `inline-block` with padding, a background and `cursor: pointer`

Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
