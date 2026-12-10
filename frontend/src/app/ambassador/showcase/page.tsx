"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search, Package, ArrowUpDown } from "lucide-react";
import { CATEGORIES, PRODUCTS, formatINR } from "@/data/catalogue";
import { AMBASSADOR_SESSION_KEY, getAmbassadorSession } from "@/lib/ambassador-demo";
import { PAUSED_PRODUCTS_KEY, readProductStock } from "@/lib/portal-data";

export default function AmbassadorShowcasePage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [pausedProductIds, setPausedProductIds] = useState<string[]>([]);
  const [productStock, setProductStock] = useState<Record<string, number>>({});

  useEffect(() => {
    const refreshPausedProducts = () => {
      try {
        const stored = window.localStorage.getItem(PAUSED_PRODUCTS_KEY);
        const parsed: unknown = stored ? JSON.parse(stored) : [];
        setPausedProductIds(Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : []);
        setProductStock(readProductStock());
      } catch {
        setPausedProductIds([]);
        setProductStock(readProductStock());
      }
    };
    const timer = window.setTimeout(refreshPausedProducts, 0);
    window.addEventListener("mp-portal-data-updated", refreshPausedProducts);
    window.addEventListener("storage", refreshPausedProducts);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("mp-portal-data-updated", refreshPausedProducts);
      window.removeEventListener("storage", refreshPausedProducts);
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const session = getAmbassadorSession();
      if (!session) {
        window.localStorage.removeItem(AMBASSADOR_SESSION_KEY);
        router.replace("/ambassador/auth");
        return;
      }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [router]);

  const products = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = PRODUCTS.filter((product) =>
      !pausedProductIds.includes(product.id) && (productStock[product.id] ?? 0) > 0 &&
      (category === "All" || product.category === category) &&
      (!term || product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term))
    );
    if (sortBy === "price-low") return [...filtered].sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") return [...filtered].sort((a, b) => b.price - a.price);
    return filtered;
  }, [category, query, sortBy, pausedProductIds, productStock]);

  if (!ready) return <main className="min-h-screen grid place-items-center text-on-surface-variant">Opening product showcase...</main>;

  return (
    <main className="min-h-screen bg-surface text-on-surface">
      <header className="sticky top-0 z-30 border-b-4 border-tertiary border-gold-frame bg-surface-container-lowest">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-8">
          <div className="min-w-0">
            <p className="font-headline text-xl font-semibold text-primary">Mindful Photography</p>
            <p className="text-sm font-semibold text-secondary">Ambassador Product Showcase</p>
          </div>
          <Link href="/ambassador/dashboard" className="inline-flex shrink-0 items-center gap-2 rounded-full border border-outline-variant px-4 py-2 text-sm font-semibold text-primary hover:bg-primary-container">
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
        </div>
      </header>

      <section className="bg-gradient-to-br from-primary via-secondary to-primary text-on-primary">
        <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-on-primary/80"><Package className="h-4 w-4" /> Product presentation</span>
          <h1 className="mt-2 font-headline text-3xl font-semibold md:text-4xl">Explore Our Collections</h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-on-primary/85 md:text-base">
            Browse the official Mindful Photography catalogue. Product details and displayed prices reflect the current catalogue.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">
        <div className="mb-6 flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setCategory("All")} className={`rounded-full px-4 py-2 text-sm font-semibold ${category === "All" ? "bg-primary text-on-primary" : "border border-outline-variant bg-surface-container-lowest text-primary"}`}>All Products</button>
            {CATEGORIES.map((item) => (
              <button key={item.name} onClick={() => setCategory(item.name)} className={`rounded-full px-4 py-2 text-sm font-semibold ${category === item.name ? "bg-primary text-on-primary" : "border border-outline-variant bg-surface-container-lowest text-primary"}`}>{item.name}</button>
            ))}
          </div>
          <div className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-3 sm:flex-row">
            <label className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products, materials or categories..." aria-label="Search products" className="w-full rounded-full border border-outline-variant bg-surface py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary" />
            </label>
            <label className="relative flex items-center">
              <ArrowUpDown className="pointer-events-none absolute left-3 h-4 w-4 text-primary" />
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Sort products" className="w-full rounded-full border border-outline-variant bg-surface py-2.5 pl-9 pr-4 text-sm font-semibold text-primary sm:w-auto">
                <option value="featured">Sort: Featured</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </label>
          </div>
          <p className="text-sm text-on-surface-variant">{products.length} {products.length === 1 ? "product" : "products"} available</p>
        </div>

        {products.length ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {products.map((product) => (
              <article key={product.id} className="flex h-full flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-sm transition-shadow hover:shadow-md">
                <Link href={`/ambassador/showcase/${product.id}`} className="block overflow-hidden">
                  <img src={product.img} alt={product.name} className="h-60 w-full object-cover transition-transform duration-300 hover:scale-[1.02]" />
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-primary-container px-3 py-1 text-xs font-semibold text-primary">{product.category}</span>
                    <span className="text-xs font-semibold text-on-surface-variant">{product.availability}</span>
                  </div>
                  <Link href={`/ambassador/showcase/${product.id}`} className="mt-3 font-headline text-xl font-semibold text-primary hover:text-secondary">{product.name}</Link>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-on-surface-variant">{product.description}</p>
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-outline-variant pt-4">
                    <span className="font-headline text-xl font-semibold text-primary">{formatINR(product.price)}</span>
                    <Link href={`/ambassador/showcase/${product.id}`} className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-secondary">View Details</Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-16 text-center">
            <h2 className="font-headline text-2xl font-semibold text-primary">No matching products</h2>
            <p className="mt-2 text-sm text-on-surface-variant">Try another search term or category.</p>
            <button onClick={() => { setQuery(""); setCategory("All"); setSortBy("featured"); }} className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary">Clear Filters</button>
          </div>
        )}
      </section>
      <footer className="border-t border-outline-variant bg-surface-container-lowest py-5 text-center text-xs text-on-surface-variant">Product showcase · Read-only browsing experience</footer>
    </main>
  );
}
