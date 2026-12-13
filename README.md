# GMS Fans: website

Marketing site for **GMS Fans Manufacturing (Pvt.) Ltd.**, Gujrat.

Stack:
- Next.js 15 (App Router, Turbopack), React 19, TypeScript strict
- Tailwind 4
- React Three Fiber
- GSAP + ScrollTrigger, Lenis, Motion, flubber

## Run it

```bash
bun install
bun dev            # http://localhost:3000
```

Other scripts:

```bash
bun run build      # production build
bun run start      # serve the production build
bun run lint
bunx tsc --noEmit
```

The verification scripts need the dev server running, plus Playwright's Chromium (`bunx playwright install chromium`):

```bash
node scripts/audit.mjs http://localhost:3000   # axe WCAG AA + layout shift, every route
node scripts/shots.mjs --path / --name hero --base http://localhost:3000 --stops 0,1.5 --widths 1440,390
node scripts/sections.mjs 1440,390              # landing sections (expects port 3100)
```

On Windows, run the scripts from PowerShell, because Git Bash rewrites `/` arguments.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel choose **Add New → Project** and import the repository. If the repository root is the parent folder, set **Root Directory** to `site`.
3. Keep the **Next.js** preset and the detected build settings. Vercel installs with Bun from `bun.lock`.
4. Deploy. No environment variables are needed yet.

From the CLI instead: `bunx vercel` for a preview, `bunx vercel --prod` for production.

## Before launch: fill the placeholders

Everything the client must supply shows on the site as `[…]`:

- `lib/site.ts`:
  - `PLACEHOLDER`: year founded, dealer count, fans per year, phone/WhatsApp, email, warranty years, dealer testimonials
  - `COMPANY.whatsapp`, `COMPANY.phone`, `COMPANY.email`
  - each city's `dealers` count
- `lib/products.ts`: spec values left `null` (speed, power, air delivery, warranty).
- `lib/images.ts`: a photo `src` for every slot (see `IMAGES.md`).
- `app/api/enquiry/route.ts`: the form validates but delivers nowhere yet. Connect it to the GMS inbox or CRM (for example Resend, a Google Sheet or WhatsApp Business).
- `components/sections/Footer.tsx`: the social links point to `#`.
- Optional: a real fan model (`components/three/GLBFan.tsx` explains the export).

## Where things are

| Path | Contents |
|---|---|
| `app/` | routes |
| `components/sections/` | landing sections |
| `components/three/` | 3D |
| `components/shell/` | preloader, cursor, nav, page transitions, smooth scroll, theme morph |
| `lib/` | data (products, site, images, silhouettes), motion tokens, hooks |
| `PRODUCT.md`, `DESIGN.md` | product and design system |
| `docs/` | risks and motion vocabulary |
