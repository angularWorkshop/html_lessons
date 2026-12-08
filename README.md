# Exercise: Survey Controls

## Goal
`index.html` has a survey form with only a submit button. Add radio buttons, checkboxes, a field with suggestions, a progress bar and a meter.

## Instructions
1. Open `index.html` and read the TODO comments.
2. Above the form: a `<progress>` at one half (for example `value="50" max="100"`) with a `<label>`.
3. A `<fieldset>` with a `<legend>` and at least three `type="radio"` inputs that share one `name` and have different `value`s.
4. Another `<fieldset>` with a `<legend>` and at least three `type="checkbox"` inputs with `name` and `value`.
5. A text input with `name` and a `list` attribute that matches the `id` of a `<datalist>` with at least three `<option value="…">`.
6. A `<meter>` with `min`, `max` and `value` inside the range, a text fallback and a `<label>`.
7. Every radio, checkbox, field, progress bar and meter gets a `<label>` whose `for` matches its `id`.

## Checklist
- [ ] Three or more radios with one `name`, different values, in their own fieldset with a legend
- [ ] Three or more checkboxes with values, in another fieldset with a legend
- [ ] Every radio and checkbox has a label
- [ ] Text input with `name`, a label and a `list` that points to a `<datalist>`
- [ ] `<progress>` at one half with a label
- [ ] `<meter>` with `min` < `max`, `value` in range, a label and fallback text

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
