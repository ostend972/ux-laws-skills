// Shared by measure.mjs and report.mjs: finds Playwright, opens a step of steps.json.
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import path from "node:path";

const load = () => {
  const roots = [process.cwd()];
  try { roots.push(execSync("npm root -g", { encoding: "utf8" }).trim()); } catch {}
  const names = ["playwright", "playwright-core", "@playwright/test"];
  for (const root of roots)
    for (const from of [root, path.join(root, "@playwright", "cli")]) {
      const req = createRequire(path.join(from, "index.js"));
      for (const name of names) {
        for (const id of [name, path.join(root, name)]) {
          try { const m = req(id); if (m.chromium) return m.chromium; } catch {}
        }
      }
    }
  throw new Error("Playwright not found. Run: npm i -g @playwright/cli");
};

export async function launch() {
  const chromium = load();
  const errors = [];
  for (const o of [{}, { channel: "chrome" }, { channel: "msedge" }]) {
    try { return await chromium.launch(o); } catch (e) { errors.push(e.message.split("\n")[0]); }
  }
  throw new Error("No browser starts:\n" + errors.join("\n"));
}

export const WIDTHS = {
  phone: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  desktop: { viewport: { width: 1440, height: 900 } },
  narrow: { viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true },
  tablet: { viewport: { width: 768, height: 1024 } },
};
export const STILL = "*,*::before,*::after{transition:none!important;animation-duration:0s!important;animation-delay:0s!important;caret-color:transparent!important}";

export async function context(browser, step, width, opts = {}) {
  const c = await browser.newContext({
    ...WIDTHS[width],
    ...(opts.plain && { isMobile: false }),
    reducedMotion: opts.motion ? "no-preference" : "reduce",
    javaScriptEnabled: !opts.noJs,
    locale: step.locale,
    storageState: step.storageState,
    deviceScaleFactor: opts.scale ?? 1,
  });
  if (step.cookies) await c.addCookies(step.cookies.map((k) => ({ url: step.url, ...k })));
  for (const r of step.routes ?? [])
    await c.route(r.url, async (route) => {
      if (r.delay) await new Promise((ok) => setTimeout(ok, r.delay));
      if (r.abort) return route.abort();
      if (r.status === undefined && r.json === undefined) return route.continue();
      const origin = new URL(step.url).origin;
      return route.fulfill({ status: r.status ?? 200, json: r.json ?? {}, headers: { "access-control-allow-origin": origin, "access-control-allow-credentials": "true" } });
    });
  return c;
}

export async function open(c, step, { scroll = true, act = true } = {}) {
  const page = await c.newPage();
  page.problems = [];
  page.on("pageerror", (e) => page.problems.push("error: " + e.message.slice(0, 200)));
  page.on("console", (m) => m.type() === "error" && page.problems.push("console: " + m.text().slice(0, 200)));
  await page.goto(step.url, { waitUntil: "load", timeout: 30000 });
  await page.waitForLoadState("networkidle", { timeout: 4000 }).catch(() => {});
  if (act) for (const a of step.do ?? []) {
    if (a.click) await page.locator(a.click).first().click({ timeout: 5000 });
    if (a.fill) await page.locator(a.fill).first().fill(a.with ?? "");
    if (a.press) await page.keyboard.press(a.press);
    await page.waitForTimeout(a.wait ?? 300);
  }
  if (scroll) await settle(page);
  return page;
}

// Scroll once through the page, so that content revealed on scroll is there.
export async function settle(page) {
  await page.evaluate(async () => {
    const nap = (ms) => new Promise((r) => setTimeout(r, ms));
    for (let y = 0, n = 0; y < document.documentElement.scrollHeight && n < 40; y += innerHeight * 0.8, n++) { scrollTo(0, y); await nap(60); }
    scrollTo(0, 0); await nap(150);
  });
}
