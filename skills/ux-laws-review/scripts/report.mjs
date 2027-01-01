#!/usr/bin/env node
// Usage: node report.mjs <run folder>     reads report.json and steps.json
// Takes the before and after pictures that are missing, then writes report.md and report.html.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { launch, context, open, STILL } from "./browser.mjs";

const run = path.resolve(process.argv[2] ?? ".");
const read = (f) => JSON.parse(fs.readFileSync(path.join(run, f), "utf8"));
const R = read("report.json"), steps = read("steps.json"), problems = [];
const shots = path.join(run, "shots");
fs.mkdirSync(shots, { recursive: true });

const EN = { title: "UX review", levels: ["Blocks or deceives", "Loses work or a choice", "Slows the main task", "Slows something beside it", "Trust and polish"], level: "Level", batch: "First batch", entries: "Entries", before: "Before", after: "After", fix: "Fix", options: "Options", first: "recommended", observed: "Observed", where: "Where", laws: "Laws", code: "read in code, not observed", views: "Views", viewsHow: "Left: the real screen. Middle, squint: what stands out first. Right, notan: what remains without colour.", verdicts: "Verdicts", dropped: "Dropped findings", minor: "Small points", outside: "Seen outside the scope", kept: "Accepted exceptions", merges: "Merges", words: { fails: "fails", holds: "holds", "not in play": "not in play", untested: "untested" }, modes: { quick: "Quick review", full: "Full review" }, decisions: { fix: "to fix", kept: "kept by the user", open: "open" } };
const FR = { title: "Revue UX", levels: ["Bloque ou trompe", "Perd le travail ou un choix", "Ralentit la tâche principale", "Ralentit à côté de la tâche", "Confiance et finition"], level: "Niveau", batch: "Premier lot", entries: "Entrées", before: "Avant", after: "Après", fix: "Correction", options: "Options", first: "conseillée", observed: "Observé", where: "Où", laws: "Lois", code: "lu dans le code, non observé", views: "Vues", viewsHow: "À gauche : l’écran réel. Au milieu, squint : ce qui ressort en premier. À droite, notan : ce qui reste sans la couleur.", verdicts: "Verdicts", dropped: "Constats écartés", minor: "Petits points", outside: "Vu hors du périmètre", kept: "Exceptions acceptées", merges: "Réunit", words: { fails: "échoue", holds: "tient", "not in play": "pas en jeu", untested: "non testé" }, modes: { quick: "Revue rapide", full: "Revue complète" }, decisions: { fix: "à corriger", kept: "gardé par l’utilisateur", open: "ouvert" } };
const T = { ...(R.lang?.startsWith("fr") ? FR : EN), ...R.labels };

R.entries.forEach((e, i) => { e.n = i + 1; if (i && e.level < R.entries[i - 1].level) problems.push(`entry ${e.n} (level ${e.level}) comes after a level ${R.entries[i - 1].level} entry: reorder`); if (!(e.level >= 1 && e.level <= 5)) problems.push(`entry ${e.n}: level must be 1 to 5`); for (const k of ["title", "screen", "observed", "fix"]) if (!e[k]) problems.push(`entry ${e.n}: "${k}" is missing`); });
const severe = R.entries.filter((e) => e.level <= 2).length;
const batch = R.entries.slice(0, Math.max(5, severe));
for (const e of batch) if (e.level <= 3 && !e.after && !e.afterFile) problems.push(`entry ${e.n} is in the first batch and has no "after"`);

