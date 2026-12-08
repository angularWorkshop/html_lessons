# Exercise: Order Form Validation

## Goal
The order form in `index.html` sends anything, even an empty order. Make the browser check the fields with HTML attributes, without JavaScript.

## Instructions
1. Open `index.html` and read the TODO comment.
2. Make full name, email, postal code and quantity `required`.
3. Postal code: a `pattern` that accepts exactly five digits and a `title` that explains the format.
4. Quantity: `min="1"` and `max="99"`.
5. Special instructions: `minlength="10"`, still optional.
6. Add `formnovalidate` to the "Save as Draft" button only.

## Checklist
- [ ] Exactly four `required` fields: `full-name`, `email`, `postal-code`, `quantity`
- [ ] `postal-code` accepts `10115`, rejects `1011`, `101155`, `abcde`
- [ ] `postal-code` has a `title`
- [ ] `quantity` accepts 1 and 99, rejects 0 and 100
- [ ] `notes` has `minlength="10"` and no `required`
- [ ] Only the draft button has `formnovalidate`, the form has no `novalidate`

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
