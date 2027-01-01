---
name: postels-law
description: "Postel's law: liberal in what people type, strict in what is stored. Use when building an input, validation or import, or a layout for unpredictable content."
---

# Postel's Law

Be **liberal** in what you accept from people and **strict** in what you store and send.

1. Ask for less: remove every field the task can finish without.
2. Give each field a visible label, and the matching `autocomplete` token when it asks about the user. Let people paste, password managers fill, and a one-time code go in one field.
3. For each remaining field, list the ways people really write it: phone with spaces or a prefix, `1 250,50`, a date as `3/4` or "tomorrow", a name in any script.
4. Accept them all as typed, then convert in code to one canonical value.
5. Show the value you understood. Where day and month could swap, or money is involved, ask for confirmation.
6. Raise an error only when the value cannot be read or falls out of bounds. Keep what was typed. Beside the field, say in text what is wrong and show one accepted example.
7. Make the layout liberal too: missing, very short, very long and very numerous values, and right-to-left text.

**Test**, done when it passes on every screen of the flow: paste five real-world variants into each field. Each one is stored as the same canonical value (free text such as a name stays as typed), or gets an error that shows how to fix it, with the input kept. Text at twice its normal length breaks nothing.

**Traps**

- Liberal input is still untrusted: validate and escape it on the server.
- Silent guessing corrupts data. Stripping characters can change an amount, hence step 5.
- Between machines, tolerance turns bugs into standards. Keep APIs strict and their errors explicit.

When the user asks for the proof, or disputes a rule or a number here, read [EVIDENCE.md](EVIDENCE.md).
