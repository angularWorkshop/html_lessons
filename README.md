# Exercise: Media Page

## Goal
Replace three placeholders with a video, an audio player and an embedded map, each with a caption.

## Instructions
1. Open `index.html` and read the TODO comments.
2. Video: `<figure>` with `<video controls>` (poster, `width`, `height`), a `<source>` with `src` and `type="video/mp4"`, fallback text and `<figcaption>`.
3. Audio: `<figure>` with `<audio controls>`, a `<source>` with `type="audio/mpeg"`, fallback text and `<figcaption>`.
4. Map: `<figure>` with `<iframe>` (`src`, `title`, `loading="lazy"`) and `<figcaption>`.
5. Remove the placeholder `<div>` elements.

## Checklist
- [ ] Video with controls, source, poster, size and fallback text
- [ ] Audio with controls, source and fallback text
- [ ] Map iframe with a title and lazy loading
- [ ] Three `<figure>` with captions
- [ ] No placeholder `<div>` left

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
