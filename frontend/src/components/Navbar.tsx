"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Camera,
  ChevronDown,
  Heart,
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { CATEGORIES } from "@/data/catalogue";
import { useStore } from "@/context/StoreContext";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    hydrated,
    isLoggedIn,
    profile,
    cartCount,
    wishlistCount,
    logout,
  } = useStore();

  const [catOpen, setCatOpen] = useState(false);
  const [profOpen, setProfOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const catRef = useRef<HTMLDivElement>(null);
  const profRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (catRef.current && !catRef.current.contains(e.target as Node)) {
        setCatOpen(false);
      }
      if (profRef.current && !profRef.current.contains(e.target as Node)) {
        setProfOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Ambassador sign-in uses the same compact storefront search header as the Customer sign-in reference.
  if (pathname === "/ambassador/auth") {
    return (
      <header className="sticky top-0 z-40 bg-surface-container-lowest border-b-4 border-tertiary border-gold-frame">
        <div className="border-t border-outline-variant bg-surface px-4 md:px-8 py-2.5">
          <div className="max-w-4xl mx-auto flex items-center gap-2 sm:gap-3">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                const query = searchText.trim();
                router.push(query ? `/products?q=${encodeURIComponent(query)}` : "/products");
              }}
              className="flex-1 flex items-center gap-2 min-w-0"
            >
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Search products"
                  value={searchText}
                  onChange={(event) => setSearchText(event.target.value)}
                  placeholder="Albums, frames, cotton prints, calendars..."
                  className="w-full rounded-full border border-outline-variant bg-surface-container-lowest pl-10 pr-4 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <button type="submit" aria-label="Search" title="Search" className="w-10 h-10 rounded-full bg-primary text-on-primary inline-flex items-center justify-center hover:bg-secondary transition-colors cursor-pointer shrink-0 shadow-sm">
                <Search className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
            <div className="relative shrink-0" ref={catRef}>
              <button
                type="button"
                onClick={() => setCatOpen((open) => !open)}
                aria-expanded={catOpen}
                className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full border border-tertiary bg-surface-container-lowest font-label text-xs sm:text-sm font-semibold text-primary hover:bg-primary-container transition-colors cursor-pointer shadow-sm"
              >
                <span>Categories</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${catOpen ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>
              <div
                aria-hidden={!catOpen}
                className={`absolute right-0 top-full mt-2 w-72 origin-top-right rounded-2xl border border-black/5 bg-white py-2 text-gray-800 shadow-[0_16px_40px_rgba(0,0,0,0.16)] z-50 transition-all duration-150 ease-out motion-reduce:transition-none ${catOpen ? "pointer-events-auto translate-y-0 scale-100 opacity-100" : "pointer-events-none -translate-y-1 scale-95 opacity-0"}`}
              >
                <div className="flex items-center gap-3 px-4 py-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f5e8c8] text-[#6b3d52]">
                    <Camera className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Explore categories</p>
                    <p className="text-xs text-gray-500">Find the perfect photo product</p>
                  </div>
                </div>
                <div className="mx-3 my-1 border-t border-gray-200" />
                {CATEGORIES.map((category) => (
                  <Link
                    key={category.name}
                    href={`/products?category=${encodeURIComponent(category.name)}`}
                    onClick={() => setCatOpen(false)}
                    tabIndex={catOpen ? 0 : -1}
                    className="block px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-950"
                  >
                    {category.name}
                  </Link>
                ))}
                <div className="mx-3 my-1 border-t border-gray-200" />
                <Link href="/products" onClick={() => setCatOpen(false)} tabIndex={catOpen ? 0 : -1} className="block px-4 py-2.5 text-sm font-semibold text-[#6b3d52] transition-colors hover:bg-gray-100">
                  View all products
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>
    );
  }

  // Manufacturer and the remaining Ambassador portal pages use their own portal headers.
  if (pathname.startsWith("/manufacturer") || pathname.startsWith("/ambassador")) {
    return null;
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchText.trim();
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  }

  const isHome = pathname === "/";
  const isProducts = pathname.startsWith("/products");
  const isWishlist = pathname.startsWith("/wishlist");
  const isCart =
    pathname.startsWith("/cart") || pathname.startsWith("/checkout");
  const isSupport = pathname.startsWith("/support");

  return (
    <header className="sticky top-0 z-40 bg-surface-container-lowest border-b-4 border-tertiary border-gold-frame">
      {/* Row 1: Top Navigation Bar (Logo | Home | Products | Wishlist | Cart | My Profile | Login) */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="w-9 h-9 rounded-md bg-gradient-to-br from-primary to-secondary text-on-primary inline-flex items-center justify-center shadow-sm">
            <Camera className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="font-headline text-lg sm:text-xl font-semibold text-primary tracking-tight">
            Mindful Photography
          </span>
        </Link>

        {/* Horizontal Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5"
        >
          <Link
            href="/"
            className={`px-3.5 py-1.5 rounded-full font-label text-sm font-semibold transition-colors ${
              isHome
                ? "bg-primary text-on-primary"
                : "text-on-surface-variant hover:text-primary"
            }`}
          >
            Home
          </Link>

          <Link
            href="/products"
            className={`px-3.5 py-1.5 rounded-full font-label text-sm font-semibold transition-colors ${
              isProducts
                ? "bg-primary text-on-primary"
                : "text-on-surface-variant hover:text-primary"
            }`}
          >
            Products
          </Link>

          {/* Wishlist with count */}
          <Link
            href="/wishlist"
            className={`inline-flex items-center gap-1.5 font-label text-sm font-semibold transition-colors px-3 py-1.5 rounded-full ${
              isWishlist
                ? "bg-primary text-on-primary"
                : "text-on-surface-variant hover:text-primary"
            }`}
          >
            <Heart className="w-4 h-4" aria-hidden="true" />
            <span>Wishlist</span>
            {hydrated && wishlistCount > 0 && (
              <span
                className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-xs font-semibold tabular-nums ${
                  isWishlist
                    ? "bg-tertiary text-on-tertiary"
                    : "bg-primary-container text-primary"
                }`}
              >
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Cart with count */}
          <Link
            href="/cart"
            className={`inline-flex items-center gap-1.5 font-label text-sm font-semibold transition-colors px-3 py-1.5 rounded-full ${
              isCart
                ? "bg-primary text-on-primary"
                : "text-on-surface-variant hover:text-primary"
            }`}
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Cart</span>
            {hydrated && cartCount > 0 && (
              <span
                className={`inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full text-xs font-semibold tabular-nums ${
                  isCart
                    ? "bg-tertiary text-on-tertiary"
                    : "bg-primary text-on-primary"
                }`}
              >
                {cartCount}
              </span>
            )}
          </Link>

        </nav>

        {/* Right Actions: Login/Profile CTA + Mobile Menu Button */}
        <div className="flex items-center gap-2 shrink-0">
          {hydrated && isLoggedIn ? (
            <div className="relative" ref={profRef}>
              <button
                type="button"
                onClick={() => {
                  setProfOpen((v) => !v);
                  setCatOpen(false);
                }}
                aria-expanded={profOpen}
                aria-haspopup="true"
                className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full bg-gold-shimmer text-on-tertiary font-label text-xs sm:text-sm font-semibold hover:opacity-95 transition-opacity shadow-sm cursor-pointer"
              >
                <User className="w-4 h-4" aria-hidden="true" />
                <span className="max-w-24 truncate">
                  {profile.name.split(" ")[0]}
                </span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${profOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
              <div
                aria-hidden={!profOpen}
                className={`absolute right-0 top-full mt-2 w-72 origin-top-right rounded-2xl border border-black/5 bg-white py-2 text-gray-800 shadow-[0_16px_40px_rgba(0,0,0,0.16)] z-50 transition-all duration-150 ease-out motion-reduce:transition-none ${
                  profOpen
                    ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                    : "pointer-events-none -translate-y-1 scale-95 opacity-0"
                }`}
              >
                <div className="flex items-center gap-3 px-4 py-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f5e8c8] text-[#6b3d52]">
                    <User className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-900">
                      {profile.name || "Customer"}
                    </p>
                    <p className="text-xs text-gray-500">Your account</p>
                  </div>
                </div>

                <div className="mx-3 my-1 border-t border-gray-200" />

                <Link
                  href="/profile?tab=details"
                  onClick={() => setProfOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-gray-100"
                >
                  <User className="h-4 w-4 text-gray-500" aria-hidden="true" />
                  <span>Personal Details &amp; Addresses</span>
                </Link>
                <Link
                  href="/profile?tab=orders"
                  onClick={() => setProfOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-gray-100"
                >
                  <ShoppingBag className="h-4 w-4 text-gray-500" aria-hidden="true" />
                  <span>Order History &amp; Tracking</span>
                </Link>
                <Link
                  href="/support#reviews"
                  onClick={() => setProfOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-gray-100"
                >
                  <Heart className="h-4 w-4 text-gray-500" aria-hidden="true" />
                  <span>Reviews &amp; Ratings</span>
                </Link>
                <Link
                  href="/support#support"
                  onClick={() => setProfOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-gray-100"
                >
                  <Camera className="h-4 w-4 text-gray-500" aria-hidden="true" />
                  <span>Customer Support</span>
                </Link>

                <div className="mx-3 my-1 border-t border-gray-200" />

                <button
                  type="button"
                  onClick={() => {
                    setProfOpen(false);
                    logout();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : (
            <Link
              href="/customer/auth"
              className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-full bg-primary text-on-primary font-label text-xs sm:text-sm font-semibold hover:bg-secondary transition-colors shadow-sm"
            >
              <User className="w-4 h-4" aria-hidden="true" />
              <span>Login</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="lg:hidden w-10 h-10 rounded-md border border-tertiary text-primary inline-flex items-center justify-center hover:bg-primary-container cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Row 2: Persistent Second-Row Search Bar + Categories Dropdown Immediately to the Right of Search Button */}
      <div className="border-t border-outline-variant bg-surface px-4 md:px-8 py-2.5">
        <div className="max-w-4xl mx-auto flex items-center gap-2 sm:gap-3">
          <form
            onSubmit={handleSearchSubmit}
            className="flex-1 flex items-center gap-2 min-w-0"
          >
            <div className="relative flex-1 min-w-0">
              <Search
                className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Albums, frames, cotton prints, calendars..."
                className="w-full rounded-full border border-outline-variant bg-surface-container-lowest pl-10 pr-4 py-2 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <button
              type="submit"
              aria-label="Search"
              title="Search"
              className="w-10 h-10 rounded-full bg-primary text-on-primary inline-flex items-center justify-center hover:bg-secondary transition-colors cursor-pointer shrink-0 shadow-sm"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          {/* Categories Dropdown Immediately to the Right of Search Button */}
          <div className="relative shrink-0" ref={catRef}>
            <button
              type="button"
              onClick={() => {
                setCatOpen((v) => !v);
                setProfOpen(false);
              }}
              aria-expanded={catOpen}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-full border border-tertiary bg-surface-container-lowest font-label text-xs sm:text-sm font-semibold text-primary hover:bg-primary-container transition-colors cursor-pointer shadow-sm"
            >
              <span>Categories</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  catOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            <div
              aria-hidden={!catOpen}
              className={`absolute right-0 top-full mt-2 w-72 origin-top-right rounded-2xl border border-black/5 bg-white py-2 text-gray-800 shadow-[0_16px_40px_rgba(0,0,0,0.16)] z-50 transition-all duration-150 ease-out motion-reduce:transition-none ${
                catOpen
                  ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                  : "pointer-events-none -translate-y-1 scale-95 opacity-0"
              }`}
            >
              <div className="flex items-center gap-3 px-4 py-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f5e8c8] text-[#6b3d52]">
                  <Camera className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Explore categories</p>
                  <p className="text-xs text-gray-500">Find the perfect photo product</p>
                </div>
              </div>

              <div className="mx-3 my-1 border-t border-gray-200" />

              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.name}
                  href={`/products?category=${encodeURIComponent(cat.name)}`}
                  onClick={() => setCatOpen(false)}
                  tabIndex={catOpen ? 0 : -1}
                  className="block px-4 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-100 hover:text-gray-950"
                >
                  {cat.name}
                </Link>
              ))}

              <div className="mx-3 my-1 border-t border-gray-200" />

              <Link
                href="/products"
                onClick={() => setCatOpen(false)}
                tabIndex={catOpen ? 0 : -1}
                className="block px-4 py-2.5 text-sm font-semibold text-[#6b3d52] transition-colors hover:bg-gray-100"
              >
                View all products
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Horizontal Grid Drawer (no vertical sidebar) */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="lg:hidden border-t border-tertiary bg-surface-container-lowest px-4 py-3"
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <Link
              href="/"
              className={`px-3 py-2 rounded-md font-label text-xs font-semibold ${
                isHome
                  ? "bg-primary text-on-primary"
                  : "text-on-surface hover:bg-primary-container"
              }`}
            >
              Home
            </Link>
            <Link
              href="/products"
              className={`px-3 py-2 rounded-md font-label text-xs font-semibold ${
                isProducts
                  ? "bg-primary text-on-primary"
                  : "text-on-surface hover:bg-primary-container"
              }`}
            >
              Products
            </Link>
            <Link
              href="/wishlist"
              className={`px-3 py-2 rounded-md font-label text-xs font-semibold flex items-center justify-between ${
                isWishlist
                  ? "bg-primary text-on-primary"
                  : "text-on-surface hover:bg-primary-container"
              }`}
            >
              <span>Wishlist</span>
              {hydrated && <span>({wishlistCount})</span>}
            </Link>
            <Link
              href="/cart"
              className={`px-3 py-2 rounded-md font-label text-xs font-semibold flex items-center justify-between ${
                isCart
                  ? "bg-primary text-on-primary"
                  : "text-on-surface hover:bg-primary-container"
              }`}
            >
              <span>Cart</span>
              {hydrated && <span>({cartCount})</span>}
            </Link>
            <Link
              href="/support"
              className={`px-3 py-2 rounded-md font-label text-xs font-semibold ${
                isSupport
                  ? "bg-primary text-on-primary"
                  : "text-on-surface hover:bg-primary-container"
              }`}
            >
              Reviews &amp; Support
            </Link>
            <Link
              href="/customer/auth"
              className="px-3 py-2 rounded-md font-label text-xs font-semibold text-primary hover:bg-primary-container"
            >
              {hydrated && isLoggedIn ? "Account Session" : "Login / Register"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
