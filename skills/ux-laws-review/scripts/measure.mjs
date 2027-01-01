#!/usr/bin/env node
// Usage: node measure.mjs <run folder>     reads <run folder>/steps.json
// Writes evidence/evidence.md, evidence/evidence.json and the pictures. Changes nothing on the site.
import fs from "node:fs";
import path from "node:path";
import { launch, context, open, settle, STILL } from "./browser.mjs";
import { inspect } from "./inspect.mjs";

const run = path.resolve(process.argv[2] ?? ".");
const steps = JSON.parse(fs.readFileSync(path.join(run, "steps.json"), "utf8"));
const out = path.join(run, "evidence");
fs.mkdirSync(out, { recursive: true });
const t0 = Date.now();
const browser = await launch();
const data = {};
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
const save = (name, buf) => { fs.writeFileSync(path.join(out, name), buf); return name; };

// Sheets: real | squint | notan, in tiles short enough to read.
async function sheets(step, width, png, w, h) {
  const scale = width === "phone" ? 1 : 0.5, tile = width === "phone" ? 1400 : 1800, names = [];
  const c = await browser.newContext(), p = await c.newPage();
  const seen = (sheets[width] ??= new Set());
  const t = "0 0 0 0 .6 .6 .6 1 1 1", src = "data:image/png;base64," + png.toString("base64");
  for (let y = 0, n = 1; y < h && n <= 12; y += tile, n++) {
    const th = Math.min(tile, h - y);
    const cell = (f) => `<div style="width:${w * scale}px;height:${th * scale}px;overflow:hidden"><img src="${src}" style="display:block;width:${w * scale}px;margin-top:${-y * scale}px;filter:${f}"></div>`;
    await p.setViewportSize({ width: Math.round(w * scale * 3 + 24), height: Math.ceil(th * scale) });
    await p.setContent(`<style>body{margin:0;display:flex;gap:12px;background:#d9f42a}</style><svg width="0" height="0" style="position:absolute"><filter id="n" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="discrete" tableValues="${t}"/><feFuncG type="discrete" tableValues="${t}"/><feFuncB type="discrete" tableValues="${t}"/></feComponentTransfer></filter></svg>${cell("none")}${cell(`blur(${8 * scale}px)`)}${cell("url(#n)")}`);
    const pic = await p.screenshot(), key = pic.toString("base64");
    if (!seen.has(key)) { seen.add(key); names.push(save(`${step}-${width}-views-${n}.png`, pic)); }
  }
  await c.close();
  return names;
}

async function still(step, width) {
  const c = await context(browser, step, width), page = await open(c, step);
  await page.addStyleTag({ content: STILL }).catch(() => {});
  const first = save(`${step.name}-${width}-first.png`, await page.screenshot());
  const full = await page.screenshot({ fullPage: true });
  save(`${step.name}-${width}-full.png`, full);
  const size = await page.evaluate(() => [document.documentElement.clientWidth, document.documentElement.scrollHeight]);
  const r = await page.evaluate(inspect, { touch: width !== "desktop" });
  r.pictures = { first, views: await sheets(step.name, width, full, ...size) };
  r.problems = [...new Set(page.problems)].slice(0, 8);
  r.landed = page.url();
  await c.close();
  return r;
}

async function fit(step, width) {
  const c = await context(browser, step, width), page = await open(c, step);
  const r = await page.evaluate(inspect, { touch: true });
  const picture = save(`${step.name}-${width}-first.png`, await page.screenshot());
  await c.close();
  let big;
  if (width === "narrow") {
    const k = await context(browser, step, "phone", { plain: true }), p = await open(k, step);
    await p.addStyleTag({ content: "html{font-size:200%!important}" }); await nap(400);
    const g = await p.evaluate(inspect, { touch: true });
    big = { sideways: g.sideways, overlaps: g.overlaps, out: g.targets.filter((t) => t.x + t.w > 394).map((t) => `"${t.name}"`).slice(0, 8), picture: save(`${step.name}-phone-text200.png`, await p.screenshot()) };
    await k.close();
  }
  return { big, picture, sideways: r.sideways, overlaps: r.overlaps, cut: r.cut };
}

