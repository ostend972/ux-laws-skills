// Draws report.html from the findings. report.css holds the look; assets/ the fonts and the eye.
import fs from "node:fs";
import path from "node:path";

const flat = (x) => [x ?? []].flat();
// French quotes and double punctuation keep their space on the same line.
const h = (s) => String(s ?? "").replace(/« /g, "«\u00a0").replace(/ ([»:;!?%€])/g, "\u00a0$1").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
const svg = (d) => `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const ARROW = svg("M3 9h12M10 4l5 5-5 5"), CHECK = svg("M3.5 9.5l3.5 3.5 7.5-8"), CROSS = svg("M4.5 4.5l9 9M13.5 4.5l-9 9"), CHEVRON = svg("M6.5 4l5 5-5 5");

export function page(R, { T, run, batch, evidence }) {
  const size = (src) => { try { const b = fs.readFileSync(path.join(run, src)); return b.toString("latin1", 1, 4) === "PNG" ? [b.readUInt32BE(16), b.readUInt32BE(20)] : []; } catch { return []; } };
  const img = (src, alt) => { const [w, k] = size(src); return `<img src="${h(src)}" alt="${h(alt)}"${w ? ` width="${w}" height="${k}"` : ""} loading="lazy">`; };
  const word = (v) => T.words[v] ?? v;
  const links = (ns) => flat(ns).map((n) => `<a href="#entry-${n}">${n}</a>`).join(", ");
  const colon = R.lang?.startsWith("fr") ? "\u00a0:" : ":";
  const date = (() => { const d = new Date(`${R.date}T12:00:00`); return Number.isNaN(+d) ? h(R.date) : d.toLocaleDateString(R.lang ?? "en", { day: "numeric", month: "long", year: "numeric" }).replace(/^1 (?=[a-zéû]+ \d{4}$)/, R.lang?.startsWith("fr") ? "1er " : "1 "); })();
  const levels = [1, 2, 3, 4, 5].map((l) => [l, R.entries.filter((e) => e.level === l)]).filter(([, es]) => es.length);

  const shot = (e, src, cap, kind) => `<figure class="${kind}"><figcaption>${kind === "after" ? CHECK : CROSS}${h(cap)}</figcaption><button type="button" data-entry="${e.n}" data-kind="${kind}" aria-label="${h(`${T.enlarge}${colon} ${cap}, ${e.title}`)}">${img(src, `${cap}${colon} ${e.title}`)}</button></figure>`;
  const card = (e) => {
    const [w, k] = e.beforePic ? size(e.beforePic) : [], split = k / w > 1.05 || !e.afterPic; // two wide pictures need the full width
    return `<article id="entry-${e.n}" tabindex="-1" class="l${e.level} ${e.beforePic ? (split ? "split" : "wide") : ""}"><header><b>${e.n}</b><h3>${h(e.title)}</h3><p>${h(e.screen)}${e.decision ? `<span class="mark">${h(T.decisions[e.decision] ?? e.decision)}</span>` : ""}</p></header>${e.beforePic ? `<div class="stage">${shot(e, e.beforePic, T.before, "before")}${e.afterPic ? shot(e, e.afterPic, T.after, "after") : ""}</div>` : ""}<div class="say"><p>${h(e.observed)}${e.readInCode ? ` <span class="soft">(${h(T.code)})</span>` : ""}</p><p class="fix"><strong>${h(T.fix)}</strong>${h(e.fix)}</p>${flat(e.options).length ? `<ol class="opt">${e.options.map((o, i) => `<li${i ? "" : ' class="one"'}>${h(o)}${i ? "" : ` <b>(${h(T.first)})</b>`}</li>`).join("")}</ol>` : ""}${flat(e.wins).length ? `<ul class="wins">${flat(e.wins).map((x) => `<li>${CHECK}${h(x)}</li>`).join("")}</ul>` : ""}<p class="laws">${h(T.laws)}${colon} ${flat(e.laws).map(h).join(", ")}</p></div></article>`;
  };
  const step = (s) => { const ns = R.entries.filter((e) => flat(e.step).includes(s.name ?? s)).map((e) => e.n); return `${h(s.label ?? s.name ?? s)}${ns.length ? ` (${links(ns)})` : ""}`; };
  const flows = flat(R.flows), walk = flows.length > 1 || flat(flows[0]?.steps).length > 1;
  const view = (v, i) => { const pics = flat(evidence[v.step]?.[v.width ?? "phone"]?.pictures?.views); return `<details${i ? "" : " open"}><summary>${CHEVRON}<span><b>${h(v.label ?? v.step)}</b><span>${h(v.says)}</span></span></summary>${flat(v.entries).length ? `<p class="ref">${h(T.entries)}${colon} ${links(v.entries)}</p>` : ""}${pics.length ? `<div class="sheet" tabindex="0" role="region" aria-label="${h(v.label ?? v.step)}">${pics.map((p) => img(`evidence/${p}`, "")).join("")}</div>` : ""}</details>`; };
  const extra = ["minor", "outside", "dropped", "kept"].filter((k) => flat(R[k]).length);

  return `<!doctype html>
