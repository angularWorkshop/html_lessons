# Exercise: Navigation Menu

## Goal
Replace the plain `<div>` of words with an accessible main menu.

## Instructions
1. Open `index.html` and read the TODO comment.
2. Replace the `<div>` with `<nav>` that has an `aria-label`.
3. Inside: `<ul>` with five `<li>`, each holding one `<a>` with its own `href`: Home, About, Projects, Blog, Contact.
4. Put `aria-current="page"` on the Home link only.

## Checklist
- [ ] `nav > ul > li > a`, five links in order
- [ ] Every link has its own page address
- [ ] `aria-label` on `<nav>`
- [ ] One `aria-current="page"`, on Home
- [ ] No `<div>` left

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
