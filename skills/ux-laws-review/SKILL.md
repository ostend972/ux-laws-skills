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

Done when the app opens and every step is listed with its loading, empty, error and final states. A state the flow needs and lacks is listed as _missing_; one it does not need, as _n/a_.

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

> Invoke each of your skills and run its test on every step and state of every flow, in a real browser of your own (a separate session), at phone and desktop width. Use your own test data, and stop before anything the profile puts off limits. Give each law a verdict per flow: _fails_, _holds_, _not in play_, or _untested_ with the reason. One failing element is enough for _fails_, and so is a broken step or collision rule, or a _missing_ state that the law needs; except when the profile lists it as an accepted exception whose reason still holds. Report what you see even when another law may own it: the lead merges duplicates. Write `<reviewer>.md` in the run folder, with your screenshots beside it: the verdicts, then each failure with its screen, element, law, measurement or screenshot, and fix. Change no code. Return the path and a summary under 200 words.

Done when all five files exist. Send a reviewer that failed again once, then mark its laws _untested_.

## 3. Collect the verdicts

Read the five files. Done when every flow has thirteen verdicts and an accessibility verdict, and every failure cites a measurement, a screenshot or a line of code.

## 4. Report

Check the findings before you keep them: observe every level 1 and 2 finding again yourself, drop what you can't reproduce, and correct a verdict that the law's own text contradicts. Then write `report.md` in the run folder, with one numbered entry per fix, merging what several reviewers saw of the same fault: screen, element, laws, what was observed, fix. Done when every _fails_ verdict appears in an entry or is named as dropped. Where two fixes pull the same element in different directions, settle it with the collision rule in the law's skill.

Order the entries by the worst case a real user meets:

1. Blocks the task for anyone (a keyboard user included), deceives the user, or leaves the outcome unknown.
2. Loses or corrupts the user's work.
3. Slows the task.
4. Costs trust or polish only.

Within a level, the entry that more users meet comes first: every user, then one device or input method, then one rare state.

Close with one line for the laws that hold, are not in play, or are untested, and one for the accepted exceptions.

`report.md` is the source for the spec. For the user, draw it as `report.html` beside it, with a before/after picture for each entry and the squint and notan views of each screen: follow [HTML-REPORT.md](HTML-REPORT.md). Open it for them (`start <path>` on Windows, `open <path>` on macOS, `xdg-open <path>` on Linux) and tell them the absolute path.

## 5. Spec and tickets

Ask the user: "Which of these do you want to fix?" When they want to discuss an entry first, call the Skill tool with `grilling` on it. Mark each entry _fix_, _kept_ or _open_ in both reports, then:

1. **Keep**: add each failure the user keeps to **Accepted exceptions** in the profile, with the laws, the reason and the date. An entry that deceives the user or fails an access check stays in every later report, marked _kept by the user_.
2. **Fix**: invoke `ux-to-spec` with the entries to fix, then `ux-to-tickets` with the spec it published.

Stop the app you started. Done when every entry is settled by a ticket, an accepted exception, or marked _open_. Then tell the user to run `/ux-implement-spec`, which builds the tickets and runs this review again: the site is clean when nothing fails beyond the accepted exceptions.
