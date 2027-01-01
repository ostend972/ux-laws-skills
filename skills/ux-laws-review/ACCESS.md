# Access checks

No single law owns these. Report their failures as _accessibility_, with one verdict per flow. `evidence.md` already measures most of them: confirm its keyboard, 320 px, contrast and self-changing lines on the page where they fail, and run the others.

- With the keyboard alone, every action is reachable, focus is visible, and no sticky bar or dialog hides it.
- At 320 px wide, nothing is lost and the page does not scroll sideways.
- With text at 200 %, every control stays on the screen and works.
- Every drag has a click alternative.
- Content that changes by itself (a carousel, rotating tabs, a ticker) has a visible control to pause, stop or hide it, and so does any movement that lasts more than 5 s beside other content ([WCAG 2.2.2](https://www.w3.org/TR/WCAG22/#pause-stop-hide)). A pause on hover alone fails: touch and keyboard users have no hover.
- Text has 4.5:1 contrast, 3:1 when large.
- A word, icon or shape backs up every meaning carried by colour (error, selected, required, chart series).
- When a step or dialog replaces the content, focus moves to the new content: `document.activeElement` is inside it, and is not `body`.
