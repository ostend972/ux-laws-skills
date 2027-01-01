---
name: teslers-law
description: "Tesler's law: let the system carry the complexity. Use when deciding what to automate, prefill, hide or ask, or when a simplification removed something users need."
---

# Tesler's Law

Every task has a core of complexity that cannot be removed. Someone **carries** it: the system or the user.

1. List what the flow asks of the user: each field, setting, conversion and decision.
2. Delete first. A low-value feature takes its complexity away with it.
3. For each item left, move it to the system: infer it, prefill it, remember it, or compute it. Keep with the user only what they alone know or must decide.
4. Show advanced controls when they become relevant, with guidance in place.
5. Give every automation a failure path: what it did, how to correct it, how to take over.

**Test**, done when it passes on every screen of the flow: for each thing still asked, you can say why the system cannot know it. Every prefilled or automatic value can be seen and changed.

**Traps**

- Hiding a control can create a sequence to learn; one more visible button may be simpler to use.
- Experts need the power: cut the clutter and keep the capability.

**Collisions**

- With honesty, honesty wins: consents, paid extras and the less private option start unselected.
- With choices (`hicks-law`): remove the decisions the system can take, and keep visible the ones that are really the user's.

When the user asks for the proof, or disputes a rule or a number here, read [EVIDENCE.md](EVIDENCE.md).