// Tab through the page: is the focus seen, and is it covered?
async function focus(step, width) {
  const c = await context(browser, step, width, { plain: true }), page = await open(c, step);
  await page.addStyleTag({ content: STILL }).catch(() => {});
  const stops = [], seen = new Set();
  for (let i = 0; i < 70; i++) {
    await page.keyboard.press("Tab");
    await nap(30);
    const s = await page.evaluate(() => {
      const e = document.activeElement;
      if (!e || e === document.body) return null;
      if (!e.dataset.uxf) e.dataset.uxf = Math.random().toString(36).slice(2);
      const b = e.getBoundingClientRect();
      const pts = [[.5, .5], [.1, .2], [.9, .2], [.1, .8], [.9, .8]].map(([x, y]) => [b.x + b.width * x, b.y + b.height * y]);
      const hid = pts.filter(([x, y]) => { const t = document.elementFromPoint(x, y); return !t || !(e.contains(t) || t.contains(e)); }).length;
      return { id: e.dataset.uxf, name: (e.getAttribute("aria-label") || e.innerText || e.value || e.tagName).trim().replace(/\s+/g, " ").slice(0, 60), covered: hid * 20, box: [b.x, b.y, b.width, b.height] };
    });
    if (!s || seen.has(s.id)) break;
    seen.add(s.id);
    const vp = page.viewportSize(), [x, y, w, h] = s.box, cx = Math.max(0, x - 8), cy = Math.max(0, y - 8);
    const clip = { x: cx, y: cy, width: Math.min(vp.width, x + w + 8) - cx, height: Math.min(vp.height, y + h + 8) - cy };
    if (clip.width > 1 && clip.height > 1) {
      const on = await page.screenshot({ clip });
      await page.evaluate(() => { window.__f = document.activeElement; window.__f.blur(); });
      const off = await page.screenshot({ clip });
      await page.evaluate(() => window.__f.focus({ preventScroll: true }));
      s.seen = !on.equals(off);
    } else s.seen = false;
    stops.push(s);
  }
  await c.close();
  return { count: stops.length, order: stops.map((s) => s.name), unseen: stops.filter((s) => !s.seen && s.covered < 40).map((s) => s.name), covered: stops.filter((s) => s.covered >= 40).map((s) => `${s.name} (${s.covered} %)`) };
}

// Leave the page alone for 12 s: what changes by itself?
async function alone(step, width) {
  const c = await context(browser, step, width, { motion: true }), page = await open(c, step);
  await nap(1500);
  const r = await page.evaluate(async () => {
    const at = performance.now(), log = new Map(), heights = [document.documentElement.scrollHeight];
    const name = (e) => { const b = e.closest("[id],[role],section,nav,header,footer,main") || e; return `${b.tagName.toLowerCase()}${b.id ? "#" + b.id : ""}${b.getAttribute("role") ? `[role=${b.getAttribute("role")}]` : ""} "${(b.innerText || "").trim().replace(/\s+/g, " ").slice(0, 50)}"`; };
    const o = new MutationObserver((ms) => { for (const m of ms) { const e = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (!e?.isConnected || !e.checkVisibility?.()) continue; const k = name(e), s = Math.round((performance.now() - at) / 1000); if (!log.has(k)) log.set(k, new Set()); log.get(k).add(s); } });
    o.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["aria-selected", "aria-hidden", "hidden", "data-state", "aria-current"] });
    for (let i = 0; i < 24; i++) { await new Promise((r) => setTimeout(r, 500)); const h = document.documentElement.scrollHeight; if (h !== heights.at(-1)) heights.push(h); }
    o.disconnect();
    return { changes: [...log].map(([what, s]) => ({ what, seconds: [...s] })).slice(0, 12), heights };
  });
  // Something turns by itself: does it also undo a choice?
  const tabs = page.locator('[role=tab][aria-selected="false"]:visible');
  if (r.changes.some((x) => x.what.includes("[role=tab]")) && (await tabs.count())) {
    const pick = await tabs.first().elementHandle(), chosen = (await pick.innerText()).trim().replace(/\s+/g, " ").slice(0, 40);
    await pick.click(); await nap(300);
    await page.evaluate(() => document.activeElement?.blur()); await page.mouse.move(1, 1);
    await page.evaluate(() => { for (const t of ["pointerdown", "touchstart", "mousedown", "touchend", "mouseup"]) document.body.dispatchEvent(new Event(t, { bubbles: true })); });
    const from = Date.now(); let undone = null;
    while (Date.now() - from < 12000 && undone === null) { await nap(250); if ((await pick.getAttribute("aria-selected").catch(() => "false")) !== "true") undone = Math.round((Date.now() - from) / 1000); }
    r.choice = { chosen, undone };
  }
  await c.close();
  return r;
}

