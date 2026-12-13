"use client";

import { useLenis } from "@/components/shell/SmoothScroll";
import { TransitionLink } from "@/components/shell/PageTransition";
import { FanGlyph } from "@/components/shell/Cursor";
import { COMPANY, NAV_LINKS, PLACEHOLDER } from "@/lib/site";
import { FAMILIES } from "@/lib/products";

const WORD = "GMS FANS";

function Social({ label, d }: { label: string; d: React.ReactNode }) {
  return (
    <a
      href="#"
      aria-label={`${label} (link to be added)`}
      className="flex h-11 w-11 items-center justify-center rounded-full ring-1 ring-inset ring-text/20 transition-colors duration-200 hover:bg-copper hover:text-ink hover:ring-copper"
      onClick={(e) => e.preventDefault()}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {d}
      </svg>
    </a>
  );
}

/**
 * 12 · Footer. A giant outlined wordmark: the letter under the cursor fills with copper from the
 * bottom (clip-path, interruptible CSS transition), like copper poured into the letterform.
 */
export function Footer() {
  const lenis = useLenis();
  const toTop = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (lenis && !reduced) lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  };

  return (
    <footer data-theme="ink" className="relative overflow-hidden bg-ink pt-[var(--space-section)] text-text">
      <div className="grid-12 gap-y-12 page-x">
        <div className="col-span-12 md:col-span-4">
          <p className="display text-[clamp(32px,3.4vw,52px)] leading-[0.95]">Pure copper.<br />Pure air.</p>
          <address className="mt-6 not-italic text-muted">
            {COMPANY.legal}
            {COMPANY.address.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </address>
        </div>
        <nav aria-label="Footer" className="col-span-6 md:col-span-2 md:col-start-7">
          <p className="label mb-4 text-muted">Site</p>
          <ul className="space-y-2">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <TransitionLink href={l.href} className="hover:text-copper-light">
                  {l.label}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="col-span-6 md:col-span-2">
          <p className="label mb-4 text-muted">Fans</p>
          <ul className="space-y-2">
            {FAMILIES.slice(0, 6).map((f) => (
              <li key={f.id}>
                <TransitionLink href={`/products?family=${f.id}`} className="hover:text-copper-light">
                  {f.name}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </div>
        <div className="col-span-12 md:col-span-2">
          <p className="label mb-4 text-muted">Talk to us</p>
          <p className="space-y-2">
            <span className="block">
              <span className="placeholder-mark">{PLACEHOLDER.phone}</span>
            </span>
            <span className="block">
              <span className="placeholder-mark">{PLACEHOLDER.email}</span>
            </span>
          </p>
          <div className="mt-6 flex gap-2">
            <Social label="Facebook" d={<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v7h4v-7h3l1-4h-4V8.5a.5.5 0 0 1 .5-.5Z" />} />
            <Social
              label="Instagram"
              d={
                <>
                  <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
                </>
              }
            />
            <Social
              label="YouTube"
              d={
                <>
                  <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
                  <path d="m10 9 5 3-5 3V9Z" />
                </>
              }
            />
          </div>
        </div>
      </div>

      {/* Giant outlined wordmark */}
      <div className="mt-[clamp(64px,10vw,160px)] page-x" aria-hidden>
        <div className="display flex select-none justify-between text-[clamp(64px,17.5vw,330px)] leading-[0.78]">
          {Array.from(WORD).map((ch, i) =>
            ch === " " ? (
              <span key={i} className="w-[0.18em]" />
            ) : (
              <span key={i} className="footer-letter relative inline-block">
                <span className="outline-text text-muted/70">{ch}</span>
                <span className="footer-fill absolute inset-0 text-copper">{ch}</span>
              </span>
            ),
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-text/10 page-x py-6 text-[14px] text-muted">
        <p>
          © <span className="tnum">{new Date().getFullYear()}</span> {COMPANY.legal}
        </p>
        <button
          type="button"
          onClick={toTop}
          className="group flex h-11 items-center gap-3 rounded-full px-2 text-text"
        >
          Back to top
          <span className="flex h-11 w-11 items-center justify-center rounded-full ring-1 ring-inset ring-text/25 text-copper-light">
            <span className="block transition-transform duration-700 ease-[var(--ease-expo)] group-hover:rotate-[360deg] group-focus-visible:rotate-[360deg]">
              <FanGlyph size={22} />
            </span>
          </span>
        </button>
      </div>
    </footer>
  );
}
