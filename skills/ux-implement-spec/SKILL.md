---
name: ux-implement-spec
description: "Implement the spec and tickets of a UX laws review in code, then run the review again."
disable-model-invocation: true
---

# UX Implement Spec

You have been provided a spec from `ux-to-spec`. It should have tickets from `ux-to-tickets` associated with it, describing how to implement the spec. If the user names no spec, take the latest one on the tracker and confirm it with them.

Adapted from `implement-spec` ([MIT](./LICENSE)).

The issue tracker should have been provided to you. If not, tell the user to run `/setup-ux-laws-review`.

The goal is the entire spec implemented on a single **integration branch**, with every ticket resolved the way the issue tracker closes work.

The tickets are not a list of steps. They are a **task graph** with blocking relationships between them. This means there is always a **frontier** of tickets which are ready to be grabbed. A ticket labelled `needs-info` waits for the user: ask for its missing facts at the start, all at once, and leave it out of the frontier until they answer.

Start every subagent with a fresh context window.

Communication to and from subagents should be sparse. Communicate primarily through **context pointers**: to the spec, tickets, research notes, and previous commits. Don't duplicate information already available via pointers. Give absolute paths: `.scratch/` is often untracked, so a worktree lacks it.

**Implementer subagents** should be run in the background where possible for maximum concurrency.

## Steps

1. Read the spec, the tickets and the review report they point to, to understand the task graph.

2. (optional) Use an **exploration subagent** to conduct any exploration required by the tickets - relevant codebase files or external documentation. Ensure the exploration subagent can save files - it should save its markdown notes in a directory outside the repo, accessible by all future subagents. This lets **implementer subagents** focus on implementation rather than exploration.

3. Create the integration branch. If the issue tracker closes work through PRs, or the user asks for one, open a draft PR after the first merge in step 5 (a branch with no commits ahead of main can't open one), marked as closing the spec and tickets.

4. Use a fresh **implementer subagent** for each ticket, each in its own worktree on its own branch. Each implementer subagent:
   - confirms its worktree is based on the integration branch before starting, and resets onto it if not;
   - calls the Skill tool with `tdd` to build the ticket, unless the project's own instructions set another rule for tests;
   - calls the Skill tool with each law the ticket names, so that the fix follows the whole law;
   - starts the app from its worktree on a free port of its own, and stops it at the end;
   - opens the changed screen in a real browser at phone and desktop width, measures every acceptance criterion, and saves an after screenshot in the review's run folder, outside its worktree;
   - merges the integration branch tip into its own branch before reporting done

5. Once an **implementer subagent** completes, merge its work to the integration branch with a **merger subagent**.

6. If this changes the **frontier** of available tickets, kick off more **implementer subagents** to work on the new tickets. This allows for maximum concurrency.

7. Once all tickets are complete, call the Skill tool with `code-review` on the integration branch. Fix all issues raised by the code review in a single fresh **implementer subagent**.

8. Call the Skill tool with `ux-laws-review` on the integration branch, with the flows or page the spec covers as its scope, in the mode of the first report, up to its report. Compare it with the first report: every entry the tickets settle must be gone. Fix the ones that remain, and the new ones the fixes caused, in one fresh **implementer subagent**, then observe those entries again. After that one round, report what still fails to the user and let them decide.

9. If a draft PR exists, mark it ready for review. Otherwise, resolve each ticket the way the issue tracker closes work, and report the integration branch. Leave a ticket open when its entry still fails. Show the user the new `report.html`, with the number of entries before and after. Merging the integration branch is the user's decision.

10. Clean up all **implementer subagent** worktrees.