<html lang="${h(R.lang ?? "en")}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0a0a0b"><title>${h(R.site)} | ${h(T.title)}</title><link rel="stylesheet" href="assets/report.css"></head><body>
<header class="top"><div><h1>${h(R.site)}</h1><p class="what"><b>${h(T.modes[R.mode] ?? T.title)}</b>, ${date}.${flows.length === 1 ? ` ${h(T.task)}${colon} ${h(flows[0].task)}.` : ""}</p>
<div class="map" role="group" aria-label="${h(T.entries)}">${R.entries.map((e) => `<a class="l${e.level}" href="#entry-${e.n}" aria-label="${h(`${e.n}. ${e.title}`)}" title="${h(e.title)}">${e.n}</a>`).join("")}</div>
<ul class="key">${levels.map(([l, es]) => `<li class="lv l${l}">${h(T.levels[l - 1])}${colon} ${es.length}</li>`).join("")}</ul></div></header>
<div class="body"><nav aria-label="${h(T.entries)}"><a class="sec" href="#batch">${h(T.batch)}</a>${R.entries.map((e) => `<a class="l${e.level}" href="#entry-${e.n}" aria-label="${h(`${e.n}. ${e.title}`)}"><i>${e.n}</i><span>${h(e.title)}</span></a>`).join("")}<a class="sec" href="#views">${h(T.views)}</a><a class="sec" href="#verdicts">${h(T.verdicts)}</a>${extra.map((k) => `<a class="sec" href="#${k}">${h(T[k])}</a>`).join("")}</nav><main>
<div class="batch" id="batch"><h2>${h(T.batch)}</h2>${R.batchWhy ? `<p>${h(R.batchWhy)}</p>` : ""}<ol>${batch.map((e) => `<li><a href="#entry-${e.n}"><b>${e.n}</b><span>${h(e.title)}</span>${ARROW}</a></li>`).join("")}</ol></div>
${walk ? `<section><h2>${h(T.flows)}</h2><ul class="list">${flows.map((f) => `<li><b>${h(f.name)}</b>${colon} ${h(f.task)}<br><span class="soft">${flat(f.steps).map(step).join(" → ")}</span></li>`).join("")}</ul></section>` : ""}
${levels.map(([l, es]) => `<section><h2 class="group l${l}">${h(T.levels[l - 1])}</h2>${es.map(card).join("\n")}</section>`).join("\n")}
<section id="views"><h2>${h(T.views)}</h2><p class="soft" style="margin-bottom:24px;max-width:68ch">${h(T.viewsHow)}</p>${flat(R.views).map(view).join("")}</section>
<section id="verdicts"><h2>${h(T.verdicts)}</h2><table>${flat(R.verdicts).map((v) => `<tr><th scope="row">${h(v.law)}</th><td class="${h(v.verdict)}">${h(word(v.verdict))}</td><td>${h(v.why)}</td></tr>`).join("")}</table></section>
${extra.map((k) => `<section id="${k}"><h2>${h(T[k])}</h2><ul class="list">${flat(R[k]).map((x) => `<li>${h(x)}</li>`).join("")}</ul></section>`).join("")}</main></div>
<dialog aria-label="${h(T.enlarge)}"><div class="bar"><button type="button" data-show="before">${h(T.before)}</button><button type="button" data-show="after">${h(T.after)}</button><button type="button" data-close>${h(T.close)}</button></div><img alt=""></dialog>
<script type="module">
const box = document.querySelector("dialog"), big = box.querySelector("img"), tabs = [...box.querySelectorAll("[data-show]")];
let entry;
const pic = (kind) => document.querySelector(\`[data-entry="\${entry}"][data-kind="\${kind}"] img\`);
const show = (kind) => { const p = pic(kind); if (!p) return; big.src = p.src; big.alt = p.alt; tabs.forEach((t) => { t.setAttribute("aria-pressed", t.dataset.show === kind); t.hidden = !pic("after"); }); };
document.querySelectorAll("[data-entry]").forEach((b) => b.addEventListener("click", () => { entry = b.dataset.entry; show(b.dataset.kind); box.showModal(); }));
tabs.forEach((t) => t.addEventListener("click", () => show(t.dataset.show)));
box.querySelector("[data-close]").addEventListener("click", () => box.close());
box.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show("before"); if (e.key === "ArrowRight") show("after"); });
box.addEventListener("click", (e) => { if (e.target === box) box.close(); }); // the dialog fills the screen: a click beside the picture lands on it
const nav = document.querySelector(".body > nav"), marks = new Map([...nav.querySelectorAll("a")].map((a) => [document.querySelector(a.hash), a]));
const spy = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const a = marks.get(e.target); marks.forEach((x) => x.removeAttribute("aria-current")); a.setAttribute("aria-current", "true"); nav.scrollTo({ left: a.offsetLeft - nav.clientWidth / 2, top: a.offsetTop - nav.clientHeight / 2 }); }), { rootMargin: "-25% 0px -70%" });
marks.forEach((_, t) => t && spy.observe(t));
</script></body></html>`;
}
