# Exercise: Semantic Blog

## Goal
The blog page in `index.html` is built from `<div>` blocks. Replace them with semantic HTML elements and mark the post dates with `<time>`.

## Instructions
1. Open `index.html` and read the TODO comment.
2. The site header with the title becomes `<header>`, the menu inside it becomes `<nav>`.
3. The main content becomes the only `<main>`, each post inside it becomes an `<article>`.
4. The author note becomes an `<aside>` outside `<main>`, the footer becomes `<footer>`.
5. Wrap each post date in `<time datetime="YYYY-MM-DD">` with the same date, keep the visible text.
6. No `<div>` is left.

## Checklist
- [ ] `body` children in order: `header`, `main`, `aside`, `footer`
- [ ] `<nav>` with the three links inside `<header>`
- [ ] Two `<article>` elements in `<main>`, each with its `<h2>`
- [ ] `<time datetime="2024-03-15">` and `<time datetime="2024-03-10">` around the visible dates
- [ ] No `<div>` on the page

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
