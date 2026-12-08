# Exercise: Feedback Form

## Goal
`index.html` has a form with only a submit button. Add two groups of fields, a dropdown with grouped options, a message box and a checkbox.

## Instructions
1. Open `index.html` and read the TODO comments.
2. Add two `<fieldset>` groups, each starting with a `<legend>`.
3. First group: a `type="text"` input for the name and a `type="email"` input.
4. Second group: a `<select>` with at least two `<optgroup label="…">`, each with at least two `<option value="…">`, and a `<textarea>`.
5. A `type="checkbox"` input after the groups, before the button.
6. Every field gets a unique `name`, an `id` and a `<label>` whose `for` matches the `id`.

## Checklist
- [ ] Two `<fieldset>` elements, each with a non-empty `<legend>` first
- [ ] Text and email inputs in the first group
- [ ] `<select>` with two labeled `<optgroup>` elements and a `<textarea>` in the second group
- [ ] Every `<option>` has a `value` and text
- [ ] A checkbox
- [ ] Every field has a unique `name`, an `id` and a `<label for>`; every label points to a field
- [ ] The submit button comes after all the fields

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