// Before: the real page, the element outlined. After: the same page with the fix applied to it.
async function pictures(browser, e) {
  const b = e.before; if (!b) return;
  if (b.file) { e.beforePic = b.file; if (e.afterFile) e.afterPic = e.afterFile; if (!fs.existsSync(path.join(run, b.file))) problems.push(`entry ${e.n}: no file ${b.file}`); if (!e.after) return; }
  const base = steps.find((s) => s.name === b.step) ?? steps[0], step = { ...base, ...b }, width = b.width ?? "phone";
  const id = createHash("sha1").update(JSON.stringify([step, e.after])).digest("hex").slice(0, 8);
  const names = [`shots/${id}-before.png`, `shots/${id}-after.png`], has = (f) => fs.existsSync(path.join(run, f));
  if (!has(names[0]) || (e.after && !has(names[1]))) {
    const c = await context(browser, step, width, { scale: 2, noJs: b.noJs, motion: b.motion, plain: !!b.textScale });
    try {
      const page = await open(c, step, { scroll: !b.noJs });
      if (b.wait) await page.waitForTimeout(b.wait);
      if (!b.noJs) await page.addStyleTag({ content: STILL + (b.textScale ? `html{font-size:${b.textScale}%!important}` : "") + (b.hide ? `${b.hide}{display:none!important}` : "") }).catch(() => {});
      const sel = [b.selector ?? []].flat(), vp = page.viewportSize();
      let clip = { x: 0, y: 0, width: vp.width, height: Math.min(vp.height, 844) };
      if (sel.length) {
        const el = page.locator(sel[0]).first();
        await el.evaluate((x) => x.scrollIntoView({ block: "center", behavior: "instant" }), null, { timeout: 5000 });
        await page.waitForTimeout(200);
        const q = await el.boundingBox();
        if (q && !b.screen) { const w = Math.min(vp.width, Math.max(q.width + 64, width === "desktop" ? 640 : 390)), h = Math.min(vp.height, Math.max(Math.min(q.height + 120, 560), 220)); clip = { width: w, height: h, x: Math.max(0, Math.min(vp.width - w, q.x + q.width / 2 - w / 2)), y: Math.max(0, Math.min(vp.height - h, q.y + q.height / 2 - h / 2)) }; }
      }
      const at = await page.evaluate(() => scrollY);
      const mark = (on) => page.evaluate(([list, on]) => list.forEach((s) => document.querySelectorAll(s).forEach((x) => { const wide = x.getBoundingClientRect().width > innerWidth - 12; x.style.outline = on ? "3px solid #dc2626" : ""; x.style.outlineOffset = on ? (wide ? "-3px" : "4px") : ""; })), [sel, on]);
      if (b.focus) await page.locator(sel[0]).first().focus(); else if (!b.noJs) await mark(true);
      await page.screenshot({ path: path.join(run, names[0]), clip });
      if (!b.focus && !b.noJs) await mark(false);
      if (e.after) {
        const missing = await page.evaluate((list) => list.filter((a) => { const found = [...document.querySelectorAll(a.selector)]; found.forEach((x) => { if (a.style) x.style.cssText += ";" + a.style.replace(/(!important)?\s*(;|$)/g, " !important$2"); if (a.text !== undefined) x.textContent = a.text; if (a.html !== undefined) x.innerHTML = a.html; if (a.insert) x.insertAdjacentHTML(a.at ?? "beforeend", a.insert); if (a.remove) x.remove(); }); return !found.length; }).map((a) => a.selector), [e.after].flat());
        missing.forEach((s) => problems.push(`entry ${e.n}: the after finds no element ${s}`));
        await page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), at);
        await page.waitForTimeout(200);
        await page.screenshot({ path: path.join(run, names[1]), clip });
        if (fs.readFileSync(path.join(run, names[0])).equals(fs.readFileSync(path.join(run, names[1])))) problems.push(`entry ${e.n}: before and after are the same picture`);
      }
    } catch (err) { problems.push(`entry ${e.n}: ${err.message.split("\n")[0]}`); } finally { await c.close(); }
  }
  if (e.afterFile) e.afterPic = e.afterFile;
  if (!e.beforePic && has(names[0])) e.beforePic = names[0];
  if (e.after && !e.afterFile && has(names[1])) e.afterPic = names[1];
}
const queue = R.entries.filter((e) => e.before);
if (queue.length) { const browser = await launch(); const next = async () => { for (let e; (e = queue.shift()); ) await Promise.race([pictures(browser, e), new Promise((ok) => setTimeout(() => { if (!e.beforePic) problems.push(`entry ${e.n}: no picture after 40 s`); ok(); }, 40000).unref())]); }; await Promise.all([next(), next(), next()]); await browser.close(); }

