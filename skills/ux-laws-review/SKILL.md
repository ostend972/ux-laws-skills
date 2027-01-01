---
name: ux-laws-review
description: "UX laws review: test a rendered site against thirteen UX laws and accessibility, with parallel reviewers, then turn the findings into a spec and tickets. Use when the user wants an existing screen, flow or site checked against the UX laws."
---

# UX Laws Review

Run every law's **test** on the rendered site and report what fails. The laws are split between **parallel reviewers**, each a sub-agent with a fresh context window, so that each law gets full attention. The review leaves the code as it is, and every finding rests on something observed.

The issue tracker, triage label vocabulary and UX review profile (`docs/agents/ux-review.md`) should have been provided to you. If not, tell the user to run `/setup-ux-laws-review`, and carry on to the report without them: only the spec and tickets need them.

## Modes

- **Quick** is the default: the shared measures carry the review, levels 1 to 4 become entries, and polish gets one line each.
- **Full** is for a release, or when the user asks for it ("full", "everything", "before launch"): every state by hand, polish included.

Both run every law and check every serious finding.

## 1. Frame the flows

Settle the **scope** first. When the request already names it (a page, a flow, "everything", or the scope of a re-run), take it. Otherwise ask one question and wait for the answer: "Do you want to review the whole site, or one specific page or flow?" Offer the whole site, then each flow and page of the profile by name (with no profile, those you find in the navigation or the routes).

- **Whole site**: every flow in the profile, or every flow you find when there is no profile.
- **One flow**: that flow, from entry to end.
- **One page**: a flow of one step, with all its states. Open what comes before and after it for context only. A law that needs several steps is _not in play_.

For each flow in scope, write one line each: who the user is, the **one task** they came for, and the steps from entry to end. Use the prompt, the profile and the code; ask only if a task itself is ambiguous.

Start the app (in its production build when it has one, since a development server adds its own delays), and create the run folder `.scratch/ux-review/<date>-<scope>/` (with no repo, a temporary folder). Write the frame there as `frame.md`.

List every step with its loading, empty, error and final states. Then find in the code, for each step, the two states that hide from a browser test, and write what the user gets, with the file and line:

- **Server down**: what shows when the server behind the page, or its API, does not answer. Follow the code to the exact page and words.
- **Known visitor**: what differs for a user who is signed in or came before, and what shows while the page finds out.

A state the flow needs and lacks is listed as _missing_; one it does not need, as _n/a_.

Then **measure once** for everyone: write `steps.json` and run `scripts/measure.mjs`, as [EVIDENCE.md](EVIDENCE.md) says. Open `evidence.md`: a step that landed on another address, or a line _NOT MEASURED_, is fixed in `steps.json` and measured again.

Tell the user the **mode** and the **cost** before you send anyone: the number of flows and rounds, and the yardstick for one rich page: 10 to 30 minutes in quick mode, about 90 in full. Say that a full review exists. Carry on after a single round; with more than one, wait for their go-ahead.

Done when every step has its six states and its evidence, and the user has read the cost.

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

Write the brief once, as `brief.md` in the run folder, and point each prompt to it. Each prompt holds the paths of `frame.md`, `evidence/evidence.md` and the profile, the URL, the reviewer's skills (and the full path of `VIEWS.md` or `ACCESS.md` for the reviewer that has it), and the brief with the paragraph of the mode. Ask **Actions** to judge the lines on loading, JavaScript and held data:

> Invoke each of your skills and run its test on the flows, at phone and desktop width. **Start from `evidence.md` and its pictures**: they hold the measures of every step, taken a moment ago in a real browser. Take a number from there as it is. `frame.md` holds what the code says of a server down and of a known visitor: judge those states too. Open a browser of your own (a separate session) for what the evidence leaves out: several actions in a row, typed text, a flow to walk, a doubt. `import { launch, context, open } from "file:///<skill folder>/scripts/browser.mjs"` gives you one in three lines; `context(browser, step, "phone", { motion: true })` lets the page move, since reduced motion is the default. Read the code when it settles a question faster, above all to learn what the user sees when the server fails. Use your own test data, and stop before anything the profile puts off limits. Give each law a verdict per flow: _fails_, _holds_, _not in play_, or _untested_ with the reason. One failing element is enough for _fails_, and so is a broken step or collision rule, or a _missing_ state that the law needs; except when the profile lists it as an accepted exception whose reason still holds. Report what you see even when another law may own it: the lead merges duplicates. When only polish fails a law, write _fails (polish)_. Write `<reviewer>.md` in the run folder: the verdicts, then each failure, numbered `<reviewer>-1` and up, with its screen, element (a CSS selector), law, measurement, and fix. Look first for a fix that removes the cause, then for one that adds to the page; when several would work, give each as an option. Change no code. Return the path and a summary under 150 words.