// Slow 4G and a slow processor: when can the heading be read? And without JavaScript?
async function load(step) {
  const c = await context(browser, step, "phone", { motion: true });
  await c.addInitScript(() => {
    window.__l = { shift: 0 };
    try { new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__l.shift += e.value; })).observe({ type: "layout-shift", buffered: true }); } catch {}
    const tick = () => {
      const h = document.querySelector("h1, main h2, main p");
      if (h) {
        window.__l.inHtml ??= Math.round(performance.now());
        let o = 1; for (let e = h; e; e = e.parentElement) o *= +getComputedStyle(e).opacity;
        if (o > 0.5 && h.checkVisibility()) window.__l.readable ??= Math.round(performance.now());
      }
      if (!window.__l.readable) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  const page = await c.newPage(), cdp = await c.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 93750 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.goto(step.url, { waitUntil: "load", timeout: 45000 }).catch(() => {});
  await nap(3000);
  const slow = await page.evaluate(() => ({ ...window.__l, shift: +window.__l.shift.toFixed(3) })).catch(() => ({}));
  await c.close();
  const text = async (noJs) => {
    const k = await context(browser, step, "phone", { noJs }), p = await open(k, { ...step, do: [] }, { scroll: !noJs });
    const n = await p.evaluate(() => { let n = 0; const w = document.createTreeWalker(document.body, 4); while (w.nextNode()) { const e = w.currentNode.parentElement; if (!w.currentNode.data.trim() || !e.checkVisibility({ visibilityProperty: true })) continue; let o = 1; for (let a = e; a; a = a.parentElement) o *= +getComputedStyle(a).opacity; if (o > 0.1) n += w.currentNode.data.trim().length; } return n; });
    if (noJs) save(`${step.name}-phone-nojs.png`, await p.screenshot());
    await k.close();
    return n;
  };
  const [withJs, without] = [await text(false), await text(true)];
  return { ...slow, textWithoutJs: withJs ? Math.round((100 * without) / withJs) : null };
}

// Click the main link while its page is held back 3 s: does anything move?
async function wait(step, links, width) {
  const here = new URL(step.url), link = [...links].sort((a, b) => b.main - a.main).find((l) => l.filled && l.href && new URL(l.href).origin === here.origin && new URL(l.href).pathname !== here.pathname);
  if (!link) return null;
  const c = await context(browser, step, width), target = new URL(link.href).pathname;
  let clicked = false;
  const page = await open(c, step);
  await c.route((u) => u.pathname === target, async (r) => { if (!clicked) return r.abort(); await nap(3000); return r.continue().catch(() => {}); });
  const el = page.locator(link.selector).first();
  try {
    await el.scrollIntoViewIfNeeded({ timeout: 4000 }); if (width === "desktop") await el.hover({ timeout: 4000 }); await nap(500);
    const look = () => page.screenshot({ mask: [el], maskColor: "#000" }), before = await look(); clicked = true;
    await el.click({ noWaitAfter: true, timeout: 4000 }); await nap(200);
    const a = await look(); await nap(1200);
    const b = await look();
    return { link: link.name, to: target, changedAt200ms: !before.equals(a), changedAt1400ms: !before.equals(b), stillHere: page.url() === step.url };
  } catch (e) { return { link: link.name, skipped: e.message.split("\n")[0] }; } finally { await c.close(); }
}

// Hold the page's own data requests 3 s, then refuse them: what does the user see?
async function dataState(step, mode) {
  const c = await context(browser, step, "phone");
  let held = 0, origin = new URL(step.url).origin;
  await c.route("**/*", async (r) => {
    const q = r.request();
    if (!["fetch", "xhr"].includes(q.resourceType()) || /[?&]_rsc=|\/_next\/|hot-update/.test(q.url())) return r.fallback();
    held++;
    if (mode === "refused") return r.abort();
    await nap(3000); return r.fallback().catch(() => {});
  });
  const page = await c.newPage();
  const read = () => page.evaluate(() => ({ height: document.documentElement.scrollHeight, lines: document.body.innerText.split("\n").map((x) => x.trim()).filter(Boolean) }));
  await page.goto(step.url, { waitUntil: "load", timeout: 30000 });
  await nap(1200);
  const a = await read(); let b = a;
  if (held && mode === "late") { await nap(3500); b = await read(); }
  if (held) { await settle(page); await page.addStyleTag({ content: STILL }).catch(() => {}); }
  const picture = held ? save(`${step.name}-phone-data-${mode}.png`, await page.screenshot({ fullPage: true })) : undefined;
  await c.close();
  return { held, picture, ...a, later: b };
}
async function dataStates(step) {
  const [late, no] = await Promise.all([dataState(step, "late"), dataState(step, "refused")]);
  if (!late.held) return { held: 0 };
  const minus = (x, y) => [...new Set(x.filter((l) => !y.includes(l)))].slice(0, 8);
  return { held: late.held, while: minus(late.lines, late.later.lines), after: minus(late.later.lines, late.lines), heights: [late.height, late.later.height], refused: minus(no.lines, late.later.lines), lost: minus(late.later.lines, no.lines), pictures: [late.picture, no.picture] };
}

