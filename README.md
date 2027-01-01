<p align="center">
  <img src="docs/images/en/hero.webp" alt="UX Laws Skills. Your site, tested against 13 UX laws. Then fixed." width="100%">
</p>

<p align="center"><b>English</b> · <a href="README.fr.md">Français</a></p>

<p align="center">
  <a href="#the-18-skills"><img alt="18 skills" src="https://shieldcn.dev/badge/skills-18-gray.svg?logo=lu:Package&amp;size=md&amp;color=d9f42a&amp;valueColor=0a0a0b&amp;labelTextColor=0a0a0b&amp;logoColor=0a0a0b"></a>
  <a href="#the-13-laws"><img alt="13 UX laws" src="https://shieldcn.dev/badge/UX_laws-13-gray.svg?logo=lu:Scale&amp;size=md&amp;color=0a0a0b&amp;valueColor=ffffff&amp;labelTextColor=ffffff&amp;logoColor=d9f42a"></a>
  <a href="#the-five-agents"><img alt="5 agents" src="https://shieldcn.dev/badge/agents-5-gray.svg?logo=lu:Bot&amp;size=md&amp;color=0a0a0b&amp;valueColor=ffffff&amp;labelTextColor=ffffff&amp;logoColor=d9f42a"></a>
  <a href="#the-report"><img alt="HTML report" src="https://shieldcn.dev/badge/report-HTML-gray.svg?logo=lu:FileText&amp;size=md&amp;color=0a0a0b&amp;valueColor=ffffff&amp;labelTextColor=ffffff&amp;logoColor=d9f42a"></a>
</p>

These skills give an AI agent (Claude Code, Codex and others) a method to **review the interface of a site**. The agent opens the site in a real browser, measures what it sees and shows each fault as a before/after. Then it writes the spec and the tickets, and builds the fixes.

<p align="center"><img src="docs/images/en/etapes.webp" alt="1. Set up, once per project. 2. Test: five agents, one report. 3. Choose: you make the call. 4. Fix: the tickets, then a new review." width="100%"></p>

## Get started

**1. Install the skills.**

```bash
npx skills@latest add ostend972/ux-laws-skills -g
```

**2. Set up your project.** Once per project, in your agent:

```text
/setup-ux-laws-review
```

**3. Run the review.**

```text
/ux-laws-review
```

It first asks what to review: the whole site, one flow or one page. To skip the question, say it up front: `/ux-laws-review the checkout page`.

<details>
<summary><b>What your machine needs</b></summary>

