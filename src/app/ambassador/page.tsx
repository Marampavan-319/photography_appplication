"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Camera,
  CheckCircle2,
  Copy,
  FileEdit,
  Link2,
  Menu,
  Percent,
  ShoppingBag,
  Truck,
  X,
} from "lucide-react";
import { formatINR } from "@/data/catalogue";
import { useStore } from "@/context/StoreContext";

type AmbTab = "home" | "dashboard" | "referrals" | "orders" | "apply";

const REFERRED_ORDERS = [
  {
    id: "MP-2026-4904",
    customerName: "Siddharth Menon",
    date: "08 Dec 2026",
    products: "Heirloom Linen Layflat Album",
    amount: 2899,
    commission: 290,
    status: "Manufacturer Processing",
  },
  {
    id: "MP-2026-4890",
    customerName: "Priya Kulkarni",
    date: "07 Dec 2026",
    products: "Gallery Trio Brass Frame Set",
    amount: 3499,
    commission: 350,
    status: "Packaging & Dispatch",
  },
  {
    id: "MP-2026-4812",
    customerName: "Meera & Karthik Nair",
    date: "04 Dec 2026",
    products: "Royal Ivory Silk Wedding Album + Heritage Brass Frame",
    amount: 6398,
    commission: 640,
    status: "Delivered · Commission Eligible",
  },
];

