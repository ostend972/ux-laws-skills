---
name: doherty-threshold
description: "Doherty threshold: keep the tempo between action and answer. Use when an action waits on a network or slow work, or when an interface feels slow."
---

# Doherty Threshold

People work in chains of actions, and each wait makes them rebuild the chain. Keep the **tempo**: acknowledge at once, then make the real result fast.

1. List every action that waits: submit, save, search, page change. Rank them by frequency × delay, chained actions first.
2. Acknowledge each at once: pressed state, disabled button with a label that says what is happening, or optimistic update.
3. Fill the remaining wait: a skeleton for content; past 10 s, real progress and a way to cancel. Announce the wait and its result to screen readers (`role="status"`).
4. For the frequent actions, shorten the real wait. A spinner only acknowledges.

**Test**, done when it passes on every screen of the flow: with the response delayed by 3 s, every action shows feedback within 200 ms that lasts until the result arrives. Without the delay, frequent actions show their real result in under 1 s. When nothing waits, the law is not in play.

**Trap**: an optimistic update needs a visible rollback. Payments and irreversible actions wait for the server and say so.

**Collision** with honesty: honesty wins. Waits are as short as the work, and progress shows work done.

When the user asks for the proof, or disputes a rule or a number here, read [EVIDENCE.md](EVIDENCE.md).
