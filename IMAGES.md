# GMS media guide

## Logo and catalogue

The vector at `public/gms.svg` was traced from the supplied screenshot with a transparent surround. `app/icon.svg` holds the same artwork. Both include the registration mark. The adjacent site name is live text.

The 2027 GMS catalogue contains 31 product pages after its cover. Each has a corresponding transparent WebP file in `public/catalog`. The page number, title, visible finish and URL live in `lib/products.ts`. Pages 3–5 identify GM variants by finish because no distinct codes are visible. These finishes are descriptive. [Review the full set](docs/GMS-catalogue-review.png).

Each image is an AI reconstruction using the corresponding catalogue page as its reference. The visible body, finish and fastening details guide reconstruction. Cropped components such as blade tips, downrods and fittings are inferred. Check actual proportions, blade count, tiny brand marks, printed labels, finishes and availability with physical samples before launch. The macro shots and manufacturing illustrations are also synthetic.

To replace an image use a transparent studio cutout, centred with all edges in frame. The red backdrop and directional shadow are applied in the website. Keep type, accessories and promotional graphics outside the image.

## Hero

`public/gm-wood.glb` is the five-blade GM · Walnut model. Its fixed motor and moving rotor share one embedded wood texture. Keep the `Rotor` node, material properties and UVs when re-exporting. The browser draws the eight-second loop with `lib/walnutFan.ts` and handles dragging and idle motion in `components/sections/FanViewer.tsx`.

`public/gm-wood.webp` shows frame 71 of the loop at 24 fps. The transparent VP9 fallback in `public/gm-wood.webm` is only requested if the 3D viewer fails or loses its WebGL context. Both assets use the same camera framing as the canvas so the blades can pass in front of the title.

## Previous Supreme hero

`public/supreme-1020.mp4` is an eight-second silent H.264 loop with 192 frames at 1200 × 1100. The Supreme 1020 silhouette is an interpretation of catalogue page 13. A moving camera, rotating blades and studio lights are rendered offline. The website requires only video playback.

To reproduce on Windows, from the site directory with Blender 5.1 and FFmpeg in PATH, run

```powershell
blender --background --python scripts/studio.py
& scripts/encode.ps1
```

The render script uses CUDA by default. Append `-- cpu` to the Blender command for a CPU render. It writes frames to `.impeccable/review/supreme`. The encoder signals BT.709 to match the red CSS background in Chromium.
