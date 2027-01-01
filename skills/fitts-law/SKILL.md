---
name: fitts-law
description: "Fitts's law: make targets large, close and safe to hit. Use when sizing or placing anything users click or tap."
---

# Fitts's Law

Time to hit a target grows with its distance and shrinks with its size. Design for **reach**.

1. Place each action next to what it acts on.
2. Make the whole row, card or label the target. Padding helps even when it is invisible. Make the bounds visible too, so that people know where they can aim.
3. On touch, put the main content and the actions on it in the centre of the screen, where people look and tap most precisely. Navigation and one persistent main action keep the platform's fixed bar (`jakobs-law`). Edge and corner targets are larger than central ones.
4. Move each destructive action away from the frequent ones, and prefer undo to a confirmation dialog.

**Test**, done when it passes on every screen of the flow: measured on the rendered page in CSS px, by the smaller side: touch hit areas are at least 44 × 44. Every other target is at least 24 × 24, or a 24 px circle centred on it meets no other target and no other small target's circle. Links inside a sentence are exempt. Separate touch buttons sit at least 8 px apart; full-width rows, tabs, segments and calendar days may touch. No destructive action is the immediate neighbour of a frequent one.

For each target that fails, name the bar it misses. The **norm** is 24 px or its circle (WCAG 2.2 AA), on touch too. **Comfort** is 44 px and the 8 px gap on touch: a target that misses comfort alone is a refinement.

**Traps**

- Measure the clickable element; the icon inside it is often smaller or larger.
- The easy-to-hit screen edge belongs to the mouse, at the real edge of the display. On touch, do not count on it: studies disagree about targets at the edge.

When the user asks for the proof, or disputes a rule or a number here, read [EVIDENCE.md](EVIDENCE.md).
