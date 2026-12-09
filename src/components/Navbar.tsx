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
import { UserAvatar } from "@/components/UserAvatar";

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
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const catRef = useRef<HTMLDivElement>(null);
  const profRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (catRef.current && !catRef.current.contains(e.target as Node)) {
        setCatOpen(false);
      }
      if (profRef.current && !profRef.current.contains(e.target as Node)) {
        setProfOpen(false);
      }
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) {
        setAvatarMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Manufacturer & Ambassador portals render their own dedicated Stitch horizontal headers
  if (
    pathname.startsWith("/manufacturer") ||
    pathname.startsWith("/ambassador")
  ) {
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
  const isProfile = pathname.startsWith("/profile");
  const isSupport = pathname.startsWith("/support");

  return (
    <header className="sticky top-0 z-40 bg-surface-container-lowest border-b-4 border-tertiary border-gold-frame">
      {/* Row 1: Top Navigation Bar */}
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

          {/* Wishlist with count — visible ONLY when Customer is logged in */}
          {hydrated && isLoggedIn && (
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
              {wishlistCount > 0 && (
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
          )}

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

          {/* My Profile Dropdown */}
          <div className="relative" ref={profRef}>
            <button
              type="button"
              onClick={() => {
                setProfOpen((v) => !v);
                setCatOpen(false);
                setAvatarMenuOpen(false);
              }}
              aria-expanded={profOpen}
              className={`inline-flex items-center gap-1 font-label text-sm font-semibold transition-colors px-3 py-1.5 rounded-full cursor-pointer ${
                isProfile || isSupport
                  ? "bg-primary text-on-primary"
                  : "text-on-surface-variant hover:text-primary"
              }`}
            >
              <span>My Profile</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  profOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>
            {profOpen && (
              <div className="absolute right-0 mt-3 w-60 bg-surface-container-lowest rounded-md border-4 border-tertiary border-gold-frame shadow-lg py-2 z-50">
                <Link
                  href="/profile?tab=details"
                  onClick={() => setProfOpen(false)}
                  className="block px-4 py-2 text-sm text-on-surface hover:bg-primary-container hover:text-primary"
                >
                  Personal Details &amp; Addresses
                </Link>
                <Link
                  href="/profile?tab=orders"
                  onClick={() => setProfOpen(false)}
                  className="block px-4 py-2 text-sm text-on-surface hover:bg-primary-container hover:text-primary"
                >
                  Order History &amp; Tracking
                </Link>
                <Link
                  href="/profile?tab=ambassador"
                  onClick={() => setProfOpen(false)}
                  className="block px-4 py-2 text-sm text-on-surface hover:bg-primary-container hover:text-primary"
                >
                  Apply / Track Ambassador
                </Link>
                <Link
                  href="/support#reviews"
                  onClick={() => setProfOpen(false)}
                  className="block px-4 py-2 text-sm text-on-surface hover:bg-primary-container hover:text-primary"
                >
                  Reviews &amp; Ratings
                </Link>
                <Link
                  href="/support#support"
                  onClick={() => setProfOpen(false)}
                  className="block px-4 py-2 text-sm text-on-surface hover:bg-primary-container hover:text-primary"
                >
                  Customer Support
                </Link>
                {hydrated && isLoggedIn && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-4 py-2 text-sm font-semibold text-error hover:bg-error-container/40 flex items-center gap-2 border-t border-outline-variant mt-1 pt-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </nav>

        {/* Right Actions: Guest Login OR Logged-in Customer Profile Avatar + Mobile Menu Button */}
        <div className="flex items-center gap-2.5 shrink-0">
          {hydrated && isLoggedIn ? (
            <div className="relative" ref={avatarRef}>
              <button
                type="button"
                onClick={() => {
                  setAvatarMenuOpen((v) => !v);
                  setProfOpen(false);
                  setCatOpen(false);
                }}
                aria-label="Customer account menu"
                aria-expanded={avatarMenuOpen}
                className="inline-flex items-center gap-2 p-1 pr-2.5 rounded-full border border-tertiary bg-primary-container/45 hover:bg-primary-container transition-colors cursor-pointer"
              >
                <UserAvatar
                  avatarUrl={profile.avatarUrl}
                  name={profile.name}
                  size="sm"
                />
                <span className="hidden sm:inline font-label text-xs font-semibold text-primary max-w-28 truncate">
                  {profile.name.split(" ")[0]}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-primary transition-transform ${
                    avatarMenuOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {avatarMenuOpen && (
                <div className="absolute right-0 mt-3 w-64 bg-surface-container-lowest rounded-md border-4 border-tertiary border-gold-frame shadow-lg py-2 z-50">
                  <div className="px-4 py-2.5 border-b border-outline-variant flex items-center gap-3">
                    <UserAvatar
                      avatarUrl={profile.avatarUrl}
                      name={profile.name}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="font-label text-sm font-semibold text-primary truncate">
                        {profile.name}
                      </p>
                      <p className="text-xs text-on-surface-variant truncate">
                        {profile.email}
                      </p>
                    </div>
                  </div>
                  <Link
                    href="/profile?tab=details"
                    onClick={() => setAvatarMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-on-surface hover:bg-primary-container hover:text-primary"
                  >
                    My Profile &amp; Photo
                  </Link>
                  <Link
                    href="/profile?tab=orders"
                    onClick={() => setAvatarMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-on-surface hover:bg-primary-container hover:text-primary"
                  >
                    Order History &amp; Tracking
                  </Link>
                  <Link
                    href="/profile?tab=addresses"
                    onClick={() => setAvatarMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-on-surface hover:bg-primary-container hover:text-primary"
                  >
                    Saved Addresses
                  </Link>
                  <Link
                    href="/profile?tab=ambassador"
                    onClick={() => setAvatarMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-on-surface hover:bg-primary-container hover:text-primary"
                  >
                    Ambassador Application
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setAvatarMenuOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-4 py-2 text-sm font-semibold text-error hover:bg-error-container/40 flex items-center gap-2 border-t border-outline-variant mt-1 pt-2 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              href="/auth"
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
                setAvatarMenuOpen(false);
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

            {catOpen && (
              <div className="absolute right-0 mt-2.5 w-56 bg-surface-container-lowest rounded-md border-4 border-tertiary border-gold-frame shadow-lg py-2 z-50">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.name}
                    href={`/products?category=${encodeURIComponent(cat.name)}`}
                    onClick={() => setCatOpen(false)}
                    className="block px-4 py-2 text-sm text-on-surface hover:bg-primary-container hover:text-primary"
                  >
                    {cat.name}
                  </Link>
                ))}
                <Link
                  href="/products"
                  onClick={() => setCatOpen(false)}
                  className="block px-4 py-2 text-sm font-semibold text-primary border-t border-outline-variant mt-1 pt-2 hover:bg-primary-container"
                >
                  All Categories
                </Link>
              </div>
            )}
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
            {hydrated && isLoggedIn && (
              <Link
                href="/wishlist"
                className={`px-3 py-2 rounded-md font-label text-xs font-semibold flex items-center justify-between ${
                  isWishlist
                    ? "bg-primary text-on-primary"
                    : "text-on-surface hover:bg-primary-container"
                }`}
              >
                <span>Wishlist</span>
                <span>({wishlistCount})</span>
              </Link>
            )}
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
              href="/profile"
              className={`px-3 py-2 rounded-md font-label text-xs font-semibold ${
                isProfile
                  ? "bg-primary text-on-primary"
                  : "text-on-surface hover:bg-primary-container"
              }`}
            >
              My Profile &amp; Tracking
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
            {!(hydrated && isLoggedIn) && (
              <Link
                href="/auth"
                className="px-3 py-2 rounded-md font-label text-xs font-semibold text-primary hover:bg-primary-container"
              >
                Login / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
