# Report Format

You write the findings once, in `report.json`. `scripts/report.mjs` (with `page.mjs` and `report.css` for the look) takes the pictures on the real page and draws `report.md` and `report.html`. Write for the user, in their language: "the refuse button", with the law's name only in `laws`.

Adapted from `improve-codebase-architecture` ([MIT](./LICENSE)).

## `report.json`

```json
{
  "site": "Example", "lang": "en", "date": "2027-01-31", "mode": "quick",
  "flows": [{ "name": "Order", "task": "buy one ticket", "steps": [{ "name": "home", "label": "Home" }] }],
  "batchWhy": "Entry 1 first: it stops every visitor on a slow phone.",
  "entries": [{
    "title": "Refusing is hidden",
    "level": 2, "step": "home", "screen": "Home, cookie banner", "element": "#refuse",
    "laws": ["Hick", "Accessibility"], "merges": ["choices-1", "access-3"],
    "observed": "The refuse link is 12 px high and 2.1:1, beside a 48 px button.",
    "fix": "Give both answers the same button.",
    "options": ["Two equal buttons", "No banner: drop the optional cookies"],
    "wins": ["Refusing takes one tap"],
    "before": { "step": "home", "width": "phone", "selector": "#refuse" },
    "after": [{ "selector": "#refuse", "style": "font-size:16px;padding:14px 20px;background:#1d4ed8;color:#fff" }]
  }],
  "views": [{ "step": "home", "says": "The accept button stands out first; refusing vanishes in both views.", "entries": [1] }],
  "verdicts": [{ "law": "Hick", "verdict": "fails", "why": "two answers, one visible" }],
  "minor": [], "outside": [], "dropped": [], "kept": []
}
```

- **Order** is the order of the report: the script numbers the entries, and draws the first batch by itself.
- `title`: the fault in plain words. `observed`: one or two sentences with the measurement. `fix`: one sentence. `options`: only when there are several, the recommended one first. `wins`: one to three, six words at most. `readInCode: true` when nobody could observe it.
- `verdicts`: the thirteen laws and accessibility, each `fails`, `holds`, `not in play` or `untested`; say "polish only" in `why` when it is. With several flows, one row per law and flow.
- `minor`: the small points, one line each. `outside`: a fault seen on a screen outside the scope.
- `views`: one row per step, from the **Views** section of `layout.md`, with a `label` in words, and `width` for desktop.
- The fixed words exist in English and French. For another language, give `labels` with the keys of `EN` in `report.mjs`.

## Before

`step` names a line of `steps.json`. `selector` is the faulty element: the script outlines it and crops around it. It takes an array when several elements share the fault.

Useful extras: `width` (`phone`, `desktop`, `narrow`, `tablet`), `screen: true` (the whole screen instead of a crop), `do`, `routes`, `cookies` and `storageState` (as in `steps.json`), `hide` (a selector to take out of the way, such as a banner), `focus: true` (shows the keyboard focus instead of the outline), `noJs: true` (the page before JavaScript), `textScale: 200` (larger text), `motion: true` with `wait` in ms (a page that moves by itself: the pictures ask for reduced motion otherwise).

A fault that no selector can show (a wait, an outage) takes `"before": { "file": "evidence/home-phone-data-refused.png" }`, and `afterFile`, on the entry, for its counterpart. An outage that only the code shows takes no picture: say so with `readInCode`.

## After

The fix, applied to the real page for the picture: a list of changes, each with a `selector` and one or more of `style`, `text`, `html`, `insert` (HTML added inside; `at` takes an `insertAdjacentHTML` position) and `remove: true`. Change only what the fix changes. A fact that only the user has (a price, a legal term) goes in as an empty dashed slot with its name.

Give an `after` to each entry of the first batch. In full mode, give one to each entry of levels 1 to 3.

Done when the script ends with no line under _TO FIX_, and you have looked at `report.html`, at each before and after: the outline is on the right element, and the after shows the fix.
