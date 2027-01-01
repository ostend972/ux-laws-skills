---
name: hicks-law
description: "Hick's law: cut the choices a user must weigh at once. Use when a screen has competing actions or too many options."
---

# Hick's Law

Decision time grows with the number and complexity of the **choices** a user must compare. Cut options that are hard to tell apart before you cut options that are many.

1. Name the one decision this screen asks for.
2. Make its action the screen's one primary action.
3. Organise before you remove: sort the options and group them under named categories.
4. Mark one option as recommended when the user has no basis to choose, and say why it fits.
5. Give each remaining choice one of three fates: a sensible default, a later step, or a disclosure.
6. For new users, introduce features as they become useful.

**Test**, done when it passes on every screen of the flow: in a static screenshot, exactly one action reads as primary. On a final state the outcome leads, and one action at most is primary.

**Traps**

- The law covers choices the user must weigh. Finding a known item (a country) is search: order the list, add a filter when it is long, and keep every option.
- A chain of tiny choices costs more than one clear screen.
- Simplifying can turn labels abstract. Keep words that predict the result.

**Collisions**

- With reach (`fitts-law`): hiding an option adds a click. Hide the rare ones; keep the frequent ones visible and large.
- With momentum (`goal-gradient`): split a form when its steps are separate decisions. Keep a short form on one screen.
- With honesty, honesty wins: a consent, refusal or cancellation has two equal actions, none primary or recommended, and passes the test that way.

When the user asks for the proof, or disputes a rule or a number here, read [EVIDENCE.md](EVIDENCE.md).
