/**
 * Particle disintegration. Re-draws an element's visible ink (text, field outlines, filled
 * buttons) into an offscreen canvas, samples it into particles, hides the element and lets the
 * particles drift off to the right like air leaving a fan, left edge first (a wind sweep).
 * Resolves when the last particle has faded (~1.6s). Transform/opacity-free: one canvas, rAF.
 */
export function disintegrate(el: HTMLElement, { step = 3, max = 9000 } = {}): Promise<void> {
  return new Promise((resolve) => {
    const r = el.getBoundingClientRect();
    const pad = 160;
    const W = Math.ceil(r.width + pad * 2);
    const H = Math.ceil(r.height + pad * 2);
    const off = document.createElement("canvas");
    off.width = Math.ceil(r.width);
    off.height = Math.ceil(r.height);
    const o = off.getContext("2d", { willReadFrequently: true })!;
    const ox = r.left;
    const oy = r.top;

    // 1. boxes: inputs, textareas, selects, buttons
    el.querySelectorAll<HTMLElement>("input:not([type=radio]):not([type=checkbox]), textarea, select, button, [data-ink-box]").forEach((n) => {
      const b = n.getBoundingClientRect();
      const cs = getComputedStyle(n);
      const bg = cs.backgroundColor;
      if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") {
        o.fillStyle = bg;
        roundRect(o, b.left - ox, b.top - oy, b.width, b.height, parseFloat(cs.borderTopLeftRadius) || 0);
        o.fill();
      }
      const bw = parseFloat(cs.borderBottomWidth);
      if (bw > 0) {
        o.fillStyle = cs.borderBottomColor;
        o.fillRect(b.left - ox, b.bottom - oy - bw, b.width, bw);
      }
      // field values
      if (n instanceof HTMLInputElement || n instanceof HTMLTextAreaElement) {
        if (n.value) {
          o.fillStyle = cs.color;
          o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
          o.textBaseline = "middle";
          const lines = n.value.split("\n").slice(0, 6);
          const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.4;
          lines.forEach((ln, k) =>
            o.fillText(ln, b.left - ox + parseFloat(cs.paddingLeft), n instanceof HTMLTextAreaElement ? b.top - oy + parseFloat(cs.paddingTop) + lh * (k + 0.5) : b.top - oy + b.height / 2),
          );
        }
      }
      if (n instanceof HTMLSelectElement) {
        o.fillStyle = cs.color;
        o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        o.textBaseline = "middle";
        o.fillText(n.selectedOptions[0]?.text ?? "", b.left - ox + parseFloat(cs.paddingLeft), b.top - oy + b.height / 2);
      }
    });

    // 2. text, word by word, at its real position and font
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let t = walker.nextNode() as Text | null; t; t = walker.nextNode() as Text | null) {
      const parent = t.parentElement;
      if (!parent || parent.closest("select, option, .sr-only, [aria-hidden=true] svg")) continue;
      const cs = getComputedStyle(parent);
      if (cs.visibility === "hidden" || cs.opacity === "0") continue;
      o.fillStyle = cs.color;
      o.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      o.textBaseline = "middle";
      const text = t.data;
      const re = /\S+/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(text))) {
        range.setStart(t, m.index);
        range.setEnd(t, m.index + m[0].length);
        const b = range.getBoundingClientRect();
        if (b.width === 0) continue;
        o.fillText(m[0], b.left - ox, b.top - oy + b.height / 2);
      }
    }

    // 3. sample into particles
    const img = o.getImageData(0, 0, off.width, off.height).data;
    let s = step;
    const count = () => {
      let c = 0;
      for (let y = 0; y < off.height; y += s) for (let x = 0; x < off.width; x += s) if (img[(y * off.width + x) * 4 + 3] > 90) c++;
      return c;
    };
    while (count() > max) s++;
    type P = { x: number; y: number; vx: number; vy: number; c: string; a: number; d: number; ph: number };
    const ps: P[] = [];
    for (let y = 0; y < off.height; y += s)
      for (let x = 0; x < off.width; x += s) {
        const i = (y * off.width + x) * 4;
        if (img[i + 3] <= 90) continue;
        ps.push({
          x: x + pad,
          y: y + pad,
          vx: 0,
          vy: 0,
          c: `rgb(${img[i]},${img[i + 1]},${img[i + 2]})`,
          a: 1,
          d: (x / off.width) * 0.55 + Math.random() * 0.18,
          ph: Math.random() * Math.PI * 2,
        });
      }

    // 4. stage canvas exactly over the element, hide the element, animate
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cv = document.createElement("canvas");
    cv.width = W * dpr;
    cv.height = H * dpr;
    Object.assign(cv.style, { position: "fixed", left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${W}px`, height: `${H}px`, pointerEvents: "none", zIndex: "60" });
    cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    const ctx = cv.getContext("2d")!;
    ctx.scale(dpr, dpr);
    el.style.visibility = "hidden";

    // keep the canvas glued to the element if the page scrolls mid-effect
    const y0 = window.scrollY;
    const t0 = performance.now();
    const size = Math.max(1.5, s * 0.7);
    const frame = (now: number) => {
      const t = (now - t0) / 1000;
      cv.style.transform = `translate3d(0, ${y0 - window.scrollY}px, 0)`;
      ctx.clearRect(0, 0, W, H);
      let alive = 0;
      for (const p of ps) {
        const lt = t - p.d;
        if (lt > 0) {
          p.vx += 0.28 + Math.random() * 0.22;
          p.vy += Math.sin(p.ph + lt * 6) * 0.22 - 0.05;
          p.x += p.vx;
          p.y += p.vy;
          p.a -= 0.022;
        }
        if (p.a <= 0) continue;
        alive++;
        ctx.globalAlpha = p.a;
        ctx.fillStyle = p.c;
        ctx.fillRect(p.x, p.y, size, size);
      }
      if (alive > 0 && t < 3) requestAnimationFrame(frame);
      else {
        cv.remove();
        resolve();
      }
    };
    requestAnimationFrame(frame);
  });
}

function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, h / 2, w / 2);
  c.beginPath();
  c.moveTo(x + rr, y);
  c.arcTo(x + w, y, x + w, y + h, rr);
  c.arcTo(x + w, y + h, x, y + h, rr);
  c.arcTo(x, y + h, x, y, rr);
  c.arcTo(x, y, x + w, y, rr);
  c.closePath();
}
