# Exercise: Class Schedule

## Goal
Turn the plain text schedule into an accessible HTML table.

## Instructions
1. Open `index.html` and read the TODO comment.
2. Build a `<table>` with a `<caption>`, a `<thead>` with day headers (`<th scope="col">`), a `<tbody>` with five rows that start with a time (`<th scope="row">`), and a `<tfoot>` with the total.
3. Friday Art covers two rows (`rowspan="2"`), Lunch covers five columns (`colspan="5"`), the total covers six (`colspan="6"`).
4. Remove the plain text.

## Checklist
- [ ] `<caption>` with the schedule title
- [ ] `<thead>`, `<tbody>`, `<tfoot>`
- [ ] `scope="col"` and `scope="row"` headers
- [ ] `rowspan` for Art, `colspan` for Lunch and the total
- [ ] Every row covers six columns

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