const limit = (p) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("no answer after 60 s")), 60000).unref())]);
const safe = (name, p) => limit(p).catch((e) => ({ failed: `${name}: ${e.message.split("\n")[0]}` }));
for (const step of steps) {
  const d = (data[step.name] = { url: step.url, state: step.state });
  const at = (w) => (!step.widths || step.widths.includes(w) ? safe(w, still(step, w)) : { skipped: true });
  [d.phone, d.desktop] = await Promise.all([at("phone"), at("desktop")]);
  if (step.state) continue; // a state of a step gets the still checks only
  [d.narrow, d.tablet, d.focusPhone, d.focusDesktop, d.alone] = await Promise.all([safe("320", fit(step, "narrow")), safe("768", fit(step, "tablet")), safe("focus", focus(step, "phone")), safe("focus", focus(step, "desktop")), safe("alone", alone(step, "phone"))]);
  d.data = await safe("data", dataStates(step));
  d.load = await safe("load", load(step)); // alone, so that nothing else slows it
  [d.wait, d.waitPhone] = await Promise.all([["desktop", d.desktop], ["phone", d.phone]].map(([w, r]) => safe("wait", wait(step, r.targets ?? [], w))));
}
await browser.close();
fs.writeFileSync(path.join(out, "evidence.json"), JSON.stringify(data, null, 1));