> **Quick**: write in full what stops, deceives or slows a user, and every miss of an accessibility norm. Give polish one line: element, measurement. Two browser scripts are usually enough; write the file within ten minutes.

> **Full**: cover every step and state, and write every failure in full.

Done when all five files exist. Send a reviewer that failed again once, then mark its laws _untested_.

## 3. Collect the verdicts

Read the five files. Done when every flow has thirteen verdicts and an accessibility verdict, and every failure cites a measurement, a screenshot or a line of code.

## 4. Report

Check the findings before you keep them: observe every level 1 and 2 finding again yourself, and every other one that rests on a reviewer's word alone. A line of `evidence.md` counts as observed once its picture or its element agrees. Put those checks in one script. Drop what you can't reproduce, mark _read in code_ what only the code shows, and correct a verdict that the law's own text contradicts. Then write `report.json` in the run folder, as [HTML-REPORT.md](HTML-REPORT.md) says, with one entry per **cause**: screen, element, laws, the findings it merges, what was observed, fix. Faults of one component that one change would cure are one entry, and a fault that another entry's fix removes is a line inside that entry. Polish shares a single entry, one row each. In quick mode, entries stop at level 4, and each level 5 fault is one line in `minor`. A fault on a screen outside the scope goes in `outside`. Done when every _fails_ verdict appears in an entry, in `minor`, or in `dropped`, and every line of `evidence.md` that names a fault does too. Where two fixes pull the same element in different directions, settle it with the collision rule in the law's skill.

Keep the reviewers' **options**: an entry with more than one workable fix lists them all, the one you recommend first, and names what decides between them. An option is a choice the user can see on the screen; how to code it belongs to the implementer. An option that reverses a past decision of the owner stays in, with that decision beside it.

Order the entries by the worst case a real user meets:

1. Blocks the task for anyone (a keyboard user included), or leaves the user with a false belief that costs them: money, data, consent, or giving up a task that was possible. Content the task needs that never appears in a state some users meet (no JavaScript, a server down) blocks them. A label that leads somewhere unexpected costs a detour: level 3, wherever it sits.
2. Loses or corrupts the user's work, or undoes a choice they made.
3. Slows the **one task**: the fault sits on a step, element or state the task passes through, for any user, keyboard and touch included.
4. Slows something beside the task: a secondary link, another state, another errand.
5. Costs trust or polish only, or misses a comfort target while it meets the norm (`fitts-law`).

Within a level, the entry that more users meet comes first: every user, then one device or input method, then one rare state. On a tie, the smaller fix comes first.

Name the **first batch**: the first five entries in this order, or every level 1 and 2 entry when there are more.

Build the two reports with `node <skill folder>/scripts/report.mjs <run folder>`: `report.md`, the source for the spec, and `report.html` for the user, with the before and after pictures. Open it for them (`start <path>` on Windows, `open <path>` on macOS, `xdg-open <path>` on Linux) and tell them the absolute path. Sum it up by cause: the number of entries per level, then the first batch. The law verdicts stay in the report's table, since one small fault fails a whole law. Answer a question asked during the review the same way, and say which findings you have not checked yet.

## 5. Spec and tickets

Ask the user: "Do you want to fix the first batch, or other entries or small points?" In the same message, ask for their choice on each of those entries that has options. When they want to discuss an entry first, call the Skill tool with `grilling` on it. Write each entry's `decision` (`fix`, `kept` or `open`) in `report.json`, build the reports again, then:

1. **Keep**: add each failure the user keeps to **Accepted exceptions** in the profile, with the laws, the reason and the date. An entry that deceives the user or fails an access check stays in every later report, marked _kept by the user_.
2. **Fix**: invoke `ux-to-spec` with the entries to fix and the option chosen for each, then `ux-to-tickets` with the spec it published.

Stop the app you started. Done when every entry is settled by a ticket, an accepted exception, or marked _open_. Then tell the user to run `/ux-implement-spec`, which builds the tickets and runs this review again: the site is clean when nothing fails beyond the accepted exceptions.
