// Runs inside the page: reads sizes, contrast, overlaps and structure. Self-contained on purpose.
export function inspect({ touch }) {
  const px = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const memo = new Map();
  const rgba = (c) => { if (!memo.has(c)) { px.clearRect(0, 0, 1, 1); px.fillStyle = "#000"; px.fillStyle = c; px.fillRect(0, 0, 1, 1); const d = px.getImageData(0, 0, 1, 1).data; memo.set(c, [d[0], d[1], d[2], d[3] / 255]); } return memo.get(c); };
  const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1);
  const hex = (c) => "#" + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
  const lum = (c) => { const [r, g, b] = c.slice(0, 3).map((v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const behind = (e) => { const layers = []; for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage !== "none") return null; const c = rgba(s.backgroundColor); if (c[3]) layers.push(c); if (c[3] === 1) break; } return layers.reverse().reduce((b, l) => over(l, b), [255, 255, 255, 1]); };
  const shown = (e) => { if (!e.checkVisibility({ visibilityProperty: true })) return false; const b = e.getBoundingClientRect(); if (b.width < 2 || b.height < 2 || b.right < 1 || b.left > document.documentElement.clientWidth) return false; for (let n = e; n; n = n.parentElement) if (+getComputedStyle(n).opacity < 0.1) return false; return true; };
  const short = (s, n = 60) => (s || "").trim().replace(/\s+/g, " ").slice(0, n);
  const css = (e) => { const p = []; for (let n = e; n && n !== document.documentElement; n = n.parentElement) { if (n.id && !/[:\d]/.test(n.id)) { p.unshift("#" + CSS.escape(n.id)); break; } const same = n.parentElement ? [...n.parentElement.children].filter((x) => x.tagName === n.tagName) : [n]; p.unshift(n.tagName.toLowerCase() + (same.length > 1 ? `:nth-of-type(${same.indexOf(n) + 1})` : "")); } return p.join(" > "); };
  const name = (e) => short(e.getAttribute("aria-label") || e.innerText || e.value || e.getAttribute("placeholder") || e.querySelector("img[alt]")?.alt || e.title || `(no name: ${e.tagName.toLowerCase()})`);
  const stays = (e) => { for (let n = e; n; n = n.parentElement) if (["fixed", "sticky"].includes(getComputedStyle(n).position)) return true; return false; };

  const controls = [...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab],[role=link],[role=menuitem],[role=checkbox],[role=switch]')].filter(shown);
  const box = (e) => { const b = e.getBoundingClientRect(); const l = e.matches("input[type=checkbox],input[type=radio]") && e.labels?.[0]; if (!l) return b; const c = l.getBoundingClientRect(); const x = Math.min(b.x, c.x), y = Math.min(b.y, c.y); return new DOMRect(x, y, Math.max(b.right, c.right) - x, Math.max(b.bottom, c.bottom) - y); };
  const boxes = controls.map(box);
  const inSentence = (e) => getComputedStyle(e).display === "inline" && [...e.parentElement.childNodes].some((n) => n.nodeType === 3 && n.data.trim().length > 2);
  const clear = (i) => { const b = boxes[i], x = b.x + b.width / 2, y = b.y + b.height / 2; return boxes.every((o, j) => { if (j === i || controls[i].contains(controls[j]) || controls[j].contains(controls[i])) return true; const dx = Math.max(o.left - x, 0, x - o.right), dy = Math.max(o.top - y, 0, y - o.bottom); if (Math.hypot(dx, dy) < 12) return false; return Math.min(o.width, o.height) >= 24 || Math.hypot(o.x + o.width / 2 - x, o.y + o.height / 2 - y) >= 24; }); };
  const targets = controls.map((e, i) => {
    const b = boxes[i], own = rgba(getComputedStyle(e).backgroundColor), under = e.parentElement && behind(e.parentElement), side = Math.min(b.width, b.height);
    const solid = own[3] > 0.5 && !e.matches("input,select,textarea") && (!under || ratio(own, under) >= 1.5);
    let size = "ok";
    if (!inSentence(e)) { if (side < 23.5 && !clear(i)) size = "norm"; else if (touch && side < 43.5) size = "comfort"; }
    return { name: name(e), selector: css(e), href: e.href || undefined, w: Math.round(b.width), h: Math.round(b.height), x: Math.round(b.x), y: Math.round(b.y + scrollY), filled: solid, chosen: e.matches("[aria-selected=true],[aria-pressed=true],[aria-current]:not([aria-current=false])") || undefined, bg: solid ? hex(own) : undefined, stands: solid && under ? +ratio(own, under).toFixed(2) : undefined, main: !!e.closest("main"), fixed: stays(e), first: b.top < innerHeight && b.bottom > 0, size };
  });

  const overlaps = [];
  for (let i = 0; i < controls.length; i++) for (let j = i + 1; j < controls.length; j++) {
    const a = controls[i], b = controls[j]; if (a.contains(b) || b.contains(a) || stays(a) !== stays(b)) continue;
    const r = (e) => { const g = document.createRange(); g.selectNodeContents(e); const k = g.getBoundingClientRect(); return k.width ? k : e.getBoundingClientRect(); }, p = r(a), q = r(b);
    const w = Math.min(p.right, q.right) - Math.max(p.left, q.left), h = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
    if (w > 1 && h > 3) overlaps.push(`"${name(a)}" and "${name(b)}" by ${w.toFixed(1)} px`);
  }

  const contrast = [], unsure = [], cut = [], sizes = {}, done = new Set();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const e = walk.currentNode.parentElement; if (!walk.currentNode.data.trim() || done.has(e) || !shown(e) || e.closest("script,style,noscript")) continue; done.add(e);
    const s = getComputedStyle(e), f = parseFloat(s.fontSize), bg = behind(e), text = short(walk.currentNode.data, 50); sizes[f] = (sizes[f] || 0) + 1;
    if (!bg) { unsure.push(text); continue; }
    if (e.closest("[disabled],[aria-disabled=true]")) continue;
    let fade = 1; for (let n = e; n; n = n.parentElement) fade *= +getComputedStyle(n).opacity;
    const c = rgba(s.color), fg = over([c[0], c[1], c[2], c[3] * fade], bg), need = f >= 24 || (f >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5, v = ratio(fg, bg);
    if (v < need) contrast.push({ text, ratio: Math.floor(v * 100) / 100, need, fg: hex(fg), bg: hex(bg), selector: css(e) });
  }
  for (const e of document.querySelectorAll("body *")) { if (!shown(e) || !e.innerText || e.children.length > 12) continue; const s = getComputedStyle(e); if (["hidden", "clip"].includes(s.overflowX) && e.scrollWidth > e.clientWidth + 2 && s.display !== "inline" && e.clientWidth > 8) cut.push(`"${short(e.innerText, 40)}" ${e.scrollWidth - e.clientWidth} px too wide`); else if (s.overflowY === "hidden" && e.scrollHeight > e.clientHeight + 4 && e.clientHeight > 8) cut.push(`"${short(e.innerText, 40)}" ${e.scrollHeight - e.clientHeight} px too tall`); }

  const pinned = [...document.querySelectorAll("body *")].filter((e) => ["fixed", "sticky"].includes(getComputedStyle(e).position) && shown(e) && !(e.parentElement && stays(e.parentElement))).map((e) => { const b = e.getBoundingClientRect(), w = Math.min(b.right, document.documentElement.clientWidth) - Math.max(b.left, 0), h = Math.min(b.bottom, innerHeight) - Math.max(b.top, 0); return { part: Math.round((100 * w * h) / document.documentElement.clientWidth / innerHeight), on: w > 0 && h > 0, name: short(e.innerText, 50), selector: css(e) }; }).filter((e) => e.on && e.part >= 1).map((e) => `"${e.name}" covers ${e.part} % of the screen \`${e.selector}\``);
  const by = {}; targets.forEach((t) => { if (t.href && !t.href.includes("#")) (by[t.href] ??= new Set()).add(t.name); });
  const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${k} (${v}×)`).join(", ");
  const heights = {}, lefts = {}; targets.filter((t) => t.filled || t.h > 30).forEach((t) => (heights[t.h] = (heights[t.h] || 0) + 1));
  document.querySelectorAll("h1,h2,h3,section > *, main p").forEach((e) => { if (shown(e)) { const x = Math.round(e.getBoundingClientRect().x); lefts[x] = (lefts[x] || 0) + 1; } });
  return {
    height: document.documentElement.scrollHeight, sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, targets, pinned, contrast, unsure, overlaps: overlaps.slice(0, 15), cut: [...new Set(cut)].slice(0, 15),
    sameHref: Object.entries(by).filter(([, s]) => s.size > 1).map(([h, s]) => `${h}: ${[...s].map((x) => `"${x}"`).join(", ")}`),
    headings: [...document.querySelectorAll("h1,h2,h3,h4")].filter(shown).map((e) => `${e.tagName.toLowerCase()} ${short(e.innerText, 50)}`),
    nav: [...document.querySelectorAll("nav a, nav button, header a, header button")].filter(shown).map(name),
    fields: [...document.querySelectorAll("input:not([type=hidden]),select,textarea")].filter(shown).map((e) => `"${short(e.labels?.[0]?.innerText || e.getAttribute("aria-label") || "(no label)")}" type=${e.type} autocomplete=${e.autocomplete || "-"}${e.required ? " required" : ""}`),
    scale: { sizes: top(sizes, 12), heights: top(heights, 8), lefts: top(lefts, 8) },
  };
}