export default function AmbassadorPortalPage() {
  const { showToast } = useStore();
  const [activeTab, setActiveTab] = useState<AmbTab>("home");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [appName, setAppName] = useState("");
  const [appEmail, setAppEmail] = useState("");
  const [appSocial, setAppSocial] = useState("");
  const [appBio, setAppBio] = useState("");
  const [appSubmitted, setAppSubmitted] = useState(false);

  const referralCode = "ANANYA-MP10";
  const referralLink = "https://mindfulphoto.in/?ref=ANANYA-MP10";

  function copyText(text: string, label: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    showToast(`${label} copied to clipboard.`);
  }

  const navItems: { key: AmbTab; label: string }[] = [
    { key: "home", label: "Home" },
    { key: "dashboard", label: "Dashboard" },
    { key: "referrals", label: "Referral Link" },
    { key: "orders", label: "Orders & Commissions" },
    { key: "apply", label: "Apply Now" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      {/* Horizontal Ambassador Header */}
      <header className="sticky top-0 z-40 bg-surface border-b-4 border-tertiary border-gold-frame">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("home")}
            className="flex items-center gap-2.5 shrink-0 text-left cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary text-on-primary inline-flex items-center justify-center shadow-sm">
              <Camera className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <span className="font-headline text-lg font-semibold text-primary block leading-none">
                Mindful Photography
              </span>
              <span className="font-label text-xs font-semibold text-secondary">
                Ambassador Portal
              </span>
            </div>
          </button>

          <nav
            aria-label="Ambassador navigation"
            className="hidden lg:flex items-center gap-1"
          >
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`px-3 py-1.5 rounded-full font-label text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === item.key
                    ? "bg-gold-shimmer text-on-tertiary shadow-sm"
                    : "text-on-surface-variant hover:text-primary"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-secondary whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Customer Storefront</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="lg:hidden w-10 h-10 rounded-full border border-tertiary text-primary inline-flex items-center justify-center"
            >
              {mobileOpen ? (
                <X className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Menu className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t-4 border-tertiary bg-surface-container-lowest px-4 py-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {navItems.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.key);
                    setMobileOpen(false);
                  }}
                  className={`text-left px-3 py-2 rounded-md font-label text-xs font-semibold ${
                    activeTab === item.key
                      ? "bg-primary text-on-primary"
                      : "text-primary hover:bg-primary-container"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1 pb-16">
        {/* Deep Burgundy & Plum Hero with Silk Wave SVG and Image 3 (portal_ambassador.jpg) */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary via-secondary to-primary text-on-primary border-b-4 border-tertiary border-gold-frame">
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 320"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 left-0 w-full h-44 md:h-56 opacity-90"
          >
            <defs>
              <linearGradient id="silkAmb" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#70234F" stopOpacity="0.75" />
                <stop offset="50%" stopColor="#D78AA9" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#541638" stopOpacity="0.85" />
              </linearGradient>
            </defs>
            <path
              fill="url(#silkAmb)"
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

          <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 flex flex-col gap-5">
              <span className="self-start px-3 py-1 rounded-full bg-primary/80 border border-tertiary font-label text-xs font-semibold text-on-primary">
                Mindful Photography Partner Program
              </span>
              <h1 className="font-headline text-4xl md:text-5xl font-semibold text-on-primary leading-tight text-balance">
                Share Timeless Craft,{" "}
                <span className="text-tertiary">Earn on Every Memory.</span>
              </h1>
              <p className="text-base text-on-primary/90 max-w-prose leading-relaxed">
                Join photographers, wedding planners, and campus storytellers
                representing Mindful Photography. Refer clients to our studio
                collections and track every order and commission in real time.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("apply")}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gold-shimmer text-on-tertiary font-label text-sm font-semibold shadow-lg hover:opacity-95 cursor-pointer"
                >
                  <span>Apply Now</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("dashboard")}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-surface-container-lowest/10 text-on-primary border border-tertiary font-label text-sm font-semibold hover:bg-surface-container-lowest/20 cursor-pointer"
                >
                  <span>Open Demo Dashboard</span>
                </button>
              </div>
            </div>

            {/* Image 3 -> Ambassador Portal */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-md rounded-t-full rounded-b-xl overflow-hidden border-4 border-tertiary border-gold-frame shadow-lg bg-primary p-2">
                <img
                  src="/images/portal_ambassador.jpg"
                  alt="Mindful Photography Ambassador Portal studio craftsmanship showcase"
                  className="w-full h-80 object-cover rounded-t-full rounded-b-lg"
                />
              </div>
            </div>
          </div>
        </section>

        {activeTab === "home" && (
          <>
            {/* How the Program Works */}
            <section className="max-w-7xl mx-auto px-4 md:px-8 py-12">
              <div className="mb-8">
                <h2 className="font-headline text-3xl md:text-4xl font-semibold text-primary">
                  How the Ambassador Program Works
                </h2>
                <p className="text-base text-on-surface-variant mt-1">
                  From application approval to automated commission payouts.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  {
                    num: "01",
                    title: "Apply & Review",
                    desc: "Submit your profile. Our Bengaluru studio team reviews and activates approved ambassadors.",
                    Icon: FileEdit,
                  },
                  {
                    num: "02",
                    title: "Receive Referral Code",
                    desc: "Get a unique referral link and code linked directly to your Ambassador Dashboard.",
                    Icon: Link2,
                  },
                  {
                    num: "03",
                    title: "Customers Order",
                    desc: "Referred customers visit Mindful Photography, register, and order frames or albums.",
                    Icon: ShoppingBag,
                  },
                  {
                    num: "04",
                    title: "Earn 10% Commission",
                    desc: "Once delivered, commission eligibility is verified and payouts are processed.",
                    Icon: Percent,
                  },
                ].map((step) => (
                  <article
                    key={step.num}
                    className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-6 flex flex-col gap-3 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-full bg-primary-container text-primary inline-flex items-center justify-center">
                        <step.Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <span className="font-mono text-xs font-semibold text-secondary">
                        {step.num}
                      </span>
                    </div>
                    <h3 className="font-title text-lg font-semibold text-primary">
                      {step.title}
                    </h3>
                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      {step.desc}
                    </p>
                  </article>
                ))}
              </div>
            </section>

            {/* Ambassador Benefits */}
            <section className="bg-primary-container/55 border-y-4 border-tertiary border-gold-frame py-12">
              <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
                <article className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-6 flex flex-col gap-2">
                  <Percent
                    className="w-7 h-7 text-tertiary"
                    aria-hidden="true"
                  />
                  <h3 className="font-title text-lg font-semibold text-primary">
                    10% Commission Per Order
                  </h3>
                  <p className="text-sm text-on-surface-variant">
                    Earn on every eligible wedding album, walnut frame, cotton
                    print, and photo calendar ordered through your link.
                  </p>
                </article>
                <article className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-6 flex flex-col gap-2">
                  <Truck className="w-7 h-7 text-tertiary" aria-hidden="true" />
                  <h3 className="font-title text-lg font-semibold text-primary">
                    Live Production Tracking
                  </h3>
                  <p className="text-sm text-on-surface-variant">
                    Follow every referred order from Studio Processing and
                    Quality Check through Packaging and Delivery.
                  </p>
                </article>
                <article className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-6 flex flex-col gap-2">
                  <Award className="w-7 h-7 text-tertiary" aria-hidden="true" />
                  <h3 className="font-title text-lg font-semibold text-primary">
                    Studio Sample Swatches
                  </h3>
                  <p className="text-sm text-on-surface-variant">
                    Approved ambassadors receive complimentary linen, mulberry
                    silk, and cotton rag paper swatch kits.
                  </p>
                </article>
              </div>
            </section>
          </>
        )}

        {activeTab === "dashboard" && (
          <section className="max-w-7xl mx-auto px-4 md:px-8 py-10 flex flex-col gap-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <article className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-5 shadow-sm">
                <p className="text-xs font-label font-semibold text-on-surface-variant">
                  Referred Customers
                </p>
                <p className="font-headline text-3xl font-semibold text-primary tabular-nums mt-1">
                  14
                </p>
              </article>
              <article className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-5 shadow-sm">
                <p className="text-xs font-label font-semibold text-on-surface-variant">
                  Total Referred Sales
                </p>
                <p className="font-headline text-3xl font-semibold text-primary tabular-nums mt-1">
                  ₹48,500
                </p>
              </article>
              <article className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-5 shadow-sm">
                <p className="text-xs font-label font-semibold text-on-surface-variant">
                  Commission Earned (10%)
                </p>
                <p className="font-headline text-3xl font-semibold text-primary tabular-nums mt-1">
                  ₹4,850
                </p>
              </article>
              <article className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-5 shadow-sm">
                <p className="text-xs font-label font-semibold text-on-surface-variant">
                  Partner Tier
                </p>
                <p className="font-headline text-2xl font-semibold text-secondary mt-1">
                  Gold Studio
                </p>
              </article>
            </div>
          </section>
        )}

        {activeTab === "referrals" && (
          <section className="max-w-4xl mx-auto px-4 md:px-8 py-10">
            <div className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-8 shadow-sm">
              <h2 className="font-headline text-2xl font-semibold text-primary mb-2">
                Your Active Referral Link &amp; Code
              </h2>
              <p className="text-sm text-on-surface-variant mb-6">
                Share this link with clients or couples to attribute studio
                orders directly to your Ambassador account (Ananya Rao).
              </p>

              <div className="flex flex-col gap-4">
                <div className="p-4 rounded-xl bg-surface border border-outline-variant flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-label font-semibold text-secondary block">
                      Referral Code
                    </span>
                    <span className="font-mono text-lg font-semibold text-primary">
                      {referralCode}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(referralCode, "Referral code")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-secondary cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Code</span>
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-surface border border-outline-variant flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-xs font-label font-semibold text-secondary block">
                      Direct Storefront Link
                    </span>
                    <span className="font-mono text-sm text-primary break-all">
                      {referralLink}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(referralLink, "Referral link")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gold-shimmer text-on-tertiary font-label text-xs font-semibold hover:opacity-95 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy Link</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {activeTab === "orders" && (
          <section className="max-w-7xl mx-auto px-4 md:px-8 py-10">
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm overflow-x-auto">
              <h2 className="font-headline text-2xl font-semibold text-primary mb-4">
                Referred Orders &amp; Commission Ledger
              </h2>
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-outline-variant font-label text-xs text-secondary">
                    <th className="py-2.5 pr-3">Order ID</th>
                    <th className="py-2.5 pr-3">Customer</th>
                    <th className="py-2.5 pr-3">Products</th>
                    <th className="py-2.5 pr-3">Order Total</th>
                    <th className="py-2.5 pr-3">10% Commission</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {REFERRED_ORDERS.map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-3 pr-3 font-mono text-xs text-primary">
                        {ord.id}
                      </td>
                      <td className="py-3 pr-3">{ord.customerName}</td>
                      <td className="py-3 pr-3">{ord.products}</td>
                      <td className="py-3 pr-3 tabular-nums">
                        {formatINR(ord.amount)}
                      </td>
                      <td className="py-3 pr-3 tabular-nums font-semibold text-primary">
                        {formatINR(ord.commission)}
                      </td>
                      <td className="py-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-primary font-label text-xs font-semibold">
                          {ord.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {activeTab === "apply" && (
          <section className="max-w-3xl mx-auto px-4 md:px-8 py-10">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAppSubmitted(true);
                showToast("Ambassador application submitted for review.");
              }}
              className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-8 shadow-sm flex flex-col gap-4"
            >
              <h2 className="font-headline text-2xl font-semibold text-primary">
                Apply to Join Mindful Photography Partners
              </h2>
              {appSubmitted && (
                <div className="p-3.5 rounded-lg bg-primary-container border border-tertiary text-xs font-semibold text-primary flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    Application received! Our Bengaluru Partner Desk will verify
                    your details within 2 business days.
                  </span>
                </div>
              )}
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-primary">
                  Full Name
                </span>
                <input
                  type="text"
                  required
                  value={appName}
                  onChange={(e) => setAppName(e.target.value)}
                  placeholder="Ananya Rao"
                  className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-primary">
                  Email Address
                </span>
                <input
                  type="email"
                  required
                  value={appEmail}
                  onChange={(e) => setAppEmail(e.target.value)}
                  placeholder="ananya.rao@mindfulphoto.in"
                  className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-primary">
                  Instagram / Portfolio URL
                </span>
                <input
                  type="text"
                  required
                  value={appSocial}
                  onChange={(e) => setAppSocial(e.target.value)}
                  placeholder="@ananyarao.frames"
                  className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-primary">
                  Tell us about your photography community
                </span>
                <textarea
                  rows={3}
                  required
                  value={appBio}
                  onChange={(e) => setAppBio(e.target.value)}
                  placeholder="Wedding & lifestyle storyteller..."
                  className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                />
              </label>
              <button
                type="submit"
                className="mt-2 py-3 px-6 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary cursor-pointer"
              >
                Submit Ambassador Application
              </button>
            </form>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-primary text-on-primary border-t-4 border-tertiary border-gold-frame mt-auto">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 flex flex-col gap-2">
            <span className="font-headline text-xl font-semibold text-on-primary">
              Mindful Photography — Ambassador Program
            </span>
            <p className="text-sm text-on-primary/85 max-w-prose">
              Partner with our Bengaluru print &amp; album studio. Share
              heirloom photography keepsakes with your community and earn
              transparent commissions on every delivered order.
            </p>
          </div>
          <div className="flex flex-col gap-1.5">
            <h3 className="font-label text-sm font-semibold text-tertiary mb-1">
              Portal Shortcuts
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab("dashboard")}
              className="text-left text-sm text-on-primary/85 hover:text-tertiary cursor-pointer"
            >
              Ambassador Dashboard
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("referrals")}
              className="text-left text-sm text-on-primary/85 hover:text-tertiary cursor-pointer"
            >
              Referral Link &amp; Code
            </button>
            <Link href="/" className="text-sm text-tertiary hover:underline">
              Customer Storefront
            </Link>
            <Link
              href="/manufacturer"
              className="text-sm text-tertiary hover:underline"
            >
              Manufacturer Portal
            </Link>
          </div>
          <div className="flex flex-col gap-1.5">
            <h3 className="font-label text-sm font-semibold text-tertiary mb-1">
              Partner Desk
            </h3>
            <span className="text-sm text-on-primary/85">
              ambassadors@mindfulphoto.in
            </span>
            <span className="text-sm text-on-primary/85">
              +91 80 4123 7895
            </span>
            <span className="text-sm text-on-primary/85">
              100 Feet Road, Bengaluru
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
