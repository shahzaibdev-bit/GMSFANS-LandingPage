import { chromium } from "playwright";
import assert from "node:assert/strict";

const base = process.argv[2] || "http://127.0.0.1:3100";
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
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
    [1517, 694],
    [1896, 875],
    [1901, 910],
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
        assert.equal(await p.locator(".opening").isVisible(), false, "Reduced motion skips the intro");
        const titleFits = await p.locator(".heroScript").evaluate((word) => {
          const box = word.getBoundingClientRect();
          return box.left >= 0 && box.right <= innerWidth;
        });
        if (!titleFits) errors.push([width, height, "hero title"]);
        if (width >= 1101 && height > 600) {
          const layout = await p.locator(".heroStage").evaluate((hero) => {
            const bounds = hero.getBoundingClientRect();
            const title = hero.querySelector(".heroCaps").getBoundingClientRect();
            const actions = hero.querySelector(".heroActions").getBoundingClientRect();
            const frame = hero.querySelector(".studioFrame").getBoundingClientRect();
            return {
              centreOffset: (bounds.left + bounds.right - innerWidth) / 2,
              rotorPosition: ((frame.left + frame.right) / 2 - bounds.left) / bounds.width,
              inset: actions.left - bounds.left,
              titleFraction: title.width / bounds.width,
            };
          });
          if (
            Math.abs(layout.centreOffset) > 1 ||
            Math.abs(layout.inset) > 1 ||
            layout.rotorPosition < 0.68 || layout.rotorPosition > 0.72 ||
            layout.titleFraction < 0.42 || layout.titleFraction > 0.54
          )
            errors.push([width, height, "desktop hero spacing", layout]);
        }
        const controls = p.locator(".mast .logo, .mast .hamburger, .heroActions a");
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
        const headerAligned = (header) => {
          const bounds = header.getBoundingClientRect();
          const logo = header.querySelector(".logo").getBoundingClientRect();
          const menu = header.querySelector(".hamburger").getBoundingClientRect();
          return (
            Math.abs(logo.left - bounds.left) < 1 &&
            Math.abs(menu.right - bounds.right) < 1 &&
            logo.right < menu.left
          );
        };
        assert.ok(await p.locator(".mast .mastInner").evaluate(headerAligned), "Header alignment at " + width);
        assert.equal(await p.locator('.mast a[href="/contact?role=supply"]').count(), 0);
        await p.getByLabel("Open menu").tap();
        assert.ok(await p.locator(".menuPanel .mastInner").evaluate(headerAligned), "Menu alignment at " + width);
        assert.ok(await p.getByLabel("Close menu").evaluate((button) => document.activeElement === button));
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
          const [first, second] = await p
            .locator(".choice .plate")
            .evaluateAll((photos) => photos.map((photo) => photo.getBoundingClientRect().top));
          if (Math.abs(first - second) > 1) errors.push([width, height, "comparison alignment"]);
        }
      }
    }
    console.log("checked", width, height);
  }
  await ctx.close();
  assert.deepEqual(errors, []);
  const d = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await d.goto(base, { waitUntil: "domcontentloaded" });
  await d.locator(".opening").waitFor({ state: "visible" });
  await d.locator(".opening").waitFor({ state: "detached", timeout: 5000 });
  const background = (el) => getComputedStyle(el).backgroundColor;
  assert.notEqual(await d.locator(".mast").evaluate(background), await d.locator(".hero").evaluate(background));
  const viewer = d.locator('.studio[data-view="3d"]');
  await viewer.waitFor();
  const letters = d.locator(".heroLetter");
  assert.equal(await letters.count(), 11);
  for (const index of [0, 1, 7, 8]) {
    await letters.nth(index).hover();
    await d.waitForFunction((active) => {
      const glyphs = document.querySelectorAll(".heroLetter > span");
      return Array.from(glyphs).every((glyph, i) => {
        const lift = glyph.parentElement.getBoundingClientRect().top - glyph.getBoundingClientRect().top;
        return i === active ? lift > 5 : Math.abs(lift) < 0.1;
      });
    }, index);
  }
  await d.mouse.move(0, 0);
  const fan = viewer.locator(".fanInteract");
  assert.equal(await d.locator(".studio button, .fanModes, .fanControls").count(), 0);
  await d.emulateMedia({ reducedMotion: "reduce" });
  await d.waitForTimeout(350);
  const box = await fan.boundingBox();
  await d.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await d.mouse.down();
  const before = await fan.screenshot();
  await d.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2, { steps: 6 });
  const sideways = await fan.screenshot();
  await d.mouse.move(box.x + box.width * 0.75, box.y + box.height * 0.75, { steps: 6 });
  const tilted = await fan.screenshot();
  await d.mouse.up();
  assert.ok(!before.equals(sideways) && !sideways.equals(tilted), "Fan should turn on both axes");
  await d.emulateMedia({ reducedMotion: "no-preference" });
  await d.waitForTimeout(1500);
  const idle = await fan.screenshot();
  await d.waitForTimeout(450);
  assert.ok(!idle.equals(await fan.screenshot()), "Studio motion should resume automatically");
  assert.ok(await d.locator("video").evaluate((v) => v.paused));
  await viewer
    .locator("canvas")
    .evaluate((el) => el.getContext("webgl2").getExtension("WEBGL_lose_context").loseContext());
  await d.waitForFunction(() => {
    const v = document.querySelector("video");
    return v?.currentTime > 0 && !v.paused && v.muted && v.loop && v.videoWidth > 0;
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
  await d.goto(base + "/products");
  await d.locator(".mast .logo").click();
  await d.waitForURL(base + "/");
  await d.locator(".hero").waitFor();
  await viewer.waitFor();
  console.log("3D rotation, automatic motion and video fallback OK");
  assert.equal(await d.locator(".opening").count(), 0, "Internal navigation should not replay the intro");
  await d.reload({ waitUntil: "domcontentloaded" });
  await d.locator(".openingName .split-char").first().waitFor({ state: "attached" });
  await d.keyboard.press("Escape");
  await d.locator(".opening").waitFor({ state: "detached", timeout: 900 });
  console.log("home intro, skip, and internal navigation OK");
} finally {
  await b.close();
}
