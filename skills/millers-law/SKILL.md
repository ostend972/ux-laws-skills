---
name: millers-law
description: "Miller's law: spare the user's working memory. Use when a flow makes users remember something, or shows or asks for a long number or code."
---

# Miller's Law

Working memory holds only a few **chunks** at once. The interface remembers, so the user does not.

1. Format long strings in chunks: `4242 4242 4242 4242`. Split where the user already splits (country code, area code). `postels-law` covers how to accept them.
2. Carry information forward: a step that depends on an earlier fact shows that fact. Active filters, sort order and cart count stay visible throughout.
3. After an interruption, restore the place, the input and what was done last. Where a time limit is unavoidable, announce it at the start and let the user extend it.

**Test**, done when it passes on every screen of the flow: no step needs a fact that is visible only on an earlier step, or asks again for one already given. Signing in works by paste and by password manager. Where memory is unavoidable, it is 3 facts at most.

**Trap**: "7 ± 2" measures recall. Visible items are recognised, so size a menu by `hicks-law` and keep this law for what users must hold in mind.

When the user asks for the proof, or disputes a rule or a number here, read [EVIDENCE.md](EVIDENCE.md).
