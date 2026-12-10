"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CatalogueBrowser } from "@/components/CatalogueBrowser";

function ProductsContent() {
  const searchParams = useSearchParams();
  const urlCat = searchParams.get("category") || "All";
  const urlQuery = searchParams.get("q") || "";

  return (
    <main className="flex-1 bg-surface">
      <section className="bg-primary text-on-primary border-b-4 border-tertiary border-gold-frame py-10">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <p className="font-label text-xs font-semibold text-tertiary uppercase tracking-wider">
            Mindful Photography Studio Collection
          </p>
          <h1 className="font-headline text-3xl md:text-4xl font-semibold text-on-primary mt-1">
            Archival Prints, Albums, Frames &amp; Calendars
          </h1>
          <p className="text-sm md:text-base text-on-primary/85 mt-2 max-w-2xl">
            Browse our the standalone products in the current pricing catalogue across five curated
            categories, made to order at our Bengaluru bindery and print lab.
          </p>
        </div>
      </section>

      <CatalogueBrowser
        key={`${urlCat}-${urlQuery}`}
        initialCategory={urlCat}
        initialQuery={urlQuery}
        title="Studio Product Catalogue"
        subtitle="Filter by collection, keyword, or price."
      />
    </main>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 text-sm text-on-surface-variant">
          Loading studio catalogue...
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