const flat = (x) => [x ?? []].flat();
const M = [`# ${T.title}: ${R.site}`, "", `${R.date ?? ""} · ${T.modes[R.mode] ?? R.mode ?? ""}`, "", ...flat(R.flows).map((f) => `- **${f.name}**: ${f.task} (${flat(f.steps).map((s) => s.label ?? s.name ?? s).join(" → ")})`), ""];
const counts = [1, 2, 3, 4, 5].map((l) => R.entries.filter((e) => e.level === l).length);
M.push(`## ${T.batch}`, "", ...batch.map((e) => `- ${e.n}. ${e.title}`), "", R.batchWhy ?? "", "");
for (const e of R.entries) {
  if (e.n === 1 || R.entries[e.n - 2].level !== e.level) M.push(`## ${T.level} ${e.level}: ${T.levels[e.level - 1]}`, "");
  M.push(`### ${e.n}. ${e.title}`, "", `- **${T.where}**: ${e.screen}${e.element ? `, \`${e.element}\`` : ""}`, `- **${T.laws}**: ${flat(e.laws).join(", ")}`, `- **${T.observed}**: ${e.observed}${e.readInCode ? ` _(${T.code})_` : ""}`, `- **${T.fix}**: ${e.fix}`);
  if (e.options) M.push(`- **${T.options}**:`, ...e.options.map((o, i) => `  - ${i ? "" : `(${T.first}) `}${o}`));
  if (e.merges) M.push(`- ${T.merges}: ${flat(e.merges).join(", ")}`);
  if (e.decision) M.push(`- **${T.decisions[e.decision] ?? e.decision}**`);
  if (e.beforePic) M.push(`- ${T.before}: \`${e.beforePic}\`${e.afterPic ? ` · ${T.after}: \`${e.afterPic}\`` : ""}`);
  M.push("");
}
const word = (v) => T.words[v] ?? v;
M.push(`## ${T.verdicts}`, "", ...flat(R.verdicts).map((v) => `- ${v.law}: ${word(v.verdict)}${v.why ? `. ${v.why}` : ""}`), "");
for (const k of ["minor", "outside", "dropped", "kept"]) if (flat(R[k]).length) M.push(`## ${T[k]}`, "", ...flat(R[k]).map((x) => `- ${x}`), "");
fs.writeFileSync(path.join(run, "report.md"), M.join("\n"));

