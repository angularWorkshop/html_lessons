# Exercise: Anchor Navigation

## Goal
A long guide page needs a table of contents that jumps to each section, "Back to top" links, and contact links.

## Instructions
1. Open `index.html` and read the TODO comments.
2. Add a `<nav>` with a `<ul>` of five `<a href="#…">` links, texts equal to the section headings.
3. Give every `<h2>` a unique `id` without spaces that the links point to.
4. End every section with a `Back to top` link (`href="#"`).
5. Add the MDN link with `target="_blank"` and `rel="noopener"`, a `mailto:` link and a `tel:` link with digits only.

## Checklist
- [ ] Table of contents in `nav > ul > li > a`
- [ ] Every link points to an existing `id`
- [ ] Five "Back to top" links, one per section
- [ ] External link in a new tab with `noopener`
- [ ] `mailto:` and `tel:` links

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
