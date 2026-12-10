"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Star, ShoppingBag } from "lucide-react";
import type { Product } from "@/types/store";
import { formatINR } from "@/data/catalogue";
import { useStore } from "@/context/StoreContext";
import { PhotoUploadOrderModal } from "@/components/PhotoUploadOrderModal";
import { isProductOutOfStock } from "@/lib/portal-data";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { isWishlisted, toggleWishlist, hydrated } = useStore();
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [outOfStock, setOutOfStock] = useState(false);

  useEffect(() => {
    const refreshStock = () => setOutOfStock(isProductOutOfStock(product.id));
    refreshStock();
    window.addEventListener("mp-portal-data-updated", refreshStock);
    window.addEventListener("storage", refreshStock);
    return () => {
      window.removeEventListener("mp-portal-data-updated", refreshStock);
      window.removeEventListener("storage", refreshStock);
    };
  }, [product.id]);
  const saved = hydrated ? isWishlisted(product.id) : false;

  return (
    <>
      <article className="bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between h-full">
        <div>
          <Link
            href={`/products/${product.id}`}
            className="block overflow-hidden"
          >
            <img
              src={product.img}
              alt={product.name}
              className="w-full h-56 object-cover hover:scale-[1.02] transition-transform duration-300"
            />
          </Link>
          <div className="p-6 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-xs font-semibold">
                {product.category}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full font-label text-xs font-semibold ${
                  outOfStock
                    ? "bg-error-container text-error"
                    : product.availability === "In Stock"
                    ? "bg-primary/10 text-primary"
                    : product.availability === "Limited Stock"
                    ? "bg-tertiary-container text-on-tertiary-container"
                    : "bg-primary-container text-secondary"
                }`}
              >
                {outOfStock ? "Out of Stock" : product.availability}
              </span>
            </div>

            <Link href={`/products/${product.id}`}>
              <h3 className="font-headline text-xl font-semibold text-primary hover:text-secondary transition-colors mt-1">
                {product.name}
              </h3>
            </Link>

            <p className="text-sm text-on-surface-variant leading-relaxed">
              {product.description}
            </p>

            <div className="flex items-center justify-between pt-2">
              <p className="font-title text-xl font-semibold text-primary tabular-nums">
                {product.priceOnRequest ? "Price on Request" : formatINR(product.price)}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-on-surface-variant">
                <Star
                  className="w-3.5 h-3.5 fill-tertiary text-tertiary"
                  aria-hidden="true"
                />
                <span className="tabular-nums">{product.rating.toFixed(1)}</span>
                <span>({product.reviewCount})</span>
              </span>
            </div>
          </div>
        </div>

        <footer className="px-6 pb-6 pt-3 border-t border-outline-variant flex items-center gap-2">
          <button
            type="button"
            onClick={() => setUploadModalOpen(true)}
            disabled={outOfStock || product.priceOnRequest}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-secondary transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{outOfStock ? "Out of Stock" : product.priceOnRequest ? "Quote Required" : "Add to Cart"}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={
              saved
                ? `Remove ${product.name} from Wishlist`
                : `Add ${product.name} to Wishlist`
            }
            aria-pressed={saved}
            className={`w-10 h-10 rounded-full border inline-flex items-center justify-center transition-colors cursor-pointer ${
              saved
                ? "border-primary bg-primary-container text-primary"
                : "border-outline-variant text-primary hover:bg-primary-container"
            }`}
          >
            <Heart
              className={`w-4 h-4 ${saved ? "fill-primary text-primary" : ""}`}
              aria-hidden="true"
            />
          </button>

          <Link
            href={`/products/${product.id}`}
            className="px-4 py-2.5 rounded-full border border-tertiary text-primary font-label text-xs font-semibold hover:bg-primary-container transition-colors whitespace-nowrap"
          >
            View Details
          </Link>
        </footer>
      </article>

      <PhotoUploadOrderModal
        product={uploadModalOpen && !outOfStock ? product : null}
        onClose={() => setUploadModalOpen(false)}
      />
    </>
  );
}
