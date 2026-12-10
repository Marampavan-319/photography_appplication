"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { getProductById, formatINR } from "@/data/catalogue";
import { AMBASSADOR_SESSION_KEY, getAmbassadorSession } from "@/lib/ambassador-demo";
import { isProductPaused, isProductOutOfStock } from "@/lib/portal-data";

export default function AmbassadorShowcaseProductPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const [ready, setReady] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [outOfStock, setOutOfStock] = useState(false);
  const [availabilityReady, setAvailabilityReady] = useState(false);
  const product = getProductById(params.id);

  useEffect(() => {
    const refreshAvailability = () => {
      setPaused(isProductPaused(params.id));
      setOutOfStock(isProductOutOfStock(params.id));
    };
    const timer = window.setTimeout(() => {
      refreshAvailability();
      setAvailabilityReady(true);
    }, 0);
    window.addEventListener("mp-portal-data-updated", refreshAvailability);
    window.addEventListener("storage", refreshAvailability);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("mp-portal-data-updated", refreshAvailability);
      window.removeEventListener("storage", refreshAvailability);
    };
  }, [params.id]);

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

  if (!ready || !availabilityReady) return <main className="min-h-screen grid place-items-center text-on-surface-variant">Opening product details...</main>;

  if (!product) {
    return (
      <main className="min-h-screen bg-surface px-4 py-16 text-center">
        <h1 className="font-headline text-3xl font-semibold text-primary">Product Not Found</h1>
        <Link href="/ambassador/showcase" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-on-primary"><ArrowLeft className="h-4 w-4" /> Return to Showcase</Link>
      </main>
    );
  }

  if (paused || outOfStock) {
    return (
      <main className="min-h-screen bg-surface px-4 py-16 text-center">
        <h1 className="font-headline text-3xl font-semibold text-primary">{outOfStock ? "Product Out of Stock" : "Product Temporarily Unavailable"}</h1>
        <p className="mt-3 text-sm text-on-surface-variant">{outOfStock ? "This product is currently out of stock and is hidden from the showcase until stock is replenished." : "This product has been paused by the Manufacturer and is not available for promotion."}</p>
        <Link href="/ambassador/showcase" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-on-primary"><ArrowLeft className="h-4 w-4" /> Return to Showcase</Link>
      </main>
    );
  }

  const gallery = product.gallery.length ? product.gallery : [product.img];
  const activeImage = gallery[selectedImage] || product.img;

  return (
    <main className="min-h-screen bg-surface text-on-surface">
      <header className="sticky top-0 z-30 border-b-4 border-tertiary border-gold-frame bg-surface-container-lowest">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-8">
          <div>
            <p className="font-headline text-xl font-semibold text-primary">Mindful Photography</p>
            <p className="text-sm font-semibold text-secondary">Ambassador Product Showcase</p>
          </div>
          <Link href="/ambassador/showcase" className="inline-flex shrink-0 items-center gap-2 rounded-full border border-outline-variant px-4 py-2 text-sm font-semibold text-primary hover:bg-primary-container"><ArrowLeft className="h-4 w-4" /> Back to Products</Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8 md:py-10">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-on-surface-variant">
          <Link href="/ambassador/showcase" className="hover:text-primary">Product Showcase</Link><span>/</span><span className="text-primary">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-12">
          <section>
            <div className="overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest">
              <img src={activeImage} alt={product.name} className="h-[320px] w-full object-cover sm:h-[460px]" />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {gallery.map((image, index) => (
                <button key={image + index} type="button" onClick={() => setSelectedImage(index)} aria-label={`Show product image ${index + 1}`} aria-pressed={selectedImage === index} className={`overflow-hidden rounded-xl border-2 ${selectedImage === index ? "border-primary" : "border-outline-variant"}`}>
                  <img src={image} alt={`${product.name} view ${index + 1}`} className="h-24 w-full object-cover sm:h-28" />
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-primary-container px-3 py-1 text-xs font-semibold text-primary">{product.category}</span>
              <span className="text-sm font-semibold text-on-surface-variant">{product.availability}</span>
            </div>
            <h1 className="mt-4 font-headline text-3xl font-semibold leading-tight text-primary sm:text-4xl">{product.name}</h1>
            <p className="mt-4 font-headline text-3xl font-semibold text-primary">{formatINR(product.price)}</p>
            <p className="mt-4 text-base leading-relaxed text-on-surface-variant">{product.description}</p>

            <div className="mt-6 space-y-4 border-t border-outline-variant pt-5">
              <h2 className="font-headline text-xl font-semibold text-primary">Product Information</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-surface p-4"><p className="text-xs font-semibold uppercase text-on-surface-variant">{product.dimensionsLabel}</p><p className="mt-1 text-sm font-semibold text-primary">{product.optionGroups[0]?.choices.join(" · ") || "See product description"}</p></div>
                <div className="rounded-xl bg-surface p-4"><p className="text-xs font-semibold uppercase text-on-surface-variant">{product.materialLabel}</p><p className="mt-1 text-sm font-semibold text-primary">{product.optionGroups[1]?.choices.join(" · ") || "See product description"}</p></div>
              </div>
              {product.allowMonogram && (
                <div className="rounded-xl bg-surface p-4">
                  <p className="text-sm font-semibold text-primary">{product.monogramLabel || "Personalisation available"}</p>
                  <p className="mt-1 text-sm text-on-surface-variant">Personalisation options are selected by customers when placing an order.</p>
                </div>
              )}
            </div>

            <div className="mt-6 rounded-xl border border-primary/20 bg-primary-container/50 p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <div><p className="text-sm font-semibold text-primary">Product presentation view</p><p className="mt-1 text-sm leading-relaxed text-on-surface-variant">This page is for product demonstration only. Purchasing, customer accounts and customer-service actions are not part of the Ambassador Showcase.</p></div>
              </div>
            </div>
          </section>
        </div>

        <div className="mt-10 flex flex-wrap justify-between gap-3 border-t border-outline-variant pt-6">
          <Link href="/ambassador/showcase" className="inline-flex items-center gap-2 rounded-full border border-outline-variant px-5 py-3 text-sm font-semibold text-primary hover:bg-primary-container"><ArrowLeft className="h-4 w-4" /> Back to Products</Link>
          <Link href="/ambassador/dashboard" className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-on-primary hover:bg-secondary">Back to Ambassador Dashboard</Link>
        </div>
      </div>
    </main>
  );
}
