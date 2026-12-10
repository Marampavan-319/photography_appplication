"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDown, Award, BookOpen, Frame, Sparkles, Star } from "lucide-react";
import { CATEGORIES, PRODUCTS, formatINR } from "@/data/catalogue";
import { CatalogueBrowser } from "@/components/CatalogueBrowser";
import { PhotoUploadOrderModal } from "@/components/PhotoUploadOrderModal";
import type { Product } from "@/types/store";
import { PAUSED_PRODUCTS_KEY, readProductStock } from "@/lib/portal-data";

export default function StorefrontHomePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [uploadModalProduct, setUploadModalProduct] = useState<Product | null>(
    null
  );
  const [pausedProductIds, setPausedProductIds] = useState<string[]>([]);
  const [productStock, setProductStock] = useState<Record<string, number>>({});

  // Featured products must obey the same availability state as the full catalogue.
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
    refreshPausedProducts();
    window.addEventListener("mp-portal-data-updated", refreshPausedProducts);
    window.addEventListener("storage", refreshPausedProducts);
    return () => {
      window.removeEventListener("mp-portal-data-updated", refreshPausedProducts);
      window.removeEventListener("storage", refreshPausedProducts);
    };
  }, []);

  const featuredProducts = PRODUCTS.filter((p) => p.featured && !pausedProductIds.includes(p.id) && (productStock[p.id] ?? 0) > 0);

  function handleSelectCategory(cat: string) {
    setSelectedCategory(cat);
    const el = document.getElementById("catalogue");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }

  return (
    <main className="flex-1">
      {/* Deep Burgundy & Plum Hero Matching Stitch Design + Customer Portal Image 1 */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-secondary to-primary text-on-primary border-b-4 border-tertiary border-gold-frame">
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 w-full h-44 md:h-56 opacity-90"
        >
          <defs>
            <linearGradient id="silkCust" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#70234F" stopOpacity="0.75" />
              <stop offset="50%" stopColor="#D78AA9" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#541638" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <path
            fill="url(#silkCust)"
            d="M0,192 C280,290 540,90 880,180 C1140,248 1320,120 1440,80 L1440,320 L0,320 Z"
          />
          <path
            fill="none"
            stroke="#D9A45B"
            strokeWidth="2"
            strokeOpacity="0.8"
            d="M0,205 C300,295 560,100 900,188 C1150,252 1330,130 1440,92"
          />
        </svg>

        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-5 flex flex-col gap-5">
            <span className="self-start px-3.5 py-1 rounded-full bg-primary/80 border border-tertiary font-label text-xs font-semibold text-on-primary">
              Bengaluru Fine-Art Print Studio
            </span>
            <h1 className="font-headline text-4xl md:text-5xl font-semibold text-on-primary leading-tight tracking-tight text-balance">
              Heirloom Frames &amp; Archival Albums for Your Story.
            </h1>
            <p className="text-base text-on-primary/90 leading-relaxed max-w-prose">
              From raw mulberry silk wedding albums to 310gsm cotton rag prints
              and solid walnut frames—Mindful Photography crafts keepsakes meant
              to be held for generations.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#catalogue"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gold-shimmer text-on-tertiary font-label text-sm font-semibold shadow-md hover:opacity-95 transition-opacity"
              >
                <span>Explore Products</span>
                <ArrowDown className="w-4 h-4" aria-hidden="true" />
              </a>
              {!pausedProductIds.includes("mp-wa-01") && (productStock["mp-wa-01"] ?? 0) > 0 && (
                <Link
                  href="/products/mp-wa-01"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-secondary text-on-secondary border border-tertiary font-label text-sm font-semibold hover:opacity-95 transition-opacity"
                >
                  <span>View Bestseller</span>
                </Link>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl overflow-hidden border-4 border-tertiary border-gold-frame shadow-xl bg-primary">
              <img
                src="/images/portal_customer.jpg"
                alt="Customer browsing Mindful Photography keepsake albums, walnut frames, and photo calendars"
                className="w-full h-72 sm:h-80 md:h-[420px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Brand Introduction Strip */}
      <section className="bg-surface border-b border-outline-variant py-10">
        <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 flex items-start gap-4 shadow-sm">
            <span className="w-10 h-10 rounded-full bg-primary-container text-primary inline-flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-headline text-lg font-semibold text-primary">
                Hand-Bound Mulberry Silk &amp; Linen
              </h2>
              <p className="text-sm text-on-surface-variant mt-1">
                Seamless 180-degree layflat spreads crafted with acid-free
                archival core sheets.
              </p>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 flex items-start gap-4 shadow-sm">
            <span className="w-10 h-10 rounded-full bg-primary-container text-primary inline-flex items-center justify-center shrink-0">
              <Frame className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-headline text-lg font-semibold text-primary">
                Solid Walnut &amp; Brushed Brass
              </h2>
              <p className="text-sm text-on-surface-variant mt-1">
                Hand-finished Indian walnut joinery paired with anti-glare
                museum glass.
              </p>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 flex items-start gap-4 shadow-sm">
            <span className="w-10 h-10 rounded-full bg-primary-container text-primary inline-flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-headline text-lg font-semibold text-primary">
                3-Point Studio Quality Check
              </h2>
              <p className="text-sm text-on-surface-variant mt-1">
                Every print and keepsake is inspected in Bengaluru before
                insured dispatch.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Product Categories Horizontal Strip (No Gift Products or Canvas Prints) */}
      <section className="bg-primary-container border-b border-outline-variant py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <h2 className="font-headline text-3xl md:text-4xl font-semibold text-secondary">
                Browse by Collection
              </h2>
              <p className="text-sm md:text-base text-on-surface-variant mt-1">
                Five curated product categories crafted to order.
              </p>
            </div>
            <Link
              href="/products"
              className="font-label text-sm font-semibold text-primary hover:text-secondary underline self-start sm:self-auto"
            >
              Open Full Catalogue →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => handleSelectCategory(cat.name)}
                  className={`group bg-surface-container-lowest rounded-xl p-2.5 text-center transition-all shadow-sm cursor-pointer ${
                    isSelected
                      ? "border-2 border-primary ring-2 ring-tertiary/50"
                      : "border border-outline-variant hover:border-tertiary"
                  }`}
                >
                  <div className="overflow-hidden rounded-lg mb-2.5">
                    <img
                      src={cat.img}
                      alt={cat.name}
                      className="w-full h-28 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <span className="block font-label text-sm font-semibold text-primary group-hover:text-secondary">
                    {cat.name}
                  </span>
                  <span className="block text-xs text-on-surface-variant mt-0.5">
                    {cat.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Studio Editions */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 pt-12 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-secondary uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5 text-tertiary" aria-hidden="true" />
              <span>Studio Signature Picks</span>
            </span>
            <h2 className="font-headline text-3xl md:text-4xl font-semibold text-secondary">
              Featured Studio Editions
            </h2>
            <p className="text-sm md:text-base text-on-surface-variant mt-1">
              Our most requested keepsakes for weddings and homes.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredProducts.map((product) => (
            <article
              key={product.id}
              className="bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div>
                <Link
                  href={`/products/${product.id}`}
                  className="block overflow-hidden"
                >
                  <img
                    src={product.img}
                    alt={product.name}
                    className="w-full h-64 object-cover hover:scale-[1.02] transition-transform duration-300"
                  />
                </Link>
                <div className="p-6">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-xs font-semibold text-secondary">
                      {product.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant">
                      <Star
                        className="w-3.5 h-3.5 fill-tertiary text-tertiary"
                        aria-hidden="true"
                      />
                      {product.rating.toFixed(1)}
                    </span>
                  </div>
                  <Link href={`/products/${product.id}`}>
                    <h3 className="font-headline text-xl font-semibold text-primary mt-1 hover:text-secondary transition-colors">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="text-sm text-on-surface-variant mt-1.5 leading-relaxed">
                    {product.description}
                  </p>
                </div>
              </div>
              <div className="px-6 pb-6 flex items-center justify-between gap-3">
                <span className="font-title text-xl font-semibold text-primary tabular-nums">
                  {product.priceOnRequest ? "Price on Request" : formatINR(product.price)}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setUploadModalProduct(product)}
                    className="px-4 py-2 rounded-full border border-tertiary text-primary font-label text-xs font-semibold hover:bg-primary-container transition-colors cursor-pointer"
                  >
                    Add to Cart
                  </button>
                  <Link
                    href={`/products/${product.id}`}
                    className="px-5 py-2 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-secondary transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Full Product Catalogue (ONLY existing 10 non-gift, non-canvas products) */}
      <CatalogueBrowser
        activeCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />

      {/* Customer Testimonials */}
      <section className="bg-primary-container border-y border-outline-variant py-12">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <h2 className="font-headline text-3xl md:text-4xl font-semibold text-secondary">
                Customer Testimonials
              </h2>
              <p className="text-sm md:text-base text-on-surface-variant mt-1">
                Reflections from couples and families across India.
              </p>
            </div>
            <Link
              href="/support#reviews"
              className="font-label text-sm font-semibold text-primary hover:text-secondary underline"
            >
              Read &amp; Submit Reviews →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <blockquote className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 flex flex-col justify-between gap-4 shadow-sm">
              <p className="text-sm md:text-base text-on-surface leading-relaxed">
                “Our wedding album arrived wrapped in linen with the most
                delicate gold embossing. Every page feels like a gallery piece.”
              </p>
              <footer className="font-label text-xs font-semibold text-primary">
                Meera &amp; Karthik Nair · Bengaluru
              </footer>
            </blockquote>
            <blockquote className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 flex flex-col justify-between gap-4 shadow-sm">
              <p className="text-sm md:text-base text-on-surface leading-relaxed">
                “Being able to track my layflat photo album from quality
                inspection right through to dispatch gave me complete peace of
                mind.”
              </p>
              <footer className="font-label text-xs font-semibold text-primary">
                Rohan Deshmukh · Pune
              </footer>
            </blockquote>
            <blockquote className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 flex flex-col justify-between gap-4 shadow-sm">
              <p className="text-sm md:text-base text-on-surface leading-relaxed">
                “The walnut frames and cotton matte prints transformed our
                living room wall. The warmth and color accuracy are unmatched.”
              </p>
              <footer className="font-label text-xs font-semibold text-primary">
                Priya Kulkarni · Mumbai
              </footer>
            </blockquote>
          </div>
        </div>
      </section>
      {/* Ambassador Application Call to Action */}
      <section className="bg-surface border-y border-outline-variant py-14">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="relative overflow-hidden rounded-2xl border-4 border-tertiary border-gold-frame bg-gradient-to-br from-primary via-secondary to-primary px-6 py-10 text-center shadow-lg sm:px-10 md:py-14">
            <div className="relative z-10 mx-auto max-w-3xl">
              <span className="inline-flex rounded-full border border-tertiary bg-white/10 px-3 py-1 text-xs font-semibold text-on-primary">
                Mindful Photography Partner Program
              </span>
              <h2 className="mt-4 font-headline text-3xl font-semibold leading-tight text-on-primary md:text-4xl">
                Share your passion. Become an Ambassador.
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-on-primary/85 md:text-base">
                Love photography and meaningful keepsakes? Apply to partner with
                Mindful Photography and introduce our collections to your community.
              </p>
              <Link
                href="/ambassador/request"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-gold-shimmer px-7 py-3.5 font-label text-sm font-semibold text-on-tertiary shadow-md transition-opacity hover:opacity-95"
              >
                Apply to Become an Ambassador
                <ArrowDown className="h-4 w-4 -rotate-90" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PhotoUploadOrderModal
        product={uploadModalProduct}
        onClose={() => setUploadModalProduct(null)}
      />
    </main>
  );
}
