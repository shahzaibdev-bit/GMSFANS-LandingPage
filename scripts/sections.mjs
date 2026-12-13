// Capture named landing sections at several widths: node scripts/sections.mjs [widths] [names...]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
const SECTIONS = {
  manifesto: 'section[aria-label="What we believe"]',
  why: 'section[aria-labelledby="why-title"]',
  marquee: 'section[aria-label^="Pure copper"]',
  dealers: 'section[aria-labelledby="dealers-title"]',
  testimonials: 'section[aria-labelledby="t-title"]',
  contact: "section#contact",
  footer: "footer",
};
const widths = (process.argv[2] ?? "1440,1024,768,390").split(",").map(Number);
const names = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(SECTIONS);
const out = fileURLToPath(new URL("../.impeccable/review/sections/", import.meta.url));
mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
const errs = [];
for (const w of widths) {
  const p = await b.newPage({ viewport: { width: w, height: w >= 1024 ? 900 : w >= 768 ? 1024 : 844 } });
  p.on("pageerror", (e) => errs.push(`${w}: ${e.message}`));
  p.on("console", (m) => m.type() === "error" && errs.push(`${w}: ${m.text().slice(0, 200)}`));
  await p.addInitScript(() => sessionStorage.setItem("gms-preloaded", "1"));
  await p.goto("http://localhost:3100/", { waitUntil: "networkidle" });
  for (const n of names) {
    const loc = p.locator(SECTIONS[n]).first();
    await loc.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 60));
    await p.waitForTimeout(400);
    await loc.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 20));
    await p.waitForTimeout(2200);
    await p.screenshot({ path: `${out}${n}-${w}.png` });
  }
  const sw = await p.evaluate(() => document.documentElement.scrollWidth);
  console.log(w, "scrollWidth", sw, sw > w ? "OVERFLOW" : "ok");
  await p.close();
}
console.log("errors", errs);
await b.close();
