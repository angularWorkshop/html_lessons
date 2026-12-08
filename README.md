# Exercise: BEM Refactor

## Goal
The page already looks right. Rename its classes in `index.html` and `styles.css` to BEM (block, element, modifier) so that it looks exactly the same.

## Checklist
- [ ] Sidebar: `.sidebar__title`, `.sidebar__nav`, `.sidebar__item`, `.sidebar__link`; the current item is `.sidebar__item--active` instead of `.active`
- [ ] Cards: `.card__title`, `.card__text`; the featured card has `.card--featured` instead of `.featured`
- [ ] Buttons: `.btn` plus `.btn--primary` / `.btn--secondary` and `.btn--lg` / `.btn--sm` instead of `.btn-primary-lg` and `.btn-secondary-sm`
- [ ] No old class names left; every selector is one class, or a modifier followed by an element class
- [ ] The page in the preview looks the same as before

Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
