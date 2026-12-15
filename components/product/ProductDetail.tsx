"use client";
import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Expand, X } from "lucide-react";
import { Action, More } from "../ui/Actions";
import { PRODUCTS, productBySlug, imageFor, specList, familyById } from "@/lib/products";
import { ProductCards } from "./ProductIndex";
export function ProductDetail({ slug }: { slug: string }) {
  const p = productBySlug(slug)!;
  const family = familyById(p.family);
  const modal = useRef<HTMLDialogElement>(null);
  const others = PRODUCTS.filter((item) => item !== p)
    .sort((a, b) => Number(b.family === p.family) - Number(a.family === p.family))
    .slice(0, 3);
  return (
    <section className="wrap pad detail">
      <div className="split">
        <div className="copy">
          <Link className="eyebrow" href={"/products?family=" + p.family}>
            ← {family.name}
          </Link>
          <h1>{p.name}</h1>
          <div className="finishName">{p.finish}</div>
          <p>{p.detail}</p>
          <div className="row">
            <Action href={"/contact?model=" + p.slug}>Request a quote</Action>
            <More href="/products">All products</More>
          </div>
        </div>
        <button
          className="plate"
          aria-label="Enlarge product photograph"
          onClick={() => modal.current?.showModal()}
        >
          <Image priority unoptimized fill alt={p.finish + " " + p.name} src={imageFor(p)} />
          <span className="circle">
            <Expand />
          </span>
        </button>
      </div>
      <dialog
        className="zoom"
        ref={modal}
        data-lenis-prevent
        aria-label={p.name}
        onClick={() => modal.current?.close()}
      >
        <Image unoptimized fill src={imageFor(p)} alt={p.name} />
        <button className="circle" aria-label="Close photograph">
          <X />
        </button>
      </dialog>
      <div className="split pad info">
        <div className="copy">
          <p className="eyebrow">Choosing this model</p>
          <h2>{family.use}</h2>
          <p>{family.note}</p>
        </div>
        <dl>
          {specList(p).map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      {(p.slug === "gm-1010" || p.slug === "supreme-1020") && (
        <div className="detailMacro">
          <Image
            unoptimized
            fill
            src={p.slug === "gm-1010" ? "/images/gm-detail.webp" : "/images/supreme-detail.webp"}
            alt={p.name + " motor housing and blade detail"}
          />
        </div>
      )}
      <div className="sectionTitle">
        <h2>
          Keep <em>exploring.</em>
        </h2>
        <More href="/products">All products</More>
      </div>
      <ProductCards items={others} />
    </section>
  );
}
