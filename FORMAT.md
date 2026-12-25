# Quiz text format

One plain-text file per course. Anyone can write it in a phone notes app.

| Line starts with | Meaning |
| --- | --- |
| `#3|Title` | A new lesson (number, then title) |
| `- ` | A short note for that lesson |
| `Q: question|right|wrong|wrong|wrong` | A question. The **first** option is the right one |
| `Q! ...` | Same, but the answer is not 100% sure: the app shows a "check this" flag |

Rules the builder checks: exactly 4 options, all different, and every note or
question comes after a `#` lesson line. Blank lines are fine. Anything else stops
the build with the line number, so mistakes never reach students.

The builder mixes the options with a stable hash, so the right answer is not
always A, and the same file always builds the same JSON.