const L = ["# Evidence", "", "Measured by script, in CSS px. Pictures sit in this folder. Full lists: `evidence.json`.", ""];
const list = (title, rows, max = 25) => { L.push(`- **${title}**: ${rows?.length ? "" : "none"}`); (rows ?? []).slice(0, max).forEach((r) => L.push(`  - ${r}`)); if (rows?.length > max) L.push(`  - … ${rows.length - max} more in evidence.json`); };
for (const [name, d] of Object.entries(data)) {
  L.push(`## ${name}${d.state ? ` (state: ${d.state})` : ""}`, "", d.url, "");
  for (const w of ["phone", "desktop"]) {
    const r = d[w];
    L.push(`### ${w}`, "");
    if (r.skipped) { L.push("- This state does not exist at this width", ""); continue; }
    if (r.failed) { L.push(`- NOT MEASURED: ${r.failed}`, ""); continue; }
    if (r.landed !== d.url) L.push(`- Landed on ${r.landed}`);
    L.push(`- Pictures: \`${r.pictures.first}\` (first screen); real, squint, notan side by side: ${r.pictures.views.map((v) => `\`${v}\``).join(", ") || "same as an earlier step"}${d.state ? " (stretches already seen are left out)" : ""}`);
    L.push(`- Page height ${r.height}. Sideways scroll: ${r.sideways ? "YES" : "no"}.`);
    list("Stays on screen", r.pinned);
    list("Filled controls, top to bottom", r.targets.filter((t) => t.filled).map((t) => `"${t.name}" ${t.w}×${t.h} at y=${t.y}, ${t.bg}, ${t.stands}:1 against what is around it${t.stands < 3 ? " (UNDER 3)" : ""}${t.fixed ? ", stays on screen" : ""}${t.first ? ", FIRST SCREEN" : ""}${t.chosen ? ", the selected one of a set" : ""}${t.href ? ` → ${t.href}` : ""} \`${t.selector}\``));
    if (w === "phone") { list("Targets under the norm (24 px and no free circle)", r.targets.filter((t) => t.size === "norm").map((t) => `"${t.name}" ${t.w}×${t.h} \`${t.selector}\``)); list("Targets under comfort only (44 px)", r.targets.filter((t) => t.size === "comfort").map((t) => `"${t.name}" ${t.w}×${t.h} at y=${t.y}`)); }
    else list("Targets under the norm (24 px and no free circle)", r.targets.filter((t) => t.size === "norm").map((t) => `"${t.name}" ${t.w}×${t.h} \`${t.selector}\``));
    list("Text under its contrast minimum", r.contrast.map((t) => `"${t.text}" ${t.ratio}:1 (needs ${t.need}) ${t.fg} on ${t.bg} \`${t.selector}\``));
    list("Text over an image or gradient, check by eye", r.unsure.map((t) => `"${t}"`), 6);
    list("Different labels, same destination", r.sameHref);
    list("Controls that overlap", r.overlaps); list("Text cut or spilling", r.cut); list("Page errors", r.problems);
    if (w === "desktop") { L.push(`- Headings: ${r.headings.join(" / ")}`); L.push(`- Navigation: ${r.nav.join(" / ")}`); L.push(`- Font sizes: ${r.scale.sizes}. Control heights: ${r.scale.heights}. Left edges: ${r.scale.lefts}.`); L.push(`- Fields: ${r.fields.length ? r.fields.join("; ") : "none"}`); }
    L.push("");
  }
  if (d.state) continue;
  L.push("### Behaviour", "");
  for (const [k, label] of [["narrow", "320 px"], ["tablet", "768 px"]]) { const r = d[k]; L.push(r.failed ? `- ${label} NOT MEASURED: ${r.failed}` : `- ${label}: sideways scroll ${r.sideways ? "YES" : "no"}; overlaps: ${r.overlaps.join("; ") || "none"}; cut text: ${r.cut.slice(0, 5).join("; ") || "none"} (\`${r.picture}\`)`); }
  if (d.narrow.big) { const g = d.narrow.big; L.push(`- Phone with text at 200 %: sideways scroll ${g.sideways ? "YES" : "no"}; controls out of the screen: ${g.out.join("; ") || "none"}; overlaps: ${g.overlaps.join("; ") || "none"} (\`${g.picture}\`)`); }
  for (const [k, label] of [["focusPhone", "phone"], ["focusDesktop", "desktop"]]) { const r = d[k]; if (r.failed) { L.push(`- Keyboard, ${label} NOT MEASURED: ${r.failed}`); continue; } L.push(`- Keyboard, ${label}: ${r.count} stops. No visible focus: ${r.unseen.join("; ") || "none"}. Covered by something, so focus not judged: ${r.covered.join("; ") || "none"}. Last stop: ${r.order.at(-1)}`); }
  const a = d.alone; L.push(a.failed ? `- Left alone NOT MEASURED: ${a.failed}` : `- Left alone 12 s (phone), changes by itself: ${a.changes.map((x) => `${x.what} at ${x.seconds.join(", ")} s`).join("; ") || "nothing"}. Page heights: ${a.heights.join(" → ")}${a.choice ? `. Chose "${a.choice.chosen}", then moved pointer and focus away: ${a.choice.undone === null ? "the choice held 12 s" : `THE CHOICE WAS UNDONE after ${a.choice.undone} s`}` : ""}`);
  const l = d.load; L.push(l.failed ? `- Load NOT MEASURED: ${l.failed}` : `- Slow 4G, slow processor: heading in the page at ${l.inHtml} ms, readable at ${l.readable ?? "never"} ms, layout shift ${l.shift}. Visible text without JavaScript: ${l.textWithoutJs} % (\`${name}-phone-nojs.png\`)`);
  const s = d.data, say = (x) => x.map((y) => `"${y.slice(0, 90)}"`).join(", ") || "nothing"; L.push(s.failed ? `- Data states NOT MEASURED: ${s.failed}` : !s.held ? "- Data: the browser asks for none (the server renders it)" : `- Data held 3 s: shown meanwhile only: ${say(s.while)}; arrives after: ${say(s.after)}; page height ${s.heights.join(" → ")}. Data refused: appears ${say(s.refused)}; missing ${say(s.lost)} (${s.pictures.map((x) => `\`${x}\``).join(", ")})`);
  for (const [q, w] of [[d.waitPhone, "phone"], [d.wait, "desktop"]]) L.push(!q ? `- Main link held 3 s, ${w}: no filled link to test` : q.skipped || q.failed ? `- Main link, ${w}, NOT MEASURED: ${q.skipped ?? q.failed}` : `- Main link "${q.link}" held 3 s, ${w}: something beyond the link itself changed within 200 ms: ${q.changedAt200ms ? "yes" : "NO"}; within 1.4 s: ${q.changedAt1400ms ? "yes" : "NO"}`);
  L.push("");
}
fs.writeFileSync(path.join(out, "evidence.md"), L.join("\n"));
console.log(`${path.join(out, "evidence.md")}\n${Object.keys(data).length} steps and states, ${Math.round((Date.now() - t0) / 1000)} s`);
