# Exercise: Accessibility Audit

## Goal
The store page in `index.html` looks fine, but it has nine accessibility problems. Find and fix them.

## Instructions
1. Open `index.html` and read the TODO comment: it lists the symptoms, not the lines.
2. Fix each problem in `index.html` (styles are in the `<style>` tag in `<head>`).

## Checklist
- [ ] `lang` on `<html>`
- [ ] A different, meaningful `alt` on every product image
- [ ] "Add to Cart" is a `<button>`, no `div` with `onclick`
- [ ] The email field has a `<label for>` with text
- [ ] No `:focus` rule hides the outline, and one draws it
- [ ] `.description` text has a contrast of at least 4.5:1 with its background
- [ ] The first link on the page skips to `<main>` by its `id`, outside the header
- [ ] Headings do not skip levels: `<h1>`, then `<h2>` sections in `<main>`
- [ ] No "click here": every link text says where it leads

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
