"use client";

import { useEffect, useRef, useState } from "react";
import type { createFan } from "@/lib/walnutFan";

type Fan = Awaited<ReturnType<typeof createFan>>;
const coastSeconds = 0.16;
const dragResponse = 18;
// Start on the poster pose, with the left blade crossing the last letter.
const openingTime = 71 / 24;

export function FanViewer() {
  const film = useRef<HTMLVideoElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const video = film.current!;
    const display = canvas.current!;
    const area = surface.current!;
    const controller = new AbortController();
    const { signal } = controller;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let fan: Fan | undefined;
    let fallbackMode = false,
      visible = true,
      active = false;
    let frame = 0,
      last = 0,
      time = openingTime;
    let held = -1,
      x = 0,
      y = 0,
      dragged = false;
    let pendingX = 0,
      pendingY = 0,
      resumeAt = 0,
      cameraRate = 1,
      bladeLead = 0;

    function request() {
      if (active && fan && !frame) frame = requestAnimationFrame(draw);
    }
    function draw(now: number) {
      frame = 0;
      if (!fan) return;
      const dt = last ? Math.min(0.08, (now - last) / 1000) : 0;
      last = now;
      const idle = held === -1 && now >= resumeAt;
      const follow = motion.matches ? 1 : 1 - Math.exp(-dt * dragResponse);
      fan.rotate(pendingX * follow, pendingY * follow);
      pendingX *= 1 - follow;
      pendingY *= 1 - follow;

      // Lock the camera at the grabbed frame. Let only the blades coast to
      // rest, then ease both speeds back into the existing studio loop.
      if (!motion.matches) {
        cameraRate = idle ? 1 - (1 - cameraRate) * Math.exp(-dt * 3.5) : 0;
        time = (time + dt * cameraRate) % fan.duration;
        const targetLead = (1 - cameraRate) * coastSeconds;
        bladeLead += (targetLead - bladeLead) * (1 - Math.exp(-dt / coastSeconds));
      }
      const returnStep = idle && !motion.matches ? 1 - Math.exp(-dt * 3.6 * cameraRate) : 0;
      fan.draw(time, bladeLead, returnStep);
      const moving = Math.abs(pendingX) + Math.abs(pendingY) > 0.0001 || coastSeconds - bladeLead > 0.0005;
      if (!motion.matches && (held === -1 || moving)) request();
      else last = 0;
    }
    function sync() {
      active = visible && !document.hidden && !document.querySelector("dialog[open]");
      if (!fallbackMode || !active || motion.matches) video.pause();
      else video.play().catch(() => {});
      if (!active) {
        cancelAnimationFrame(frame);
        frame = last = 0;
        held = -1;
      } else request();
    }
    function resize() {
      fan?.resize();
      request();
    }
    function release(event: PointerEvent) {
      if (event.pointerId !== held) return;
      held = -1;
      resumeAt = performance.now() + (dragged ? 300 : 0);
      request();
    }
    area.addEventListener(
      "pointerdown",
      (e) => {
        if (!fan || !e.isPrimary || e.button !== 0) return;
        held = e.pointerId;
        dragged = false;
        x = e.clientX;
        y = e.clientY;
        area.setPointerCapture(held);
        request();
      },
      { signal },
    );
    area.addEventListener(
      "pointermove",
      (e) => {
        if (!fan || !e.isPrimary) return;
        const width = Math.max(1, Math.min(area.clientWidth, area.clientHeight));
        if (held === e.pointerId) {
          const scale = (2 * Math.PI) / (1.4 * width);
          pendingX += (e.clientX - x) * scale;
          pendingY += (e.clientY - y) * scale;
          dragged = true;
          x = e.clientX;
          y = e.clientY;
        } else if (e.pointerType === "mouse" && !motion.matches && performance.now() >= resumeAt) {
          // A light hover response fades away even if the pointer stays over the fan.
          pendingX += (e.movementX / width) * 0.25;
          pendingY += (e.movementY / width) * 0.25;
        }
        request();
      },
      { signal },
    );
    for (const event of ["pointerup", "pointercancel", "lostpointercapture"] as const) {
      area.addEventListener(event, release, { signal });
    }
    area.addEventListener(
      "keydown",
      (e) => {
        if (!fan) return;
        const step = Math.PI / 12;
        if (e.key === "ArrowLeft") pendingX -= step;
        else if (e.key === "ArrowRight") pendingX += step;
        else if (e.key === "ArrowUp") pendingY -= step;
        else if (e.key === "ArrowDown") pendingY += step;
        else if (e.key === "Escape") {
          pendingX = pendingY = 0;
          resumeAt = 0;
          if (motion.matches) fan.draw(time, bladeLead, 1);
          request();
          return;
        } else return;
        e.preventDefault();
        resumeAt = performance.now() + 1200;
        request();
      },
      { signal },
    );

    const bounds = new ResizeObserver(resize);
    bounds.observe(area);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(area);
    const menu = document.querySelector("dialog");
    const menuWatch = new MutationObserver(sync);
    if (menu) menuWatch.observe(menu, { attributes: true, attributeFilter: ["open"] });
    document.addEventListener("visibilitychange", sync, { signal });
    motion.addEventListener("change", sync, { signal });

    // Keep the transparent first frame until the mesh is ready. Only download
    // the matching film if WebGL is unavailable or the context is lost.
    function fallback() {
      if (signal.aborted) return;
      fan?.dispose();
      fan = undefined;
      setReady(false);
      fallbackMode = true;
      video.src = "/gm-wood.webm";
      if (!motion.matches) video.currentTime = time;
      sync();
    }
    display.addEventListener("webglcontextlost", fallback, { signal });
    async function load() {
      const { createFan } = await import("@/lib/walnutFan");
      const viewer = await createFan(display, signal);
      if (signal.aborted || fallbackMode) return viewer.dispose();
      fan = viewer;
      fan.resize();
      fan.draw(time);
      setReady(true);
      sync();
    }
    sync();
    load().catch(fallback);
    return () => {
      controller.abort();
      cancelAnimationFrame(frame);
      bounds.disconnect();
      observer.disconnect();
      menuWatch.disconnect();
      fan?.dispose();
    };
  }, []);

  return (
    <div className="studio" data-view={ready ? "3d" : "video"}>
      <div className="studioFrame" aria-hidden="true">
        <video
          ref={film}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          poster="/gm-wood.webp"
        />
        <canvas ref={canvas} />
      </div>
      <div
        ref={surface}
        className="fanInteract"
        role={ready ? "group" : "img"}
        tabIndex={ready ? 0 : undefined}
        aria-label={
          ready
            ? "GM Walnut ceiling fan. Drag or use arrow keys to rotate. Escape resets the view."
            : "GM Walnut five-blade ceiling fan"
        }
      />
    </div>
  );
}
