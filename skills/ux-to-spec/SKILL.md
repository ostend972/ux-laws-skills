---
name: ux-to-spec
description: "Turn a UX laws review into a spec and publish it to the project issue tracker. Use when a /ux-laws-review report has entries the user approved for fixing."
---

# UX To Spec

This skill takes a `/ux-laws-review` report, the entries the user approved, and codebase understanding, and produces a spec. Do NOT interview the user; just synthesize what you already know. A fact only the user has (a price, a legal term, a business rule) stays blank in the spec and goes under **To confirm**.

Adapted from `to-spec` ([MIT](./LICENSE)).

The issue tracker and triage label vocabulary should have been provided to you. If not, tell the user to run `/setup-ux-laws-review`.

## Process

1. Read the report, then explore the repo to understand the current state of the codebase, if you haven't already. Use the project's domain glossary vocabulary throughout the spec, and respect any ADRs in the area you're touching.

2. Sketch out the seams at which you're going to test the feature. Existing seams should be preferred to new ones. Use the highest seam possible. If new seams are needed, propose them at the highest point you can. The fewer seams across the codebase, the better - the ideal number is one. For a UX fix the seam is the rendered page: drive it as a user does, and check it with the tests the law skills define.

3. Write the spec using the template below, then publish it to the project issue tracker. Apply the `ready-for-agent` triage label - no need for additional triage. With a local tracker, the feature slug is `ux-<scope>`, after the run folder.

<spec-template>

## Problem Statement

The problem that the user is facing, from the user's perspective.

## Solution

The solution to the problem, from the user's perspective.

## User Stories

A numbered list of user stories. Each user story should be in the format of:

1. As an <actor>, I want a <feature>, so that <benefit>

<user-story-example>
1. As a mobile bank customer, I want to see balance on my accounts, so that I can make better informed decisions about my spending
</user-story-example>

One story per approved entry, ending with the entry's number. Add a second only when the entry serves two kinds of user.

## Implementation Decisions

A list of implementation decisions that were made. This can include:

- The modules that will be built/modified
- The interfaces of those modules that will be modified
- Technical clarifications from the developer
- Architectural decisions
- Schema changes
- API contracts
- Specific interactions
- Collisions between laws, and the rule that settled each

Do NOT include specific file paths or code snippets. They may end up being outdated very quickly.

Exception: if a prototype produced a snippet that encodes a decision more precisely than prose can (state machine, reducer, schema, type shape), inline it within the relevant decision and note briefly that it came from a prototype. Trim to the decision-rich parts, not a working demo, just the important bits.

## Testing Decisions

A list of testing decisions that were made. Include:

- A description of what makes a good test (only test external behavior, not implementation details)
- For each approved entry, the failed law test or access check that must now pass, with the value measured in the review
- Prior art for the tests (i.e. similar types of tests in the codebase)

## To confirm

Each fact the user must supply, and the entries that wait for it.

## Out of Scope

The entries left _open_, and the accepted exceptions with their reasons.

## Further Notes

A pointer to the review report, and any further notes.

</spec-template>
