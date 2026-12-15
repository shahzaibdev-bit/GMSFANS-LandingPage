"use client";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Search, X } from "lucide-react";
import { useState } from "react";
import { PRODUCTS, FAMILIES, Product, imageFor, familyById } from "@/lib/products";
import { Reveal } from "../ui/Actions";
export function Tile({ p }: { p: Product }) {
  return (
    <Link className="productLink" href={"/products/" + p.slug}>
      <div className="plate">
        <Image unoptimized src={imageFor(p)} alt={p.finish + " " + p.name} fill />
      </div>
      <div className="tileLabel">
        <small>
          {String(p.page - 1).padStart(2, "0")}
          <i />
          {familyById(p.family).name}
        </small>
        <span className="circle">
          <ArrowUpRight />
        </span>
      </div>
      <h3>{p.name}</h3>
      <p>{p.detail}</p>
    </Link>
  );
}
export function ProductCards({ items }: { items: Product[] }) {
  return (
    <div className="gridFans">
      {items.map((p, i) => (
        <Reveal key={p.slug} delay={(i % 3) * 0.055}>
          <Tile p={p} />
        </Reveal>
      ))}
    </div>
  );
}
export function ProductIndex({ param }: { param?: string }) {
  const [search, filter] = useState("");
  const family = FAMILIES.find((f) => f.id === param);
  const normal = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const items = PRODUCTS.filter(
    (p) =>
      (!family || p.family === family.id) &&
      normal([p.name, p.finish, p.detail, p.size, familyById(p.family).name].join(" ")).includes(normal(search)),
  );
  return (
    <section className="wrap pad catalog">
      <p className="eyebrow">GMS Industries / 2027</p>
      <div className="sectionTitle">
        <h1>
          Product <em>catalogue.</em>
        </h1>
        <label className="search">
          <Search size={20} />
          <input
            type="search"
            aria-label="Search catalogue"
            placeholder="Model, product or finish"
            value={search}
            onChange={(e) => filter(e.target.value)}
          />
          {search && (
            <button onClick={() => filter("")} aria-label="Clear search">
              <X size={18} />
            </button>
          )}
        </label>
      </div>
      <nav className="filters" aria-label="Filter by type">
        {[{ id: "", name: "All products" }, ...FAMILIES].map((f) => (
          <Link
            key={f.id}
            href={f.id ? "/products?family=" + f.id : "/products"}
            scroll={false}
            aria-current={(family?.id ?? "") === f.id ? "true" : undefined}
          >
            {f.name}
          </Link>
        ))}
      </nav>
      <div className="filterHint" role="status">
        <span>
          {items.length} {items.length === 1 ? "product" : "products"}
        </span>
        {items.length === 0
          ? "Try a different model or clear the search."
          : (family?.note ?? "Browse the complete range of GMS fans and home appliances.")}
      </div>
      <ProductCards items={items} />
    </section>
  );
}
