# Solution: Cascade & Specificity Conflicts

## Completed
Every conflict has an `ANSWER N: <color> <a-b-c | inline | important>` line that matches the computed color. Conflict 9 now asks about "Regular sidebar text" (slategray, 0-2-0), conflict 10 about `main` (black, 0-0-0).

## Checklist
- [x] Predict the color of each heading and paragraph
- [x] Add specificity calculations as comments
- [x] Resolve conflicts by understanding specificity > source order
- [x] Identify which rules are overridden and why
- [x] Understand `!important` usage and its place in the cascade