| Tool | Purpose | Required |
| --- | --- | --- |
| A browser the agent can drive, for example with [`@playwright/cli`](https://www.npmjs.com/package/@playwright/cli) | Open the site and measure | Yes |
| [`gh`](https://cli.github.com) or [`glab`](https://gitlab.com/gitlab-org/cli), signed in | Publish the tickets to GitHub or GitLab | No: tickets can be local files |
| `tdd` and `code-review`, from [mattpocock/skills](https://github.com/mattpocock/skills) | Build the fixes with `/ux-implement-spec` | For that step |
| `grilling`, from the same repository | Talk a fault through before you decide | No |

</details>

## How it works

<p align="center"><img src="docs/images/ordre.webp" alt="A messy cloud of points becomes a clean cube" width="100%"></p>

<details>
<summary><b>See the full diagram</b></summary>

```mermaid
%%{init: {"theme":"base","themeVariables":{"primaryColor":"#0a0a0b","primaryTextColor":"#f4f4f2","primaryBorderColor":"#6b6b6b","lineColor":"#8a8a8a","edgeLabelBackground":"#0a0a0b"}}}%%
flowchart TB
  A["/setup-ux-laws-review<br/>once per project"] --> B["/ux-laws-review<br/>whole site, one flow or one page"]
  B --> C["5 agents test the site<br/>in parallel"]
  C --> D["HTML report<br/>with before/after"]
  D --> E{"You choose<br/>what to fix"}
  E -->|keep| F["Accepted exception<br/>with its reason"]
  E -->|fix| G["ux-to-spec<br/>then ux-to-tickets"]
  G --> H["/ux-implement-spec<br/>one agent per ticket"]
  H --> I["New review"]
  I --> J["You decide to merge"]
  classDef you fill:#d9f42a,stroke:#d9f42a,color:#0a0a0b
  class E,J you
```

In yellow-green: the moments where you decide.

</details>

You run the three commands that start with `/`. The other steps follow on their own. The agent stops when a decision is yours: the scope, the faults to fix, the split into tickets and the merge.

The review **does not change your code**. Only `/ux-implement-spec` changes it, on a separate branch.

### What the setup asks

1. Where the tickets go: GitHub, GitLab, local files or another tool.
2. Which triage labels to use.
3. The important flows of the site, and the task of each one.
4. The users and their devices.
5. What must never be touched, such as a real payment or a real email.
6. The products your users already know.

It suggests an answer when it can find one in the code. It writes the result in `docs/agents/`, which you can edit by hand.

### Quick or full

| | Quick (default) | Full |
| --- | --- | --- |
| **When** | While you build | Before a release |
| **How to ask** | `/ux-laws-review` | `/ux-laws-review full` |
| **Faults** | Everything that blocks, deceives or slows. Polish gets one line each | Everything, polish included |
| **"After" pictures** | The first batch | Levels 1 to 3 |

A script first opens each page once. It measures sizes, contrasts, keyboard focus, loading and what moves by itself. The five agents then work from these measures. The script needs [Playwright](https://playwright.dev): `npm i -g @playwright/cli`.

### The five agents

<p align="center"><img src="docs/images/en/agents.webp" alt="Five busts: Choices, Layout, Actions, Journey, Input and access" width="100%"></p>

Each agent starts with a fresh context and has only a few laws to test. It looks at every step and every state (empty, error, end), at phone and desktop width.

| Agent | What it tests |
| --- | --- |
| **Choices** | Hick, Miller, Tesler |
| **Layout** | Grouping, Von Restorff, aesthetics, position, and the squint and notan views |
| **Actions** | Fitts, Doherty |
| **Journey** | Jakob, progress toward the goal, end of the flow |
| **Input and access** | Postel, and accessibility |

The main agent observes the most serious faults a second time itself. It removes those it cannot reproduce.

## The report

Each fault has an image of the real site, the fix drawn next to it, the measurement and the laws involved.

For example, on a test page: "The refusal is hidden". The button is grey 12 px text, with a contrast of 1.74:1. The fix shows two equal buttons.

Faults are ranked by the worst case for a user:

| Level | What it means |
| --- | --- |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/Blocks_or_misleads-red.svg?mode=dark"><img alt="Blocks or misleads" src="https://shieldcn.dev/badge/Blocks_or_misleads-red.svg?mode=light"></picture> | The task is impossible, the user is misled, or they cannot tell whether it is done |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/Loses_work-orange.svg?mode=dark"><img alt="Loses work" src="https://shieldcn.dev/badge/Loses_work-orange.svg?mode=light"></picture> | What the user typed is lost or damaged |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/Slows_down-blue.svg?mode=dark"><img alt="Slows down" src="https://shieldcn.dev/badge/Slows_down-blue.svg?mode=light"></picture> | The main task takes longer |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/Slows_the_rest-teal.svg?mode=dark"><img alt="Slows the rest" src="https://shieldcn.dev/badge/Slows_the_rest-teal.svg?mode=light"></picture> | Something beside the main task takes longer |
| <picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/Polish-grey.svg?mode=dark"><img alt="Polish" src="https://shieldcn.dev/badge/Polish-grey.svg?mode=light"></picture> | Only trust or finish is affected |

The report suggests a **first batch** of about five faults. When several fixes are possible, it shows them and you choose.

### Squint and notan

The report also shows each screen in three views. The **squint** is blurred: it shows what stands out first. The **notan** has only black, grey and white: it shows what remains without colour.

<p align="center"><img src="docs/images/en/vues.webp" alt="The same head in three views: real screen, blurred squint, notan in black, grey and white" width="100%"></p>

These views help you see. A fault enters the report only if a law or a measurement confirms it.

## The 13 laws

<p align="center"><img src="docs/images/lois.webp" alt="A finger touches a large button" width="100%"></p>

Each law is a separate skill. You can call one on its own while you design a screen: `/fitts-law`, for example.

<p align="center">
  <a href="skills/hicks-law/SKILL.md"><img src="docs/images/en/loi-hicks.webp" alt="hicks-law: Is there only one main action per screen?" width="49%"></a>
  <a href="skills/millers-law/SKILL.md"><img src="docs/images/en/loi-millers.webp" alt="millers-law: Must users remember something from one step to the next?" width="49%"></a>
  <a href="skills/teslers-law/SKILL.md"><img src="docs/images/en/loi-teslers.webp" alt="teslers-law: Can the system do this work for the user?" width="49%"></a>
  <a href="skills/grouping/SKILL.md"><img src="docs/images/en/loi-grouping.webp" alt="grouping: Is it clear at once what belongs together?" width="49%"></a>
  <a href="skills/von-restorff/SKILL.md"><img src="docs/images/en/loi-restorff.webp" alt="von-restorff: Is the right element the one that stands out?" width="49%"></a>
  <a href="skills/aesthetic-usability/SKILL.md"><img src="docs/images/en/loi-aesthetic.webp" alt="aesthetic-usability: Do spacing, sizes and colours follow a rule?" width="49%"></a>
  <a href="skills/serial-position/SKILL.md"><img src="docs/images/en/loi-serial.webp" alt="serial-position: Is the useful item first or last?" width="49%"></a>
  <a href="skills/fitts-law/SKILL.md"><img src="docs/images/en/loi-fitts.webp" alt="fitts-law: Are the touch targets large enough?" width="49%"></a>
  <a href="skills/doherty-threshold/SKILL.md"><img src="docs/images/en/loi-doherty.webp" alt="doherty-threshold: Does every action respond at once?" width="49%"></a>
  <a href="skills/jakobs-law/SKILL.md"><img src="docs/images/en/loi-jakobs.webp" alt="jakobs-law: Does the site work like the ones people know?" width="49%"></a>
  <a href="skills/goal-gradient/SKILL.md"><img src="docs/images/en/loi-goal.webp" alt="goal-gradient: Can users see what is done and what is left?" width="49%"></a>
  <a href="skills/peak-end-rule/SKILL.md"><img src="docs/images/en/loi-peak.webp" alt="peak-end-rule: Does the ending confirm the result?" width="49%"></a>
  <a href="skills/postels-law/SKILL.md"><img src="docs/images/en/loi-postels.webp" alt="postels-law: Does the field accept the normal ways to type?" width="49%"></a>
  <a href="skills/ux-laws-review/ACCESS.md"><img src="docs/images/en/loi-acces.webp" alt="accessibility: Do the keyboard, contrast and small screens work?" width="49%"></a>
</p>

Each skill contains rules, a **test** to pass and the known traps. An `EVIDENCE.md` file gives the sources and says when the evidence is weak.

Accessibility is not a law, but the review always tests it, with [its own list](skills/ux-laws-review/ACCESS.md). Click a card to read the skill.

## The 18 skills

The five skills of the chain complete the 13 laws:

<p align="center">
  <a href="skills/ux-laws-review/SKILL.md"><img src="docs/images/en/skill-review.webp" alt="ux-laws-review: Tests the site and writes the report. The main skill." width="100%"></a>
</p>

<p align="center">
  <a href="skills/setup-ux-laws-review/SKILL.md"><img src="docs/images/en/skill-setup.webp" alt="setup-ux-laws-review: Sets up the project. You run it once." width="49%"></a>
  <a href="skills/ux-to-spec/SKILL.md"><img src="docs/images/en/skill-spec.webp" alt="ux-to-spec: The agent writes the spec for the faults to fix." width="49%"></a>
  <a href="skills/ux-to-tickets/SKILL.md"><img src="docs/images/en/skill-tickets.webp" alt="ux-to-tickets: The agent splits the spec into tickets, with your approval." width="49%"></a>
  <a href="skills/ux-implement-spec/SKILL.md"><img src="docs/images/en/skill-implement.webp" alt="ux-implement-spec: Builds the tickets, then runs the review again. You run it." width="49%"></a>
</p>

## FAQ

<p align="center"><img src="docs/images/faq.webp" alt="A person and a robot talk to each other" width="100%"></p>

<details>
<summary><b>Where are the review files?</b></summary>

In your project, under `.scratch/ux-review/<date>-<scope>/`: `report.html` for you, `report.md` for the spec, the notes of each agent and the screenshots.

</details>

<details>
<summary><b>I disagree with a fault. What do I do?</b></summary>

Say that you keep it, and why. The agent adds it to the **accepted exceptions** in `docs/agents/ux-review.md`, and the next review no longer counts it as a failure. A fault that misleads the user or blocks access stays visible, marked as kept.

</details>

<details>
<summary><b>What if a piece of information is missing, such as a price?</b></summary>

The agent does not invent it. It leaves the space empty, notes it under "To confirm" and asks you. The ticket waits for your answer with the `needs-info` label.

</details>

<details>
<summary><b>Can I test a site when I do not have its code?</b></summary>

Yes. The review then stops at the report, with no spec or tickets.

</details>

<details>
<summary><b>How much does a review cost?</b></summary>

On a rich real home page, a quick review took about 10 minutes, twice in a row, and wrote about 90,000 tokens. The first version took about 90 minutes and 750,000 tokens on the same page, and the quick review still found all of its serious faults. A full review takes longer: it has not been timed since. The agent tells you the size before it starts. To spend less, choose one page or one flow.

</details>

<details>
<summary><b>How do I update the skills?</b></summary>

```bash
npx skills@latest update -g
```

If you use a clone linked to your skills folder, run `git pull` in that clone.

</details>

## Limits

<p align="center"><img src="docs/images/limites.webp" alt="A group of real users" width="100%"></p>

- The laws find likely faults. They do not replace a test with real users.
- The chain was tested on a sample page, up to the tickets. The review was also tested on a real home page. `/ux-implement-spec` has not been tested on a project yet.
- On a single page, the laws that need several steps are marked "not in play". Choose a flow to check them.

## Credits

- The five skills of the chain reuse parts of [mattpocock/skills](https://github.com/mattpocock/skills), under the MIT licence. Each folder concerned contains the licence.

Everything else is under the [MIT licence](LICENSE).
