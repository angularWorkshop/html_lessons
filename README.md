# Exercise: Registration Form

## Goal
`index.html` has an empty form. Turn it into a registration form with four labeled fields and a submit button.

## Instructions
1. Open `index.html` and read the TODO comments.
2. Give the `<form>` an `action` address and `method="post"`.
3. Put a `<legend>` first inside the `<fieldset>`.
4. Add four fields to the fieldset: full name (`type="text"`), email (`type="email"`), password (`type="password"`), date of birth (`type="date"`).
5. Give every field a unique `name` and `id`, and a `<label>` whose `for` matches the `id`.
6. End the form with `<button type="submit">` with text.

## Checklist
- [ ] `<form>` with `action` and `method="post"`
- [ ] `<fieldset>` starts with a non-empty `<legend>`
- [ ] Text, email, password and date inputs inside the fieldset
- [ ] Every input has a unique `name` and `id`
- [ ] Every input has a `<label for>` with text, every label points to a field
- [ ] `<button type="submit">` with text

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
