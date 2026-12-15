import { chromium } from "playwright";
import assert from "node:assert/strict";

const base = process.argv[2] || "http://127.0.0.1:3100";
const b = await chromium.launch();
const errors = [];
try {
  const ctx = await b.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const p = await ctx.newPage();
  p.setDefaultTimeout(12500);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await p.goto(base + "/products");
  const cards = await p.locator(".gridFans .productLink").evaluateAll((els) => els.map((a) => a.href));
  assert.equal(cards.length, 31);
  const slugs = new Set(cards);
  assert.equal(slugs.size, 31);
  for (const href of cards) {
    const r = await ctx.request.get(href);
    assert.equal(r.status(), 200);
    const html = await r.text();
    const slug = href.split("/").pop();
    const img = "/catalog/" + slug + ".webp";
    assert.ok(html.includes(img));
    assert.equal((await ctx.request.get(base + img)).status(), 200);
    if (/dealer|gujrat/i.test(html)) errors.push("check copy " + slug);
  }
  console.log("31 detail pages and WebP assets OK");
  await p.getByRole("link", { name: "Exhaust fans", exact: true }).first().click();
  await p.waitForURL("**/products?family=exhaust");
  await p.waitForFunction(() => document.querySelectorAll(".gridFans .productLink").length === 2);
  await p.locator(".gridFans a").first().click();
  await p.waitForURL("**/products/exhaust-plastic");
  await p.getByRole("link", { name: "Request a quote" }).first().click();
  await p.waitForURL("**/contact?model=exhaust-plastic");
  assert.match(await p.locator("textarea").inputValue(), /Plastic Exhaust/);
  if (await p.getByText("Prepare Enquiry").count()) {
    for (const [name, value] of Object.entries({ name: "Sample Test", city: "Gujranwala", phone: "03000000000" }))
      await p.locator("[name=" + name + "]").fill(value);
    await p.getByText("Prepare Enquiry").click();
    assert.match(await p.getByLabel("Enquiry draft").inputValue(), /Plastic Exhaust/);
  }
  await p.goto(base + "/contact?role=supply");
  assert.equal(await p.locator("select").inputValue(), "supply");
  console.log("filter, enquiry, draft and supply path OK");
  const screens = [
    [320, 568],
    [375, 667],
    [390, 844],
    [430, 932],
    [568, 320],
    [667, 375],
    [844, 390],
    [932, 430],
    [600, 800],
    [720, 600],
    [720, 880],
    [768, 1024],
    [1024, 768],
    [1024, 1366],
    [1280, 720],
    [1440, 900],
    [2560, 1080],
  ];
  for (const [width, height] of screens) {
    await p.setViewportSize({ width, height });
    for (const r of [
      "/",
      "/products",
      "/products/gm-gold",
      "/products/mega-bracket",
      "/products/gm-1610",
      "/about",
      "/process",
      "/contact?role=supply",
    ]) {
      await p.goto(base + r, { waitUntil: "domcontentloaded" });
      await p.evaluate(() => document.fonts.ready);
      const info = await p.evaluate(() => [
        document.documentElement.scrollWidth - innerWidth,
        /dealer|gujrat/i.test(document.body.innerText),
      ]);
      if (info[0] > 1 || info[1]) errors.push([width, height, r, info]);
      if (r === "/") {
        const controls = p.locator(".mast .hamburger, .mast .locate a, .heroActions a");
        const fits = await controls.evaluateAll(
          (nodes) =>
            nodes.length === 4 &&
            nodes.every((node) => {
              const box = node.getBoundingClientRect();
              return (
                box.width >= 44 &&
                box.height >= 44 &&
                box.left >= 0 &&
                box.right <= innerWidth &&
                box.bottom <= innerHeight
              );
            }),
        );
        if (!fits) errors.push([width, height, "hero controls"]);
        await p.getByLabel("Open menu").tap();
        const visible = await p.locator(".menuLine").evaluateAll(
          (links) =>
            links.length === 5 &&
            links.every((a) => {
              const box = a.getBoundingClientRect();
              return box.top >= 0 && box.bottom <= innerHeight && box.height >= 44;
            }),
        );
        if (!visible) errors.push([width, height, "menu links"]);
        await p.getByLabel("Close menu").tap();
        if (width <= 720) {
          await p.getByLabel("First model").selectOption({ label: "GM · Champagne gold" });
          const [first, second] = await p.locator(".choice .plate").evaluateAll((photos) =>
            photos.map((photo) => photo.getBoundingClientRect().top),
          );
          if (Math.abs(first - second) > 1) errors.push([width, height, "comparison alignment"]);
        }
      }
    }
    console.log("checked", width, height);
  }
  await ctx.close();
  assert.deepEqual(errors, []);
  const d = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await d.goto(base);
  await d.waitForTimeout(2300);
  await d.waitForFunction(() => {
    const v = document.querySelector("video");
    return v?.currentTime > 0 && v.muted && v.loop && v.videoWidth > 0;
  });

  await d.getByLabel("Open menu").click();
  await d.waitForTimeout(700);
  assert.equal(await d.locator("video").evaluate((v) => v.paused), true);
  await d.keyboard.press("Escape");
  await d.waitForTimeout(960);
  assert.equal(await d.locator("video").evaluate((v) => v.paused), false);
  await d.locator(".stage button").nth(2).click();
  await d.waitForTimeout(650);
  assert.equal(await d.locator(".stage button").nth(2).getAttribute("aria-expanded"), "true");
  await d.getByRole("button", { name: "Laundry" }).click();
  assert.equal(await d.locator(".guidePhoto").getAttribute("href"), "/products/gm-1600");
  await d.getByLabel("First model").selectOption("30");
  assert.equal(await d.locator(".choice .plate").first().getAttribute("href"), "/products/madhani");
  console.log("menu, movie, process, guide and comparison OK");
} finally {
  await b.close();
}
