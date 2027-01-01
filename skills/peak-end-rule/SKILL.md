---
name: peak-end-rule
description: "Peak-end rule: repair the worst moment and design the last one. Use when designing the end of a flow, or an error, cancellation or outage state."
---

# Peak-End Rule

People remember an experience largely by its most intense moment and its last one, and bad moments weigh more than good ones. Give every flow an **ending**.

1. Walk the flow and find its worst moment: an error, a wait, a surprise cost, a refusal. Repair it first.
2. Design the final state: what was done, the proof (number, amount, date), and the next step. End there: an upsell, a survey or a weaker bonus after it replaces the memory.
3. Give cancellation and failure an ending of the same care. An outage says what happened, when it should be back if that is known, and what the user can do meanwhile.
4. Break up runs of hard steps: a streak of them makes people more likely to quit.

**Test**, done when it passes on every screen of the flow: every exit of the flow lands on a designed state that confirms the outcome and gives the next step. A bare toast or a redirect to the start fails. Where the flow starts a commitment, leaving it takes the same channel and no more effort than joining.

**Trap**: a good ending softens a bad peak, and the repair is still due. Ordinary moments count as well: keep the middle of the flow sound.

**Collisions**

- With tempo (`doherty-threshold`): routine actions finish fast and quietly. Save the designed ending for the end of the user's main task.
- With honesty, honesty wins: leaving is as easy as joining, through the same channel, with no offer or guilt that delays it.

When the user asks for the proof, or disputes a rule or a number here, read [EVIDENCE.md](EVIDENCE.md).
