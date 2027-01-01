---
name: ux-laws-review
description: "UX laws review: test a rendered site against thirteen UX laws and accessibility, with parallel reviewers, then turn the findings into a spec and tickets. Use when the user wants an existing screen, flow or site checked against the UX laws."
---

# UX Laws Review

Run every law's **test** on the rendered site and report what fails. The laws are split between **parallel reviewers**, each a sub-agent with a fresh context window, so that each law gets full attention. The review leaves the code as it is, and every finding rests on something observed.

The issue tracker, triage label vocabulary and UX review profile (`docs/agents/ux-review.md`) should have been provided to you. If not, tell the user to run `/setup-ux-laws-review`. A site with no repo is reviewed without them, and ends at the report.

## 1. Frame the flows

Settle the **scope** first. When the request already names it (a page, a flow, "everything", or the scope of a re-run), take it. Otherwise ask one question and wait for the answer: "Do you want to review the whole site, or one specific page or flow?" Offer the whole site, then each flow and page of the profile by name (with no profile, those you find in the navigation or the routes).

- **Whole site**: every flow in the profile, or every flow you find when there is no profile.
- **One flow**: that flow, from entry to end.
- **One page**: a flow of one step, with all its states. Open what comes before and after it for context only. A law that needs several steps is _not in play_.

For each flow in scope, write one line each: who the user is, the **one task** they came for, and the steps from entry to end. Use the prompt, the profile and the code; ask only if a task itself is ambiguous.

Start the app, and create the run folder `.scratch/ux-review/<date>-<scope>/` (with no repo, a temporary folder). Write the frame there as `frame.md`.

List every step with its loading, empty, error and final states. A state the flow needs and lacks is listed as _missing_; one it does not need, as _n/a_.

Tell the user the **cost** before you send anyone: the number of flows and rounds, and the yardstick (one rich page took about 90 minutes and 750,000 output tokens). Carry on after a single round; with more than one, wait for their go-ahead.

Done when the app opens, every step has its four states, and the user has read the cost.

## 2. Send the reviewers

Issue all five sub-agent calls together, in the foreground:

| Reviewer | Skills |
| --- | --- |
| **Choices** | `hicks-law`, `millers-law`, `teslers-law` |
| **Layout** | `grouping`, `von-restorff`, `aesthetic-usability`, `serial-position`, and [VIEWS.md](VIEWS.md) |
| **Actions** | `fitts-law`, `doherty-threshold` |
| **Journey** | `jakobs-law`, `goal-gradient`, `peak-end-rule` |
| **Input and access** | `postels-law`, and [ACCESS.md](ACCESS.md) |

With more than three flows, send one round per three flows. Without sub-agents, play the five reviewers yourself, one after the other.

Each prompt holds the paths of `frame.md` and the profile, the URL, the reviewer's skills (and the full path of `VIEWS.md` or `ACCESS.md` for the reviewer that has it), and this brief:

> Invoke each of your skills and run its test on every step and state of every flow, in a real browser of your own (a separate session), at phone and desktop width. Use your own test data, and stop before anything the profile puts off limits. Give each law a verdict per flow: _fails_, _holds_, _not in play_, or _untested_ with the reason. One failing element is enough for _fails_, and so is a broken step or collision rule, or a _missing_ state that the law needs; except when the profile lists it as an accepted exception whose reason still holds. Report what you see even when another law may own it: the lead merges duplicates. Write `<reviewer>.md` in the run folder, with your screenshots beside it: the verdicts, then each failure, numbered `<reviewer>-1` and up, with its screen, element, law, measurement or screenshot, and fix. Look first for a fix that removes the cause, then for one that adds to the page; when several would work, give each as an option. Measure with scripts, and save a screenshot only as proof: one per failure (three for a fault that unfolds over time), beside the one per screen and its views where your instructions ask for them. Change no code. Return the path and a summary under 200 words.

Done when all five files exist. Send a reviewer that failed again once, then mark its laws _untested_.

## 3. Collect the verdicts

Read the five files. Done when every flow has thirteen verdicts and an accessibility verdict, and every failure cites a measurement, a screenshot or a line of code.

## 4. Report

Check the findings before you keep them: observe every level 1 and 2 finding again yourself, drop what you can't reproduce, mark _read in code_ what only the code shows, and correct a verdict that the law's own text contradicts. Then write `report.md` in the run folder, with one numbered entry per **cause**: screen, element, laws, the findings it merges, what was observed, fix. Faults of one component that one change would cure are one entry, and a fault that another entry's fix removes is a line inside that entry. Polish shares a single entry, one row each. Done when every _fails_ verdict appears in an entry or is named as dropped. Where two fixes pull the same element in different directions, settle it with the collision rule in the law's skill.

Keep the reviewers' **options**: an entry with more than one workable fix lists them all, the one you recommend first, and names what decides between them. An option is a choice the user can see on the screen; how to code it belongs to the implementer. An option that reverses a past decision of the owner stays in, with that decision beside it.

Order the entries by the worst case a real user meets:

1. Blocks the task for anyone (a keyboard user included), or leaves the user with a false belief that costs them: money, data, consent, or giving up a task that was possible. A label that leads somewhere unexpected costs a detour: level 3 or 4.
2. Loses or corrupts the user's work, or undoes a choice they made.
3. Slows the **one task**: the fault sits on a step, element or state the task passes through, for any user, keyboard and touch included.
4. Slows something beside the task: a secondary link, another state, another errand.
5. Costs trust or polish only, or misses a comfort target while it meets the norm (`fitts-law`).

Within a level, the entry that more users meet comes first: every user, then one device or input method, then one rare state. On a tie, the smaller fix comes first.

Name the **first batch**: the first five entries in this order, or every level 1 and 2 entry when there are more.

Close with one line for the laws that hold, are not in play, or are untested, and one for the accepted exceptions.

`report.md` is the source for the spec. For the user, draw it as `report.html` beside it, with before/after pictures and the squint and notan views of each screen: follow [HTML-REPORT.md](HTML-REPORT.md). Open it for them (`start <path>` on Windows, `open <path>` on macOS, `xdg-open <path>` on Linux) and tell them the absolute path. Sum it up by cause: the number of entries per level (for polish, the number of rows), then the first batch. The law verdicts stay in the report's table, since one small fault fails a whole law. Answer a question asked during the review the same way, and say which findings you have not checked yet.

## 5. Spec and tickets

Ask the user: "Do you want to fix the first batch, or other entries?" In the same message, ask for their choice on each of those entries that has options. When they want to discuss an entry first, call the Skill tool with `grilling` on it. Mark each entry _fix_, _kept_ or _open_ in both reports, then:

1. **Keep**: add each failure the user keeps to **Accepted exceptions** in the profile, with the laws, the reason and the date. An entry that deceives the user or fails an access check stays in every later report, marked _kept by the user_.
2. **Fix**: invoke `ux-to-spec` with the entries to fix and the option chosen for each, then `ux-to-tickets` with the spec it published.

Stop the app you started. Done when every entry is settled by a ticket, an accepted exception, or marked _open_. Then tell the user to run `/ux-implement-spec`, which builds the tickets and runs this review again: the site is clean when nothing fails beyond the accepted exceptions.
