# Exercise: Pseudo-Elements & Pseudo-Classes

## Goal
Decorate the list, the table and the form in `styles.css` with pseudo-elements and pseudo-classes, without touching the HTML.

## Checklist
- [ ] `.custom-list`: no bullets; `.custom-list li`: `position: relative`; `.custom-list li::before`: a `content` marker, `position: absolute`, `left: 0`, its own `color`
- [ ] `.zebra-table tbody tr:nth-child(even)`: a background; `.zebra-table tbody tr:hover`: a different background
- [ ] `input::placeholder`: a `color` and `font-style: italic`
- [ ] `input:focus-visible`: a visible `outline`
- [ ] `::selection`: a `background` and a `color`

Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
