// Quality-gate captures: viewport screenshots at each width and scroll stop, optional video.
// Usage: node scripts/shots.mjs --path / --name home --stops 0,1.5,2.4 [--widths 1440,1024,768,390]
//        [--video] [--full] [--preloader] [--reduced] [--base http://localhost:3100]
// Stops are in viewport heights (vh) scrolled from the top.
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => {
    if (a.startsWith("--")) acc.push([a.slice(2), arr[i + 1] && !arr[i + 1].startsWith("--") ? arr[i + 1] : true]);
    return acc;
  }, []),
);
const base = args.base ?? "http://localhost:3100";
const route = args.path ?? "/";
const name = args.name ?? "page";
const widths = String(args.widths ?? "1440,1024,768,390").split(",").map(Number);
const stops = String(args.stops ?? "0").split(",").map(Number);
const out = path.resolve(".impeccable/review", name);
fs.mkdirSync(out, { recursive: true });

const heights = { 1440: 900, 1280: 800, 1024: 768, 768: 1024, 390: 844, 320: 640 };

const browser = await chromium.launch({
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
for (const w of widths) {
  const h = heights[w] ?? 900;
  const mobile = w < 768;
  const context = await browser.newContext({
    viewport: { width: w, height: h },
    deviceScaleFactor: 1,
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: args.reduced ? "reduce" : "no-preference",
    recordVideo: args.video ? { dir: out, size: { width: w, height: h } } : undefined,
  });
  if (!args.preloader) {
    await context.addInitScript(() => {
      try {
        sessionStorage.setItem("gms-preloaded", "1");
      } catch {}
    });
  }
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(base + route, { waitUntil: "networkidle", timeout: 90000 });
  await page.waitForTimeout(args.preloader ? 4500 : 3000);
  for (const s of stops) {
    await page.evaluate((y) => window.scrollTo(0, y * window.innerHeight), s);
    await page.waitForTimeout(args.video ? 900 : Number(args.settle ?? 3200));
    await page.screenshot({ path: path.join(out, `${w}-${String(s).replace(".", "_")}.png`), fullPage: false });
  }
  if (args.full) {
    // walk the page so scroll-triggered entrances play, then capture the whole page
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < total; y += h * 0.5) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await page.waitForTimeout(250);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(out, `${w}-full.png`), fullPage: true });
  }
  if (args.video) {
    // smooth scroll pass for the video
    const total = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (let y = 0; y <= total; y += 40) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y);
      await page.waitForTimeout(30);
    }
  }
  // overflow check: anything wider than the viewport?
  const overflow = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const bad = [];
    for (const el of document.querySelectorAll("body *")) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && (r.right > vw + 1 || r.left < -1)) {
        const cs = getComputedStyle(el);
        if (cs.position === "fixed" || el.closest("[aria-hidden=true],[data-overflow-ok]")) continue;
        bad.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)} ${Math.round(r.left)}..${Math.round(r.right)}`);
      }
    }
    return { scrollW: document.documentElement.scrollWidth, vw, bad: bad.slice(0, 8) };
  });
  console.log(`[${w}] overflow scrollW=${overflow.scrollW} vw=${overflow.vw}`, overflow.bad.length ? overflow.bad : "none");
  if (errors.length) console.log(`[${w}] errors:`, errors.slice(0, 5));
  await context.close();
}
await browser.close();
console.log("saved to", out);
