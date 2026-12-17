"use client";

import { useEffect, useRef } from "react";
import "./SwarmCursor.css";

const MAX_PARTICLES = 2000;
const INTRO_SECONDS = 1.4;
const HIDDEN = "swarm-cursor-hidden";
const SHAPES = { dot: 0, square: 1, streak: 2 };
const CELL = 16;
const MAX_COLS = 72;
const MAX_ROWS = 48;
const PRESSURE_STEPS = 12;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const random = (seed) => {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
};

const rectField = (x, y, hx, hy, r, out) => {
  const sx = x < 0 ? -1 : 1;
  const sy = y < 0 ? -1 : 1;
  const qx = Math.abs(x) - (hx - r);
  const qy = Math.abs(y) - (hy - r);
  if (qx > 0 && qy > 0) {
    const l = Math.hypot(qx, qy) || 1;
    out[0] = l - r;
    out[1] = (qx / l) * sx;
    out[2] = (qy / l) * sy;
  } else if (qx > qy) {
    out[0] = qx - r;
    out[1] = sx;
    out[2] = 0;
  } else {
    out[0] = qy - r;
    out[1] = 0;
    out[2] = sy;
  }
  return out;
};

const SwarmCursor = ({
  count = 800,
  size = 2.6,
  shape = "dot",
  color = "#d68052",
  accentColor = "#f4c6a8",
  spread = 90,
  speed = 1,
  swirl = 0.6,
  tail = 0.5,
  trail = 0.6,
  wander = 0.5,
  depth = 0.7,
  targets = "a, button, [data-swarm-target]",
  activeSelector = "",
  idle = "roam",
  clickEffect = "burst",
  hideCursor = false,
  intro = true,
  enabled = true,
  lightMode = false,
  dpr = 1,
  children,
  className = "",
  style = undefined,
  ...rest
}) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const wakeRef = useRef(null);
  const ink = lightMode ? "#18181b" : "#ffffff";
  const settings = {
    count: Math.round(clamp(count, 1, MAX_PARTICLES)),
    size: clamp(size, 0.5, 16),
    shape: SHAPES[shape] ?? 0,
    color: color || ink,
    accentColor: accentColor || color || ink,
    spread: clamp(spread, 20, 400),
    speed: clamp(speed, 0, 4),
    swirl: clamp(swirl, 0, 1),
    tail: clamp(tail, 0, 1),
    trail: clamp(trail, 0, 3),
    wander: clamp(wander, 0, 2),
    depth: clamp(depth, 0, 1),
    targets,
    idle,
    clickEffect,
    hideCursor,
    intro,
    enabled,
    lightMode,
    dpr,
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    // Keep the React Bits flow field, but paint our small swarm in 2D.
    // This avoids a second fullscreen WebGL surface over the video.
    const ctx = canvas?.getContext("2d");
    if (!ctx || !container) return;
    let movedAt = 0;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const view = { width: 1, height: 1, ratio: 1 };
    const px = new Float32Array(MAX_PARTICLES);
    const py = new Float32Array(MAX_PARTICLES);
    const pz = new Float32Array(MAX_PARTICLES);
    const vx = new Float32Array(MAX_PARTICLES);
    const vy = new Float32Array(MAX_PARTICLES);
    const vz = new Float32Array(MAX_PARTICLES);
    const home = new Float32Array(MAX_PARTICLES);
    const heft = new Float32Array(MAX_PARTICLES);
    const bob = new Float32Array(MAX_PARTICLES);
    const bobRate = new Float32Array(MAX_PARTICLES);
    const grain = new Float32Array(MAX_PARTICLES);
    const glint = new Float32Array(MAX_PARTICLES);
    const order = new Int32Array(MAX_PARTICLES);
    const field = [0, 0, 0];
    let cols = 1;
    let rows = 1;
    let cell = CELL;
    let flowX = new Float32Array(1);
    let flowY = new Float32Array(1);
    let lastX = new Float32Array(1);
    let lastY = new Float32Array(1);
    let pressure = new Float32Array(1);
    let divergence = new Float32Array(1);
    let curl = new Float32Array(1);
    const pointer = { x: 0, y: 0, inside: false };
    const anchor = { x: 0, y: 0, lastX: 0, lastY: 0, moveX: 0, moveY: 0 };
    const ring = { active: false, x: 0, y: 0, hx: 0, hy: 0, corner: 0, spin: 1 };
    const burst = { age: 10 };
    const ping = { age: 10, x: 0, y: 0 };
    let hovered = null;
    let time = 0;
    let presence = 1;
    let introClock = settingsRef.current.intro && !reduce ? 0 : 1;
    let raf = 0;
    let last = 0;
    let visible = true;
    let seeded = false;
    let hidden = false;
    let sorted = 0;

    const setHidden = (value) => {
      if (value === hidden) return;
      hidden = value;
      container.classList.toggle(HIDDEN, value);
    };

    const allocate = () => {
      const nextCols = clamp(Math.round(view.width / CELL), 8, MAX_COLS);
      const nextRows = clamp(Math.round(view.height / CELL), 8, MAX_ROWS);
      cell = Math.max(view.width / nextCols, view.height / nextRows);
      if (nextCols === cols && nextRows === rows) return;
      cols = nextCols;
      rows = nextRows;
      const total = cols * rows;
      flowX = new Float32Array(total);
      flowY = new Float32Array(total);
      lastX = new Float32Array(total);
      lastY = new Float32Array(total);
      pressure = new Float32Array(total);
      divergence = new Float32Array(total);
      curl = new Float32Array(total);
    };

    const sample = (values, x, y) => {
      let gx = x / cell - 0.5;
      let gy = y / cell - 0.5;
      if (gx < 0) gx = 0;
      else if (gx > cols - 1.001) gx = cols - 1.001;
      if (gy < 0) gy = 0;
      else if (gy > rows - 1.001) gy = rows - 1.001;
      const i = gx | 0;
      const j = gy | 0;
      const fx = gx - i;
      const fy = gy - j;
      const k = i + j * cols;
      return (
        (values[k] * (1 - fx) + values[k + 1] * fx) * (1 - fy) +
        (values[k + cols] * (1 - fx) + values[k + cols + 1] * fx) * fy
      );
    };

    const walls = (values, axis) => {
      for (let j = 1; j < rows - 1; j++) {
        const left = j * cols;
        const right = left + cols - 1;
        values[left] = axis === 1 ? -values[left + 1] : values[left + 1];
        values[right] = axis === 1 ? -values[right - 1] : values[right - 1];
      }
      for (let i = 1; i < cols - 1; i++) {
        const bottom = i + (rows - 1) * cols;
        values[i] = axis === 2 ? -values[i + cols] : values[i + cols];
        values[bottom] = axis === 2 ? -values[bottom - cols] : values[bottom - cols];
      }
      values[0] = 0.5 * (values[1] + values[cols]);
      values[cols - 1] = 0.5 * (values[cols - 2] + values[2 * cols - 1]);
      values[(rows - 1) * cols] = 0.5 * (values[(rows - 2) * cols] + values[(rows - 1) * cols + 1]);
      values[rows * cols - 1] = 0.5 * (values[rows * cols - 2] + values[(rows - 1) * cols - 1]);
    };

    const stir = (s, dt, ease) => {
      const radius = s.spread;
      const reach = radius * 2.2;
      const i0 = Math.max(1, Math.floor((anchor.x - reach) / cell));
      const i1 = Math.min(cols - 2, Math.ceil((anchor.x + reach) / cell));
      const j0 = Math.max(1, Math.floor((anchor.y - reach) / cell));
      const j1 = Math.min(rows - 2, Math.ceil((anchor.y + reach) / cell));
      const inv = 1 / (radius * radius * 0.55);
      const moving = Math.hypot(anchor.moveX, anchor.moveY);
      const grab = (1 - Math.exp(-dt * 20)) * clamp(moving / 240, 0, 1) * presence;
      const whirl = ring.active ? 0 : radius * (0.5 + 4 * (1 - ease)) * (0.35 + 0.65 * s.speed);
      const churn = s.wander * radius * 14 * (0.4 + 0.6 * s.speed);
      const fk = 1.4 / radius;
      const ft = time * 0.75 * (0.4 + 0.6 * s.speed);
      for (let j = j0; j <= j1; j++) {
        for (let i = i0; i <= i1; i++) {
          const k = i + j * cols;
          const x = (i + 0.5) * cell;
          const y = (j + 0.5) * cell;
          const rx = x - anchor.x;
          const ry = y - anchor.y;
          const d2 = rx * rx + ry * ry;
          const w = Math.exp(-d2 * inv);
          if (w < 0.003) continue;
          const d = Math.sqrt(d2) + 0.001;
          flowX[k] += (anchor.moveX - flowX[k]) * w * grab;
          flowY[k] += (anchor.moveY - flowY[k]) * w * grab;
          const reachOut = Math.min(1, d / (radius * 0.45));
          flowX[k] += (-ry / d) * whirl * reachOut * w * dt;
          flowY[k] += (rx / d) * whirl * reachOut * w * dt;
          const a1 = x * fk + ft;
          const b1 = y * fk * 1.1 - ft * 0.8;
          const a2 = y * fk * 1.7 + ft * 1.2 + 1.3;
          const b2 = x * fk * 1.3 - 0.7;
          const curlX = -Math.sin(a1) * Math.sin(b1) * 1.1 + 1.02 * Math.cos(a2) * Math.cos(b2);
          const curlY = -(Math.cos(a1) * Math.cos(b1) - 0.78 * Math.sin(a2) * Math.sin(b2));
          flowX[k] += curlX * churn * w * dt;
          flowY[k] += curlY * churn * w * dt;
        }
      }
      if (!ring.active) return;
      const band = Math.max(4, radius * 0.16);
      const margin = band + 24;
      const circulate = 230 * (0.4 + 0.6 * s.speed) * ring.spin;
      const r0 = Math.max(1, Math.floor((ring.x - ring.hx - margin) / cell));
      const r1 = Math.min(cols - 2, Math.ceil((ring.x + ring.hx + margin) / cell));
      const c0 = Math.max(1, Math.floor((ring.y - ring.hy - margin) / cell));
      const c1 = Math.min(rows - 2, Math.ceil((ring.y + ring.hy + margin) / cell));
      const rate = 1 - Math.exp(-dt * 6);
      for (let j = c0; j <= c1; j++) {
        for (let i = r0; i <= r1; i++) {
          const k = i + j * cols;
          rectField((i + 0.5) * cell - ring.x, (j + 0.5) * cell - ring.y, ring.hx, ring.hy, ring.corner, field);
          const off = field[0] - (5 + band * 0.5);
          const w = Math.exp(-(off * off) / (margin * margin * 0.35));
          if (w < 0.01) continue;
          flowX[k] += (-field[2] * circulate - flowX[k]) * w * rate;
          flowY[k] += (field[1] * circulate - flowY[k]) * w * rate;
        }
      }
    };

    const flow = (s, dt) => {
      const total = cols * rows;
      for (let j = 1; j < rows - 1; j++) {
        for (let i = 1; i < cols - 1; i++) {
          const k = i + j * cols;
          curl[k] = (flowY[k + 1] - flowY[k - 1] - flowX[k + cols] + flowX[k - cols]) * (0.5 / cell);
        }
      }
      const confine = s.swirl * cell * 9;
      for (let j = 2; j < rows - 2; j++) {
        for (let i = 2; i < cols - 2; i++) {
          const k = i + j * cols;
          const gx = Math.abs(curl[k + 1]) - Math.abs(curl[k - 1]);
          const gy = Math.abs(curl[k + cols]) - Math.abs(curl[k - cols]);
          const len = Math.hypot(gx, gy) + 1e-5;
          flowX[k] += (gy / len) * curl[k] * confine * dt;
          flowY[k] -= (gx / len) * curl[k] * confine * dt;
        }
      }
      lastX.set(flowX);
      lastY.set(flowY);
      const back = dt / cell;
      const fade = Math.exp(-dt / (0.35 + 1.5 * s.swirl));
      for (let j = 1; j < rows - 1; j++) {
        for (let i = 1; i < cols - 1; i++) {
          const k = i + j * cols;
          let x = i - back * lastX[k];
          let y = j - back * lastY[k];
          if (x < 0.5) x = 0.5;
          else if (x > cols - 1.5) x = cols - 1.5;
          if (y < 0.5) y = 0.5;
          else if (y > rows - 1.5) y = rows - 1.5;
          const i0 = x | 0;
          const j0 = y | 0;
          const fx = x - i0;
          const fy = y - j0;
          const a = i0 + j0 * cols;
          flowX[k] =
            ((lastX[a] * (1 - fx) + lastX[a + 1] * fx) * (1 - fy) +
              (lastX[a + cols] * (1 - fx) + lastX[a + cols + 1] * fx) * fy) *
            fade;
          flowY[k] =
            ((lastY[a] * (1 - fx) + lastY[a + 1] * fx) * (1 - fy) +
              (lastY[a + cols] * (1 - fx) + lastY[a + cols + 1] * fx) * fy) *
            fade;
        }
      }
      walls(flowX, 1);
      walls(flowY, 2);
      const h2 = cell * cell;
      for (let j = 1; j < rows - 1; j++) {
        for (let i = 1; i < cols - 1; i++) {
          const k = i + j * cols;
          divergence[k] = (flowX[k + 1] - flowX[k - 1] + flowY[k + cols] - flowY[k - cols]) * (0.5 / cell);
        }
      }
      pressure.fill(0, 0, total);
      walls(divergence, 0);
      for (let step = 0; step < PRESSURE_STEPS; step++) {
        for (let j = 1; j < rows - 1; j++) {
          for (let i = 1; i < cols - 1; i++) {
            const k = i + j * cols;
            pressure[k] =
              (pressure[k - 1] + pressure[k + 1] + pressure[k - cols] + pressure[k + cols] - h2 * divergence[k]) *
              0.25;
          }
        }
        walls(pressure, 0);
      }
      for (let j = 1; j < rows - 1; j++) {
        for (let i = 1; i < cols - 1; i++) {
          const k = i + j * cols;
          flowX[k] -= (pressure[k + 1] - pressure[k - 1]) * (0.5 / cell);
          flowY[k] -= (pressure[k + cols] - pressure[k - cols]) * (0.5 / cell);
        }
      }
      walls(flowX, 1);
      walls(flowY, 2);
    };

    const crowd = new Int32Array(MAX_PARTICLES);
    let crowdHeads = new Int32Array(1);
    let crowdRows = 1;
    const push = (n, h) => {
      const gc = Math.max(1, Math.ceil(view.width / h) + 2);
      const gr = Math.max(1, Math.ceil(view.height / h) + 2);
      if (crowdHeads.length < gc * gr) crowdHeads = new Int32Array(gc * gr);
      crowdHeads.fill(-1, 0, gc * gr);
      crowdRows = gr;
      for (let i = 0; i < n; i++) {
        const cx = clamp(Math.floor(px[i] / h) + 1, 0, gc - 1);
        const cy = clamp(Math.floor(py[i] / h) + 1, 0, gr - 1);
        const key = cy * gc + cx;
        crowd[i] = crowdHeads[key];
        crowdHeads[key] = i;
      }
      return gc;
    };

    const move = (s, dt, ease) => {
      const n = s.count;
      const radius = s.spread;
      const loose = 1 - 0.6 * s.tail;
      const gather = 12 * loose * (0.2 + 0.8 * ease);
      const pull = 30 * loose * (0.2 + 0.8 * ease);
      const band = Math.max(4, radius * 0.16);
      const w = view.width;
      const h = view.height;
      const gap = radius * Math.sqrt(Math.PI / Math.max(n, 1)) * 1.6;
      const repel = 4000;
      const gc = push(n, gap);
      for (let i = 0; i < n; i++) {
        const x = px[i];
        const y = py[i];
        const k = 10 * (1 - 0.6 * s.tail * heft[i]);
        let ax = (sample(flowX, x, y) - vx[i]) * k;
        let ay = (sample(flowY, x, y) - vy[i]) * k;
        const cx = clamp(Math.floor(x / gap) + 1, 0, gc - 1);
        const cy = clamp(Math.floor(y / gap) + 1, 0, crowdRows - 1);
        for (let oy = -1; oy <= 1; oy++) {
          const row = cy + oy;
          if (row < 0 || row >= crowdRows) continue;
          for (let ox = -1; ox <= 1; ox++) {
            const col = cx + ox;
            if (col < 0 || col >= gc) continue;
            for (let j = crowdHeads[row * gc + col]; j !== -1; j = crowd[j]) {
              if (j === i) continue;
              const dx = x - px[j];
              const dy = y - py[j];
              const d2 = dx * dx + dy * dy;
              if (d2 >= gap * gap || d2 < 1e-6) continue;
              const d = Math.sqrt(d2);
              const q = 1 - d / gap;
              ax += (dx / d) * q * q * repel;
              ay += (dy / d) * q * q * repel;
            }
          }
        }
        if (ring.active) {
          rectField(x - ring.x, y - ring.y, ring.hx, ring.hy, ring.corner, field);
          const e = field[0] - (5 + band * home[i] * home[i]);
          const hold = e > 0 ? 70 : 140;
          ax -= field[1] * e * hold;
          ay -= field[2] * e * hold;
        } else {
          const dx = anchor.x - x;
          const dy = anchor.y - y;
          const d = Math.hypot(dx, dy) + 0.001;
          const over = Math.max(0, d - radius);
          ax += (dx / d) * (d * gather + over * pull);
          ay += (dy / d) * (d * gather + over * pull);
        }
        if (introClock >= 1) {
          if (x < 8) ax += (8 - x) * 30;
          else if (x > w - 8) ax -= (x - w + 8) * 30;
          if (y < 8) ay += (8 - y) * 30;
          else if (y > h - 8) ay -= (y - h + 8) * 30;
        }
        const lift = Math.sin(time * bobRate[i] + bob[i]) * radius * (ring.active ? 0.15 : 0.55);
        const az = (lift - pz[i]) * 36 - vz[i] * 9;
        vx[i] += ax * dt;
        vy[i] += ay * dt;
        vz[i] += az * dt;
        px[i] += vx[i] * dt;
        py[i] += vy[i] * dt;
        pz[i] += vz[i] * dt;
      }
    };

    const seed = () => {
      const rand = random(7);
      for (let i = 0; i < MAX_PARTICLES; i++) {
        home[i] = 0.08 + 0.92 * Math.sqrt(rand());
        heft[i] = rand() * rand();
        bob[i] = rand() * Math.PI * 2;
        bobRate[i] = 0.5 + rand() * 1.1;
        grain[i] = 0.55 + rand() * 0.9;
        glint[i] = rand() * 100;
      }
      seeded = true;
    };

    const place = (gathered) => {
      const s = settingsRef.current;
      const rand = random(11);
      const reachOut = Math.hypot(view.width, view.height) * 0.5;
      for (let i = 0; i < MAX_PARTICLES; i++) {
        const a = rand() * Math.PI * 2;
        const r = gathered ? home[i] * s.spread : (0.35 + 0.65 * Math.sqrt(rand())) * reachOut;
        px[i] = anchor.x + Math.cos(a) * r;
        py[i] = anchor.y + Math.sin(a) * r;
        pz[i] = Math.sin(bob[i]) * s.spread * 0.55;
        vx[i] = 0;
        vy[i] = 0;
        vz[i] = 0;
      }
    };

    const findTarget = () => {
      const s = settingsRef.current;
      if (!s.targets || !pointer.inside) return null;
      const rect = container.getBoundingClientRect();
      const element = document.elementFromPoint(rect.left + pointer.x, rect.top + pointer.y);
      if (!element || !container.contains(element)) return null;
      let match = null;
      try {
        match = element.closest(s.targets);
      } catch {
        match = null;
      }
      return match && container.contains(match) ? match : null;
    };

    const updateAnchor = (s, dt) => {
      const w = view.width;
      const h = view.height;
      if (hovered && hovered.isConnected) {
        const box = hovered.getBoundingClientRect();
        const frame = container.getBoundingClientRect();
        const radius = parseFloat(getComputedStyle(hovered).borderTopLeftRadius) || 0;
        ring.x = box.left - frame.left + box.width / 2;
        ring.y = box.top - frame.top + box.height / 2;
        ring.hx = box.width / 2;
        ring.hy = box.height / 2;
        ring.corner = Math.min(radius, ring.hx, ring.hy);
        if (!ring.active) {
          let turning = 0;
          for (let i = 0; i < s.count; i++) turning += (px[i] - ring.x) * vy[i] - (py[i] - ring.y) * vx[i];
          ring.spin = turning < 0 ? -1 : 1;
        }
        ring.active = true;
      } else {
        ring.active = false;
      }
      let goal = 1;
      if (pointer.inside) {
        anchor.x = pointer.x;
        anchor.y = pointer.y;
      } else if (s.idle === "gather") {
        anchor.x = w * 0.5;
        anchor.y = h * 0.5;
      } else if (s.idle === "hide") {
        goal = 0;
      } else {
        anchor.x = w * (0.5 + 0.3 * Math.sin(time * 0.21) + 0.06 * Math.sin(time * 0.53 + 1.7));
        anchor.y = h * (0.5 + 0.24 * Math.sin(time * 0.29 + 0.8) + 0.05 * Math.sin(time * 0.71));
      }
      if (dt > 0) {
        const moveX = clamp((anchor.x - anchor.lastX) / dt, -4000, 4000);
        const moveY = clamp((anchor.y - anchor.lastY) / dt, -4000, 4000);
        const blend = 1 - Math.exp(-dt * 30);
        anchor.moveX += (moveX - anchor.moveX) * blend;
        anchor.moveY += (moveY - anchor.moveY) * blend;
      }
      anchor.lastX = anchor.x;
      anchor.lastY = anchor.y;
      presence += (goal - presence) * (1 - Math.exp(-dt / 0.25));
    };

    const draw = () => {
      const s = settingsRef.current;
      const n = s.count;
      const fade = introClock * introClock * (3 - 2 * introClock) * presence;
      const zr = Math.max(s.spread * 0.55, 10);
      if (sorted !== n) {
        for (let a = 0; a < n; a++) order[a] = a;
        sorted = n;
      }
      for (let a = 1; a < n; a++) {
        const value = order[a];
        const key = pz[value];
        let b = a - 1;
        while (b >= 0 && pz[order[b]] > key) {
          order[b + 1] = order[b];
          b--;
        }
        order[b + 1] = value;
      }
      const flash = burst.age < 1.2 ? Math.exp(-burst.age / 0.3) : 0;
      const front = ping.age * 520;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!s.enabled || fade < 0.01) return;
      for (let a = 0; a < n; a++) {
        const i = order[a];
        const near = clamp(pz[i] / zr, -1, 1);
        const scale = 1 + s.depth * 0.6 * near;
        const body = s.size * grain[i] * scale;
        const soft = s.depth * s.size * (s.lightMode ? 0.35 : 1.4) * Math.pow(Math.abs(near), 1.6);
        const flat = Math.hypot(vx[i], vy[i]);
        const dx = flat > 0.001 ? vx[i] / flat : 1;
        const dy = flat > 0.001 ? vy[i] / flat : 0;
        let wave = 0;
        if (ping.age < 1.6) {
          const offset = (Math.hypot(px[i] - ping.x, py[i] - ping.y) - front) / 40;
          wave = Math.exp(-offset * offset) * (1 - ping.age / 1.6);
        }
        const tint = Math.max(clamp((flat - 380) / 900, 0, 1), flash, wave);
        const width = body * (1 + wave * 0.8);
        let length = width + Math.min(flat * s.trail * 0.02, body * 14);
        if (s.shape === 2) length = width * 2.6 + Math.min(flat * s.trail * 0.03, body * 18);
        const twinkle = 0.86 + 0.14 * Math.sin(time * 3.1 + glint[i]);
        const dim = 1 - s.depth * 0.45 * Math.max(0, -near);
        ctx.globalAlpha = clamp(((0.92 * dim * body) / (body + soft)) * twinkle * fade, 0, 1);
        ctx.fillStyle = tint > 0.4 ? s.accentColor : s.color;
        ctx.beginPath();
        ctx.ellipse(px[i], py[i], length / 2, width / 2, Math.atan2(dy, dx), 0, 2 * Math.PI);
        ctx.fill();
      }
    };

    const resize = () => {
      const s = settingsRef.current;
      view.width = Math.max(1, container.clientWidth);
      view.height = Math.max(1, container.clientHeight);
      view.ratio = Math.min(s.dpr || window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(view.width * view.ratio));
      canvas.height = Math.max(1, Math.round(view.height * view.ratio));
      ctx.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
      allocate();
      if (!seeded) {
        seed();
        updateAnchor(s, 0);
        if (reduce) {
          anchor.x = view.width / 2;
          anchor.y = view.height / 2;
        }
        anchor.lastX = anchor.x;
        anchor.lastY = anchor.y;
        place(introClock >= 1);
      }
      draw();
      wake();
    };

    const frame = (now) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const s = settingsRef.current;
      const dt = last ? clamp((now - last) / 1000, 0.001, 1 / 30) : 1 / 60;
      last = now;
      if (!s.enabled || reduce) {
        setHidden(false);
        draw();
        return;
      }
      if (now - movedAt > 950 && s.idle === "hide") pointer.inside = false;
      time += dt;
      burst.age += dt;
      ping.age += dt;
      if (introClock < 1) introClock = Math.min(1, introClock + dt / INTRO_SECONDS);
      const ease = introClock * introClock * (3 - 2 * introClock);
      hovered = findTarget();
      updateAnchor(s, dt);
      setHidden(s.hideCursor && pointer.inside);
      stir(s, dt, ease);
      flow(s, dt);
      move(s, dt / 2, ease);
      move(s, dt / 2, ease);
      draw();
      if (pointer.inside || presence > 0.01 || s.idle !== "hide") raf = requestAnimationFrame(frame);
    };

    function wake() {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
    }

    const locate = (event) => {
      const rect = container.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      return { x, y, inside: x >= 0 && y >= 0 && x <= rect.width && y <= rect.height };
    };

    const onPointerMove = (event) => {
      if (activeSelector && !event.target.closest?.(activeSelector)) {
        pointer.inside = false;
        return;
      }
      const { x, y, inside } = locate(event);
      pointer.x = x;
      pointer.y = y;
      movedAt = performance.now();
      pointer.inside = inside && !document.querySelector("dialog[open]");
      wake();
    };

    const onPointerDown = (event) => {
      const s = settingsRef.current;
      const { x, y, inside } = locate(event);
      if (!inside || !s.enabled || reduce || s.clickEffect === "none") return;
      const reachOut = s.spread * 2.2;
      if (s.clickEffect === "pulse") {
        ping.x = x;
        ping.y = y;
        ping.age = 0;
      } else {
        burst.age = 0;
      }
      const kick = s.clickEffect === "pulse" ? 160 : 780;
      for (let i = 0; i < s.count; i++) {
        const dx = px[i] - x;
        const dy = py[i] - y;
        const d = Math.hypot(dx, dy) || 1;
        if (d > reachOut) continue;
        const k = (1 - d / reachOut) * kick * (0.6 + 0.4 * grain[i]);
        vx[i] += (dx / d) * k;
        vy[i] += (dy / d) * k;
      }
      if (s.clickEffect === "pulse") return;
      const twist = 520 * (time % 2 < 1 ? 1 : -1);
      const inv = 1 / (s.spread * s.spread);
      for (let j = 1; j < rows - 1; j++) {
        for (let i = 1; i < cols - 1; i++) {
          const k = i + j * cols;
          const rx = (i + 0.5) * cell - x;
          const ry = (j + 0.5) * cell - y;
          const d2 = rx * rx + ry * ry;
          const w = (Math.sqrt(d2) / s.spread) * Math.exp(-d2 * inv);
          if (w < 0.003) continue;
          const d = Math.sqrt(d2) + 0.001;
          flowX[k] += (-ry / d) * twist * w;
          flowY[k] += (rx / d) * twist * w;
        }
      }
    };

    const onPointerUp = (event) => {
      if (event.pointerType !== "mouse") pointer.inside = false;
    };

    const onPointerLeave = () => {
      pointer.inside = false;
    };

    const onVisibility = () => {
      last = 0;
      wake();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    const intersection = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) {
        last = 0;
        wake();
      }
    });
    intersection.observe(container);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);
    resize();
    wakeRef.current = wake;

    return () => {
      cancelAnimationFrame(raf);
      wakeRef.current = null;
      setHidden(false);
      resizeObserver.disconnect();
      intersection.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    wakeRef.current?.();
  });

  return (
    <div ref={containerRef} className={`swarm-cursor${className ? ` ${className}` : ""}`} style={style} {...rest}>
      <style>{`.${HIDDEN}, .${HIDDEN} * { cursor: none !important; }`}</style>
      <canvas ref={canvasRef} className="swarm-cursor-canvas" aria-hidden="true" />
      {children ? <div className="swarm-cursor-content">{children}</div> : null}
    </div>
  );
};

export default SwarmCursor;
