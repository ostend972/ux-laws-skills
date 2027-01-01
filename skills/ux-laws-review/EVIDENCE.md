# Evidence

`scripts/measure.mjs` opens every step once, in a real browser, and writes what all the reviewers need in `evidence/`: `evidence.md` (the facts), `evidence.json` (the full lists) and the pictures. One page takes about 40 seconds.

```
node <skill folder>/scripts/measure.mjs <run folder>
```

It finds Playwright in the project or in the global npm folder, and uses the Chrome or Edge of the machine when Playwright has no browser of its own. When it finds no Playwright, install it: `npm i -g @playwright/cli`.

## `steps.json`

Write it in the run folder: one object per step, then one per state worth a picture (a selected tab, an open menu, an error).

```json
[
  { "name": "home", "url": "http://localhost:3000/", "locale": "en-GB" },
  { "name": "home-menu", "state": "menu open", "url": "http://localhost:3000/", "do": [{ "click": "button[aria-label=Menu]" }] },
  { "name": "pay-refused", "state": "card refused", "url": "http://localhost:3000/pay", "storageState": "auth.json",
    "routes": [{ "url": "**/api/pay", "status": 402, "json": { "error": "refused" } }],
    "do": [{ "fill": "#card", "with": "4000 0000 0000 0002" }, { "click": "text=Pay", "wait": 800 }] }
]
```

- `name`: short, unique, fit for a file name. `state`: set it on a state of another step, which then gets the still checks only.
- `widths`: `["phone"]` or `["desktop"]` when the state exists at one width only.
- `do`: actions after the page opens: `click`, `fill` with `with`, `press`, and `wait` in ms.
- `routes`: an address to answer yourself (`status`, `json`), to slow (`delay` in ms) or to cut (`abort`).
- `cookies`, `storageState`: a visitor who is signed in, or who has closed the cookie banner.

The script itself holds and refuses the data that the browser asks for, so those two states need no line.

## What it measures

| At phone and desktop width, for every step and state | For every step |
| --- | --- |
| First screen, whole page, squint and notan | 320 px and 768 px: sideways scroll, overlaps, cut text |
| Filled controls: size, place, contrast with what is around them | Text at 200 % on a phone: what leaves the screen |
| | Keyboard: order, focus that can't be seen, focus that is covered |
| Targets under the norm, and under comfort | 12 s left alone: what changes by itself, and whether it undoes a choice |
| Text contrast, overlaps, cut text, page errors | Slow phone: when the heading can be read; text shown without JavaScript |
| Parts that stay on screen, labels that share a destination | Data held 3 s, then refused |
| Headings, navigation, fields, font sizes, heights, left edges | Main link held 3 s: does the screen answer? |

It leaves to the reviewers what takes judgement or several actions: typing in fields, walking a flow, a server failure, what the words promise.
