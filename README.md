# GMS Fans: website

Marketing site for **G.M.S Industries**, Gujranwala.

Stack:
- Next.js 15 (App Router, Turbopack), React 19, TypeScript strict
- Tailwind 4
- React Bits, Anton, DM Sans, Instrument Serif, Lucide
- GSAP + ScrollTrigger, Lenis, Motion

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
node scripts/catalogue-check.mjs http://localhost:3000   # catalogue, motion and enquiry flows
node scripts/audit.mjs http://localhost:3000   # axe WCAG AA and layout shift on key routes
node scripts/shots.mjs --path / --name hero --base http://localhost:3000 --stops 0,1.5 --widths 1440,390
node scripts/sections.mjs 1440,390              # landing sections (expects port 3100)
```

On Windows, run the scripts from PowerShell, because Git Bash rewrites `/` arguments.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. In Vercel choose **Add New → Project** and import the repository. If the repository root is the parent folder, set **Root Directory** to `site`.
3. Keep the **Next.js** preset and the detected build settings. Vercel installs with Bun from `bun.lock`.
4. Set up enquiry delivery if available, then deploy.

From the CLI instead: `bunx vercel` for a preview, `bunx vercel --prod` for production.

## Before launch

- Verify the photos, logo and film with GMS. See [media notes](IMAGES.md).
- Check names, specs and finish options in `lib/products.ts`. Blank specs stay hidden.
- Check the factory address and two phone numbers from the catalogue cover in `lib/site.ts`. Review company copy before publishing. The example history uses `GMS_FOUNDING_YEAR=1998` and `GMS_HISTORY_DRAFT=1` in the local preview only. Leave both unset to omit it.
- To enable delivery set the server environment variable `GMS_ENQUIRY_URL` to a trusted HTTPS endpoint that accepts JSON POST requests with name, phone, city, role and message. Return a successful 2xx response only after accepting an enquiry. Without this variable the form prepares a local draft for copying. The site stores no submissions.
- Confirm delivery with a test enquiry before accepting customer data.
