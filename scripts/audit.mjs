// Accessibility (axe, WCAG 2.x AA) + layout shift audit for every route.
// node scripts/audit.mjs [base]   (needs the dev or prod server running)
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
const base = process.argv[2] ?? "http://localhost:3100";
const routes = ["/", "/products", "/products/royal-deluxe-56", "/products/exhaust-clear-10", "/process", "/about", "/dealers", "/contact"];
const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
let fails = 0;
for (const w of [390, 1440]) {
  for (const r of routes) {
    const ctx = await b.newContext({ viewport: { width: w, height: w > 500 ? 900 : 844 } });
    const p = await ctx.newPage();
    await p.addInitScript(() => {
      sessionStorage.setItem("gms-preloaded", "1");
      window.__cls = 0; window.__shifts = [];
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) {
          if (e.hadRecentInput) continue;
          window.__cls += e.value;
          window.__shifts.push({ v: +e.value.toFixed(4), nodes: (e.sources || []).map((s) => s.node && (s.node.id || s.node.className || s.node.nodeName)).map(String).map((x) => x.slice(0, 50)) });
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    // slow 3G-ish: 400ms latency, 400kbps
    const cdp = await ctx.newCDPSession(p);
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 400, downloadThroughput: 50000, uploadThroughput: 20000 });
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await p.goto(base + r, { waitUntil: "load", timeout: 120000 });
    await p.waitForTimeout(2500);
    // scroll through the page so lazy sections mount, then back
    const h = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 600) { await p.evaluate((y) => window.scrollTo(0, y), y); await p.waitForTimeout(60); }
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(600);
    const cls = await p.evaluate(() => ({ cls: +window.__cls.toFixed(4), shifts: window.__shifts.slice(0, 4) }));
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    const axe = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    const v = axe.violations.map((x) => `${x.id}(${x.impact}) x${x.nodes.length}: ${x.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(" | ")}`);
    if (v.length || cls.cls > 0.1) fails++;
    console.log(`[${w}] ${r}  CLS=${cls.cls}${cls.cls > 0.05 ? " " + JSON.stringify(cls.shifts) : ""}  axe=${v.length ? "\n   - " + v.join("\n   - ") : "clean"}`);
    await ctx.close();
  }
}
console.log(fails ? `${fails} page(s) need work` : "all pages pass");
await b.close();
