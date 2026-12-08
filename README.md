# Exercise: HTML Portfolio

## Goal
Build a three-page portfolio for Anna Smith in plain HTML, no CSS: `index.html` (about and skills), `projects.html` (three project cards), `contacts.html` (contact form and links).

## Instructions
1. Every page starts with a skip link to `#main` and has `header`, `main id="main"` and `footer`.
2. The header holds `h1` "Anna Smith" and a labeled `nav` with a list of links to `index.html`, `projects.html`, `contacts.html`, the same on every page.
3. Only the link to the current page gets `aria-current="page"`.
4. Every footer has a `mailto:` link.
5. `index.html`: two `section`s with `h2`; a photo in `figure` with `alt`, `width`, `height`, `figcaption`; a list of at least 5 skills.
6. `projects.html`: at least three `article` cards, each with `h3`, a `figure` with a lazy-loaded image and caption, a paragraph and a link.
7. `contacts.html`: a form with `fieldset` and `legend`, four required fields with `label for` = `id` and `name`, `type="email"`, `minlength="20"` on the `textarea`, a submit button; a section with `mailto:`, `tel:` and external links with `target="_blank"` and `rel="noopener"`.

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
