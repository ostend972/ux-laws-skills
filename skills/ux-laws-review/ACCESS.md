# Access checks

No single law owns these. Report their failures as _accessibility_, with one verdict per flow.

- With the keyboard alone, every action is reachable, focus is visible, and no sticky bar or dialog hides it.
- At 320 px wide, nothing is lost and the page does not scroll sideways.
- Every drag has a click alternative.
- Text has 4.5:1 contrast, 3:1 when large.
- A word, icon or shape backs up every meaning carried by colour (error, selected, required, chart series).
- When a step or dialog replaces the content, focus moves to the new content: `document.activeElement` is inside it, and is not `body`.
