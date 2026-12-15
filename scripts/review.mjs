// Finish-review captures: first viewport (desktop.png, mobile.png) plus every landing section and
// every inner page at 1440 and 390, into .impeccable/review/finish/. node scripts/review.mjs [base]
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const base = process.argv[2] ?? "http://localhost:3100";
const root = fileURLToPath(new URL("../.impeccable/review/", import.meta.url));
const out = root + "finish/";
mkdirSync(out, { recursive: true });

const SECTIONS = {
  hero: ".hero",
  range: ".range",
  craft: ".making",
  guide: ".guide",
  comparison: ".comparison",
  supply: ".supply",
  footer: "footer",
};
const PAGES = ["/products", "/products/gm-1010", "/process", "/about", "/contact"];
const VIEWS = [
  { name: "desktop", w: 1440, h: 900 },
  { name: "mobile", w: 390, h: 844 },
];

const b = await chromium.launch();
const errs = [];
for (const v of VIEWS) {
  const p = await b.newPage({ viewport: { width: v.w, height: v.h } });
  p.on("pageerror", (e) => errs.push(`${v.w}: ${e.message}`));
  p.on("console", (m) => m.type() === "error" && errs.push(`${v.w}: ${m.text().slice(0, 200)}`));
  await p.addInitScript(() => sessionStorage.setItem("gms-preloaded", "1"));
  await p.goto(base + "/", { waitUntil: "networkidle" });
  await p.waitForTimeout(2500);
  await p.screenshot({ path: `${root}${v.name}.png` });
  for (const [n, sel] of Object.entries(SECTIONS)) {
    const loc = p.locator(sel).first();
    if (!(await loc.count())) {
      errs.push(`${v.w}: missing section ${n}`);
      continue;
    }

    await loc.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 60));
    await p.waitForTimeout(400);
    await loc.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 20));
    await p.waitForTimeout(2200);
    await p.screenshot({ path: `${out}${n}-${v.w}.png` });
  }
  for (const path of PAGES) {
    await p.goto(base + path, { waitUntil: "networkidle" });
    await p.waitForTimeout(2200);
    const slug = path.replaceAll("/", "-").slice(1);
    await p.screenshot({ path: `${out}page${slug ? "-" + slug : ""}-${v.w}.png` });
    await p.evaluate(() => window.scrollTo(0, window.innerHeight * 1.1));
    await p.waitForTimeout(1600);
    await p.screenshot({ path: `${out}page-${slug}-${v.w}-b.png` });
  }
  await p.close();
}
console.log("errors", errs);
await b.close();
