"use client";

import { useState } from "react";
import { FINISHES, familyById, productBySlug, relatedProducts, type FinishId } from "@/lib/products";
import { FanPlate } from "@/components/ui/FanPlate";
import { RevealLines } from "@/components/ui/Reveal";
import { MagneticButton, Arrow } from "@/components/ui/MagneticButton";
import { TransitionLink } from "@/components/shell/PageTransition";

/**
 * Product page. The plate carries the same view-transition-name as the card it came from, so the
 * browser morphs card → hero. (360° viewer and finish-driven 3D replace the plate in a later pass.)
 */
export function ProductDetail({ slug }: { slug: string }) {
  const product = productBySlug(slug)!;
  const fam = familyById(product.family);
  const [finish, setFinish] = useState<FinishId>(product.finishes[0]);

  return (
    <article data-theme="ink" className="page-x pb-[var(--space-section)] pt-32">
      <nav aria-label="Breadcrumb" className="label mb-10 text-[11px] text-muted">
        <TransitionLink href="/products" className="hover:text-text">
          Fans
        </TransitionLink>{" "}
        / {fam.name}
      </nav>
      <div className="grid-12 gap-y-12">
        <div className="col-span-12 lg:col-span-7">
          <div
            className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-card)] lg:aspect-[5/5]"
            style={{ viewTransitionName: `product-${product.slug}` }}
          >
            <FanPlate family={product.family} finish={finish} className="h-full w-full" title={`${product.name} in ${FINISHES[finish].name}`} />
          </div>
        </div>
        <div className="col-span-12 lg:col-span-5 lg:pl-6">
          <p className="label text-copper-light">{fam.name}</p>
          <RevealLines as="h1" lines={[product.name]} className="display mt-4 text-[clamp(48px,6vw,96px)]" />
          <p className="mt-6 max-w-[42ch] text-[17px] text-text/80">{product.description}</p>

          <fieldset className="mt-10">
            <legend className="label mb-4 text-[11px] text-muted">Finish · {FINISHES[finish].name}</legend>
            <div className="flex gap-3">
              {product.finishes.map((id) => (
                <label key={id} className="relative cursor-pointer">
                  <input type="radio" name="finish" value={id} checked={finish === id} onChange={() => setFinish(id)} className="peer sr-only" />
                  <span
                    className="block size-10 rounded-full ring-1 ring-text/25 ring-offset-4 ring-offset-ink transition-[box-shadow] duration-200 peer-checked:ring-2 peer-checked:ring-copper peer-focus-visible:ring-2 peer-focus-visible:ring-copper-light"
                    style={{ background: FINISHES[id].body }}
                  />
                  <span className="sr-only">{FINISHES[id].name}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <dl className="mt-12 divide-y divide-text/10 border-y border-text/10">
            {product.specs.map((s) => (
              <div key={s.label} className="flex justify-between gap-6 py-4 text-[15px]">
                <dt className="text-muted">{s.label}</dt>
                <dd className="tnum text-right">{s.value ?? <span className="placeholder-mark">[{s.label.toLowerCase()}]</span>}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex flex-wrap gap-3">
            <MagneticButton href="/dealers" variant="copper">
              Find a dealer <Arrow />
            </MagneticButton>
            <MagneticButton href="/contact" variant="ink-outline">
              Ask about this fan
            </MagneticButton>
          </div>
        </div>
      </div>

      <section aria-labelledby="related" className="mt-[var(--space-section)]">
        <h2 id="related" className="label mb-8 text-muted">
          Related fans
        </h2>
        <ul className="grid gap-6 md:grid-cols-3">
          {relatedProducts(product).map((r) => (
            <li key={r.slug}>
              <TransitionLink href={`/products/${r.slug}`} className="group block" data-cursor="view">
                <div className="aspect-[4/5] overflow-hidden rounded-[var(--radius-card)]">
                  <FanPlate family={r.family} finish={r.finishes[0]} className="h-full w-full transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-[1.04]" />
                </div>
                <p className="display mt-4 text-[24px]">{r.name}</p>
                <p className="text-[15px] text-text/70">{r.tagline}</p>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
