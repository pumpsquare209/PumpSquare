"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Droplets,
  Factory,
  Gauge,
  Layers3,
  ShieldCheck,
  Ship,
} from "lucide-react";
import Reveal from "@/components/ui/Reveal";
import ProductImage from "@/components/products/ProductImage";
import type { ProductSummary } from "@/lib/products";

type SeimCategory = {
  name: string;
  productSlug: string;
  description: string;
  icon: typeof Droplets;
};

const categories: SeimCategory[] = [
  {
    name: "SEIM Lift Pumps",
    productSlug: "2sp-series",
    description: "Explore SEIM pump products supplied for lubrication and fluid-transfer duties.",
    icon: Droplets,
  },
  {
    name: "SEIM O&G Pumps",
    productSlug: "pcxa-series",
    description: "Explore SEIM pump products for fuel, diesel oil and oil & gas applications.",
    icon: Gauge,
  },
  {
    name: "SEIM Industrial",
    productSlug: "2sp-ls-series",
    description: "Explore SEIM industrial pump products for demanding lubrication systems.",
    icon: Factory,
  },
  {
    name: "SEIM Marine",
    productSlug: "pdp-series",
    description: "Explore SEIM pump products supplied for marine and shipboard duties.",
    icon: Ship,
  },
  {
    name: "SEIM Flowmeters",
    productSlug: "mpvb-flowmeters",
    description: "Explore the existing SEIM MPVB flowmeter product range.",
    icon: Gauge,
  },
  {
    name: "SEIM Relief Valves",
    productSlug: "bvpa-valves",
    description: "Explore SEIM BVPA valve products designed for pump overpressure protection.",
    icon: ShieldCheck,
  },
  {
    name: "SEIM Other Products",
    productSlug: "vmp-valves",
    description: "Explore additional SEIM valves and associated products available through Pumpsquare.",
    icon: Layers3,
  },
];

function findProduct(products: ProductSummary[], slug: string) {
  return products.find((product) => product.slug === slug) ?? null;
}

export default function SeimShowcase({ products }: { products: ProductSummary[] }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedCategory = categories[selectedIndex];
  const selectedProduct = findProduct(products, selectedCategory.productSlug);

  return (
    <section aria-labelledby="seim-showcase-heading" className="bg-white py-4 sm:py-6 lg:py-8">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-primary">SEIM Products</p>
            <h2
              id="seim-showcase-heading"
              className="mt-3 font-display text-3xl font-extrabold leading-[1.15] tracking-tight text-primary-deep sm:text-4xl"
            >
              Pumps We Trade and Provide Value Addition Services to Our Customers
            </h2>
            <span aria-hidden="true" className="mx-auto mt-4 block h-1 w-16 rounded-full bg-accent" />
          </div>
        </Reveal>

        <div className="mt-8 grid overflow-hidden rounded-2xl border border-line bg-white shadow-[0_8px_30px_rgba(0,59,92,0.08)] lg:grid-cols-[35%_65%]">
          <div className="border-b border-line bg-white p-3 sm:p-4 lg:border-b-0 lg:border-r lg:p-5">
            <div role="tablist" aria-label="SEIM product categories" className="flex flex-col gap-2">
              {categories.map((category, index) => {
                const selected = index === selectedIndex;
                const Icon = category.icon;
                return (
                  <button
                    key={category.name}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls="seim-product-panel"
                    onClick={() => setSelectedIndex(index)}
                    className={`group relative flex min-h-12 w-full items-center justify-between gap-3 border-b px-3 py-3 text-left text-sm font-semibold transition-colors duration-200 last:border-b-0 ${
                      selected
                        ? "border-line bg-primary-soft/45 text-primary-deep before:absolute before:inset-y-1 before:left-0 before:w-1 before:rounded-r-full before:bg-accent"
                        : "border-line text-muted hover:bg-primary-soft/25 hover:text-primary-deep"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon
                        aria-hidden="true"
                        className={`size-5 shrink-0 transition-colors ${selected ? "text-primary" : "text-silver group-hover:text-primary"}`}
                      />
                      <span>{category.name}</span>
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      className={`size-4 shrink-0 transition-all duration-200 ${selected ? "text-accent" : "text-silver group-hover:translate-x-0.5 group-hover:text-primary"}`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div
            id="seim-product-panel"
            role="tabpanel"
            aria-live="polite"
            className="grid items-center gap-6 p-6 transition-opacity duration-300 sm:p-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8 lg:p-10"
          >
            <div>
              <h3 className="font-display text-2xl font-bold tracking-tight text-primary-deep sm:text-3xl">
                {selectedCategory.name}
              </h3>
              <span aria-hidden="true" className="mt-4 block h-1 w-16 rounded-full bg-accent" />
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
                {selectedProduct?.summary || selectedCategory.description}
              </p>
              <Link
                href={`/products/${selectedCategory.productSlug}`}
                className="mt-6 inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2.5 text-sm font-semibold text-primary-deep transition-colors hover:bg-accent-dark focus-visible:outline-offset-4"
              >
                Explore Products
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </div>

            <div className="flex min-h-[190px] items-center justify-center lg:min-h-[250px]">
              {selectedProduct?.image ? (
                <ProductImage
                  src={selectedProduct.image}
                  alt={`${selectedCategory.name} product`}
                  width={520}
                  height={300}
                  className="max-h-[230px] w-full object-contain lg:max-h-[270px]"
                  sizes="(min-width: 1024px) 38vw, 90vw"
                />
              ) : (
                <ProductImage
                  src="/images/seim_logo.png"
                  alt="SEIM Products"
                  width={240}
                  height={180}
                  className="h-[150px] w-auto object-contain"
                  sizes="240px"
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
