# Exercise: Cascade & Specificity Conflicts

## Goal
`styles.css` has ten conflicts: one element, several competing `color` rules. For each one, find out which color really wins and why.

## Instructions
1. Don't change the rules or `index.html`.
2. Under every conflict, replace the `?` in its `ANSWER N: ?` line with the winning color and the reason it won:
   - the specificity of the winning selector as `a-b-c` (ids-classes-tags), for example `ANSWER 0: purple 0-1-1`;
   - `inline` when an inline `style` attribute wins;
   - `important` when a declaration with `!important` wins.
3. The checks compare every answer with the real computed color of the element and with the specificity of the rule that gave it.

## Validation
Everything runs in StackBlitz: the page is in the preview, and the checks rerun every time you save a file.