const h = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
const fig = (src, cap) => `<figure><figcaption>${cap}</figcaption><a href="${h(src)}"><img src="${h(src)}" alt="${cap}" loading="lazy"></a></figure>`;
const card = (e) => `<article id="entry-${e.n}"><h3>${e.n}. ${h(e.title)}</h3><p class="tags"><b class="l${e.level}">${h(T.levels[e.level - 1])}</b>${e.decision ? `<b class="d">${h(T.decisions[e.decision] ?? e.decision)}</b>` : ""}<span>${h(e.screen)}</span>${flat(e.laws).map((l) => `<span>${h(l)}</span>`).join("")}</p>${e.beforePic ? `<div class="pair">${fig(e.beforePic, T.before)}${e.afterPic ? fig(e.afterPic, T.after) : ""}</div>` : ""}<p>${h(e.observed)}${e.readInCode ? ` <i>(${h(T.code)})</i>` : ""}</p><p><b>${h(T.fix)}.</b> ${h(e.fix)}</p>${e.options ? `<ol class="opt">${e.options.map((o, i) => `<li>${h(o)}${i ? "" : ` <b>(${h(T.first)})</b>`}</li>`).join("")}</ol>` : ""}${e.wins ? `<ul class="wins">${flat(e.wins).map((w) => `<li>${h(w)}</li>`).join("")}</ul>` : ""}</article>`;
const evidence = fs.existsSync(path.join(run, "evidence/evidence.json")) ? read("evidence/evidence.json") : {};
const links = (ns) => flat(ns).map((n) => `<a href="#entry-${n}">${n}</a>`).join(", ");
const html = `<!doctype html><html lang="${h(R.lang ?? "en")}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${h(T.title)}: ${h(R.site)}</title><style>
:root{--ink:#1c1917;--soft:#57534e;--line:#e7e5e4;--card:#fff;--bg:#fafaf9}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,sans-serif}main{max-width:1000px;margin:auto;padding:48px 24px}h1{font-size:34px;line-height:1.15;margin:0 0 8px}h2{font-size:24px;margin:56px 0 16px}h3{font-size:20px;margin:0 0 12px}a{color:#1d4ed8}p{margin:12px 0;overflow-wrap:anywhere}code{font-size:.88em;background:#f5f5f4;padding:1px 4px;border-radius:4px;overflow-wrap:anywhere}
.soft{color:var(--soft)}article,.batch{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:24px;margin:0 0 24px;scroll-margin-top:16px}.batch{border:2px solid var(--ink)}.batch ol{margin:0;padding-left:28px}.batch li{padding:5px 0}
.tags{display:flex;flex-wrap:wrap;gap:6px;font-size:13px;margin:0 0 16px}.tags>*{padding:3px 9px;border-radius:99px;background:#f5f5f4}.tags b{color:#fff}.l1{background:#b91c1c!important}.l2{background:#b45309!important}.l3{background:#1d4ed8!important}.l4{background:#475569!important}.l5{background:#78716c!important}.d{background:#166534!important}
.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}figure{margin:0}figcaption{font-size:13px;color:var(--soft);margin-bottom:6px}figure img{display:block;max-width:100%;max-height:420px;border:1px solid var(--line);border-radius:8px}.wins{color:#166534}.opt li{margin:4px 0}
.counts{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0}.counts li{border:1px solid var(--line);background:var(--card);border-radius:8px;padding:8px 14px;font-size:14px}.counts b{font-size:22px;display:block}.flow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:0;list-style:none}.flow li{border:1px solid var(--line);background:var(--card);border-radius:8px;padding:8px 12px}.flow li.bad{border:2px solid #b91c1c}.flow li+li::before{content:"→ ";color:var(--soft)}
.sheet{max-height:720px;overflow:auto;border:1px solid var(--line);border-radius:8px}.sheet img{display:block;width:100%}table{border-collapse:collapse;width:100%;background:var(--card)}td{border:1px solid var(--line);padding:8px 10px;vertical-align:top;overflow-wrap:anywhere}td.fails{color:#b91c1c;font-weight:600}td.holds{color:#166534}@media(max-width:640px){main{padding:28px 16px}article,.batch{padding:16px}.pair{grid-template-columns:1fr}}</style></head><body><main>
<h1>${h(T.title)}: ${h(R.site)}</h1><p class="soft">${h(R.date)} · ${h(T.modes[R.mode] ?? R.mode)}</p><ul class="counts">${counts.map((n, i) => (n ? `<li><b>${n}</b>${h(T.levels[i])}</li>` : "")).join("")}</ul>
${flat(R.flows).map((f) => `<p><b>${h(f.name)}</b>: ${h(f.task)}</p><ul class="flow">${flat(f.steps).map((s) => { const ns = R.entries.filter((e) => flat(e.step).includes(s.name ?? s)); return `<li${ns.some((e) => e.level === 1) ? ' class="bad"' : ""}>${h(s.label ?? s.name ?? s)} ${links(ns.map((e) => e.n))}</li>`; }).join("")}</ul>`).join("")}
<h2>${h(T.batch)}</h2><div class="batch"><ol>${batch.map((e) => `<li value="${e.n}"><a href="#entry-${e.n}">${h(e.title)}</a></li>`).join("")}</ol>${R.batchWhy ? `<p>${h(R.batchWhy)}</p>` : ""}</div>
<h2>${h(T.entries)}</h2>${R.entries.map(card).join("\n")}
<h2>${h(T.views)}</h2><p class="soft">${h(T.viewsHow)}</p>${flat(R.views).map((v) => `<h3>${h(v.label ?? v.step)}</h3><p>${h(v.says)} ${links(v.entries)}</p><div class="sheet" tabindex="0" role="region" aria-label="${h(v.label ?? v.step)}">${flat(evidence[v.step]?.[v.width ?? "phone"]?.pictures?.views).map((p) => `<img src="evidence/${h(p)}" alt="" loading="lazy">`).join("")}</div>`).join("")}
<h2>${h(T.verdicts)}</h2><table>${flat(R.verdicts).map((v) => `<tr><td>${h(v.law)}</td><td class="${h(v.verdict)}">${h(word(v.verdict))}</td><td>${h(v.why)}</td></tr>`).join("")}</table>
${["minor", "outside", "dropped", "kept"].map((k) => (flat(R[k]).length ? `<h2>${h(T[k])}</h2><ul>${flat(R[k]).map((x) => `<li>${h(x)}</li>`).join("")}</ul>` : "")).join("")}</main></body></html>`;
fs.writeFileSync(path.join(run, "report.html"), html);
const used = new Set(R.entries.flatMap((e) => [e.beforePic, e.afterPic]));
fs.readdirSync(shots).filter((f) => /^[0-9a-f]{8}-(before|after)\.png$/.test(f) && !used.has(`shots/${f}`)).forEach((f) => fs.unlinkSync(path.join(shots, f)));
console.log(`${path.join(run, "report.html")}\n${R.entries.length} entries, levels ${counts.join("/")}, first batch 1 to ${batch.length}`);
if (problems.length) { console.log(`\nTO FIX:\n- ${[...new Set(problems)].join("\n- ")}`); process.exitCode = 1; }
