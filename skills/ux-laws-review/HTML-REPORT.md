# HTML Report Format

`report.html` shows the entries of `report.md` to the user: same numbers, same facts, in the user's language. It sits in the run folder, so its images load by relative path. Tailwind and Mermaid come from CDNs; the rest of the page is static.

Adapted from `improve-codebase-architecture` ([MIT](./LICENSE)).

## Scaffold

```html
<!doctype html>
<html lang="{{user's language}}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>UX review: {{site}}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script type="module">
      import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs";
      mermaid.initialize({ startOnLoad: true, theme: "neutral" });
    </script>
  </head>
  <body class="bg-stone-50 text-slate-900 font-sans">
    <main class="max-w-5xl mx-auto px-6 py-12 space-y-12">
      <header>...</header>
      <section id="top-recommendation">...</section>
      <section id="entries" class="space-y-10">...</section>
      <section id="views">...</section>
      <section id="verdicts">...</section>
    </main>
  </body>
</html>
```

## Header

Site, flows, date, and the number of entries per level. Under it, one Mermaid `flowchart LR` per flow: one node per step, holding the step's name and its entry numbers, red when it has a level 1 entry. Give the diagram a minimum width and let it scroll sideways on a phone. No introduction paragraph.

## Top recommendation

One larger card: the **first batch** of `report.md`, one line per entry with its number, its fault and an anchor link to its card. The entry to fix first leads, with one sentence on why.

## Entry card

The pictures carry the weight. Each entry is one `<article id="entry-N">`, in the order of `report.md`:

- **Title**: number, then the fault in plain words ("3. Refusing is hidden").
- **Badge row**: the level in words (1 = red, 2 = amber, 3 = blue, 4 = slate, 5 = stone), the laws, the screen by its visible title, and the decision once the user has made it.
- **Before / After**: the centrepiece. Two columns, stacked on a phone.
  - **Before**: a screenshot of the real page at phone width, or at the width where the fault shows. Outline the faulty element in red by injecting `outline: 3px solid #dc2626; outline-offset: 4px` before the capture, and crop to that element and its surroundings. An element as wide as the screen takes `outline-offset: -3px`, so the outline stays in view.
  - **After**: the same crop with the fix, drawn in HTML with the site's own colours, font and words. Keep every other element of the crop: a field missing from the picture reads as a field removed. A fact that only the user has (a price, a legal term) is drawn as an empty dashed slot with its name.
- **Problem**: one sentence, with the measurement.
- **Fix**: one sentence. An entry with options lists them, one line each, the recommended one first and drawn in the After.
- **Wins**: one to three bullets of six words at most, each naming what the user gains.

A fault that a still picture can't show (a lost reload, a silent step change) gets a before/after sequence instead: Mermaid, or three small frames.

Spend the drawing where it decides something: levels 1 to 3 get the full card, level 4 keeps the Before and says the fix in words, and level 5 entries share one card, one row each.

## Views

One row per step of each flow, drawn from the **Views** section of `layout.md`, at phone width: the real screen, the squint and the notan, side by side at the same size. Keep the three columns on a phone, since comparing them is the point. Above the first row, one line says how to read them: squint shows what stands out first, notan shows what remains without colour.

Under each row, one sentence on what the views show, with links to the entries it supports. A screen with no sign says so. The views support the entries and carry no verdict.

## Verdicts

One compact table: the thirteen laws and accessibility, with the verdict of each flow. Then the dropped findings and the accepted exceptions, one line each.

## Style

- Editorial, with generous whitespace. One accent, plus the level colours.
- Before and after have the same width and scale, at most about 360 px tall.
- Sentences are short and use the user's words: "the refuse button", with the law's name in the badge only.
- A paragraph of explanation means the picture is wrong: redraw the picture.

Done when the page has been opened in a browser at phone and desktop width, every image and outline is visible, every entry of `report.md` and every step's views are on it, and the console shows no error.
