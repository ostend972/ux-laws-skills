# Squint and notan views

Two filtered copies of a screenshot that show its visual weight. **Squint** blurs it: what stands out first. **Notan** reduces it to black, grey and white: what rests on light and dark, and what rests on hue alone.

They are instruments, with no verdict of their own. What you see in them is a **sign**: it becomes a failure once a law's test fails on it or a measurement confirms it.

## Make them

For each step of each flow, at phone and desktop width, filter the screenshot you already took. With Playwright:

```js
const fs = require("node:fs");
// png: path of the screenshot. width: the viewport width it was taken at.
async function views(context, png, width) {
  const page = await context.newPage();
  await page.setViewportSize({ width, height: 800 });
  const t = "0 0 0 0 .6 .6 .6 1 1 1";
  await page.setContent(`<style>body{margin:0;background:#fff}img{display:block;width:${width}px}</style>
    <svg width="0" height="0" style="position:absolute"><filter id="notan" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncR type="discrete" tableValues="${t}"/><feFuncG type="discrete" tableValues="${t}"/><feFuncB type="discrete" tableValues="${t}"/></feComponentTransfer>
    </filter></svg><img src="data:image/png;base64,${fs.readFileSync(png, "base64")}">`);
  for (const [name, filter] of [["squint", "blur(8px)"], ["notan", "url(#notan)"]]) {
    await page.locator("img").evaluate((img, f) => { img.style.filter = f; }, filter);
    await page.screenshot({ path: png.replace(/\.png$/, `-${name}.png`), fullPage: true });
  }
  await page.close();
}
```

## Read them

Open every image and answer, per screen:

1. **Squint**: which element stands out first? Compare it with the one `von-restorff` says to choose.
2. **Notan, weight**: is that element still a strong mass, or did only its hue carry it?
3. **Notan, losses**: which text, control or border disappeared? Measure its contrast on the real page: the filter drops pale decoration too, and on a dark theme it can drop text that passes.
4. **Notan, twins**: which two things that differ on the real screen became the same (error and normal, selected and not, two chart series)? Their difference is hue alone, unless a word, icon or shape also carries it.
5. **Notan, groups**: do the blocks still separate as `grouping` wants?

Write a **Views** section in `layout.md`: per screen, the three file names, one sentence on what the views show, and the failures it led to. A screen with no sign gets its sentence too.

Done when every screen has its two views and its sentence, and every sign is confirmed as a failure or set aside with its measurement.

## Source

Maureen Stone, [Choosing Colors for Data Visualization](https://www.perceptualedge.com/articles/b-eye/choosing_colors.pdf) (2006): legibility comes from the difference in lightness, and hue adds none, so a design should work in greys first. This is expert guidance, written for charts. The cut points of the notan filter are a convention, and no study sets a pass mark.
