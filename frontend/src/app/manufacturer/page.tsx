"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  ClipboardCheck,
  Factory,
  Menu,
  PackageCheck,
  Truck,
  X,
  UserRoundCheck,
  UserX,
  Clock3,
} from "lucide-react";
import { PRODUCTS, formatINR } from "@/data/catalogue";

type MfgTab =
  | "dashboard"
  | "products"
  | "orders"
  | "quality"
  | "payments"
  | "profile"
  | "ambassadors";

type AmbassadorApplication = {
  id: string;
  name: string;
  email: string;
  phone: string;
  social: string;
  about: string;
  submittedAt: string;
  status: "Pending" | "Approved" | "Rejected";
};

const AMBASSADOR_APPLICATIONS_KEY = "mp_ambassador_applications_v1";

const INITIAL_MFG_ORDERS = [
  {
    id: "MP-2026-8412",
    customer: "Ananya Sharma",
    product: "Royal Ivory Silk Wedding Album",
    qty: 1,
    amount: 4899,
    status: "New Order",
  },
  {
    id: "MP-2026-8410",
    customer: "Meera Nair",
    product: "Heritage Brass & Walnut Frame (×2)",
    qty: 2,
    amount: 2998,
    status: "Quality Check",
  },
  {
    id: "MP-2026-8405",
    customer: "Rohan Deshmukh",
    product: "Heirloom Linen Layflat Album",
    qty: 1,
    amount: 2899,
    status: "Production",
  },
  {
    id: "MP-2026-8398",
    customer: "Priya Kulkarni",
    product: "Archival Cotton Matte Print Set",
    qty: 2,
    amount: 1598,
    status: "Ready Dispatch",
  },
];

const MFG_STATUS_FLOW = [
  "New Order",
  "Production",
  "Quality Check",
  "Ready Dispatch",
  "Dispatched",
];

export default function ManufacturerPortalPage() {
  const [activeTab, setActiveTab] = useState<MfgTab>("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mfgOrders, setMfgOrders] = useState(INITIAL_MFG_ORDERS);
  const [pausedIds, setPausedIds] = useState<string[]>([]);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [ambassadorApplications, setAmbassadorApplications] = useState<AmbassadorApplication[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(AMBASSADOR_APPLICATIONS_KEY);
      if (saved) setAmbassadorApplications(JSON.parse(saved) as AmbassadorApplication[]);
    } catch {
      setAmbassadorApplications([]);
    }
  }, []);

  function updateAmbassadorApplication(id: string, status: "Approved" | "Rejected") {
    setAmbassadorApplications((previous) => {
      const updated = previous.map((application) =>
        application.id === id ? { ...application, status } : application
      );
      try {
        window.localStorage.setItem(AMBASSADOR_APPLICATIONS_KEY, JSON.stringify(updated));
      } catch {
        setStatusNote("Unable to save the application status in this browser.");
      }
      return updated;
    });
    setStatusNote(`Ambassador application ${id} marked as ${status.toLowerCase()}.`);
  }

  function advanceMfgOrder(orderId: string) {
    setMfgOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const idx = MFG_STATUS_FLOW.indexOf(o.status);
        const nextStatus =
          MFG_STATUS_FLOW[Math.min(MFG_STATUS_FLOW.length - 1, idx + 1)];
        setStatusNote(`Order #${orderId} updated to ${nextStatus}.`);
        return { ...o, status: nextStatus };
      })
    );
  }

  function toggleProductPause(id: string) {
    setPausedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  const navItems: { key: MfgTab; label: string }[] = [
    { key: "dashboard", label: "Dashboard" },
    { key: "products", label: "Products" },
    { key: "orders", label: "Orders & Production" },
    { key: "quality", label: "Quality & Dispatch" },
    { key: "payments", label: "Payments & Alerts" },
    { key: "ambassadors", label: "Ambassador Applications" },
    { key: "profile", label: "Lab Profile" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      {/* Horizontal Manufacturer Header */}
      <header className="sticky top-0 z-40 bg-surface-container-lowest border-b-4 border-tertiary border-gold-frame">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveTab("dashboard")}
            className="flex items-center gap-2.5 shrink-0 text-left cursor-pointer"
          >
            <span className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-secondary text-on-primary inline-flex items-center justify-center shadow-sm">
              <Factory className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <span className="font-headline text-base font-semibold text-primary block leading-none">
                Mindful Photography
              </span>
              <span className="font-label text-xs font-semibold text-secondary">
                Manufacturer Portal
              </span>
            </div>
          </button>

          <nav
            aria-label="Manufacturer navigation"
            className="hidden xl:flex items-center gap-1"
          >
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`px-3 py-1.5 rounded-full font-label text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === item.key
                    ? "bg-primary text-on-primary"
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
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-tertiary text-primary font-label text-xs font-semibold hover:bg-primary-container whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Customer Storefront</span>
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="xl:hidden w-9 h-9 rounded-md border border-tertiary text-primary inline-flex items-center justify-center"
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
          <div className="xl:hidden border-t border-tertiary bg-surface-container-lowest px-4 py-3">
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
                      : "text-on-surface hover:bg-primary-container"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* Deep Burgundy & Plum Studio Banner with Image 2 (portal_manufacturer.jpg) */}
        <section className="bg-gradient-to-br from-primary via-secondary to-primary text-on-primary border-b-4 border-tertiary border-gold-frame py-10 md:py-12">
          <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 flex flex-col gap-4">
              <span className="self-start px-3 py-1 rounded-full bg-primary/80 border border-tertiary font-label text-xs font-semibold text-on-primary">
                Bengaluru Print &amp; Bindery Lab
              </span>
              <h1 className="font-headline text-3xl md:text-4xl font-semibold text-on-primary leading-tight">
                Manufacturer Operations Overview
              </h1>
              <p className="text-sm md:text-base text-on-primary/90 leading-relaxed">
                Live studio queue across order intake, archival pigment
                printing, 3-point quality inspection, and insured courier
                dispatch.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  className="px-5 py-2.5 rounded-full bg-gold-shimmer text-on-tertiary font-label text-sm font-semibold shadow-sm hover:opacity-95 cursor-pointer"
                >
                  Review New Orders
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("quality")}
                  className="px-5 py-2.5 rounded-full bg-secondary text-on-secondary border border-tertiary font-label text-sm font-semibold hover:opacity-95 cursor-pointer"
                >
                  Open Quality Queue
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border-4 border-tertiary border-gold-frame shadow-lg bg-primary">
                <img
                  src="/images/portal_manufacturer.jpg"
                  alt="Mindful Photography Manufacturer Portal showcase"
                  className="w-full h-64 sm:h-72 md:h-80 object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 flex flex-col gap-10">
          {statusNote && (
            <div className="p-3.5 rounded-xl bg-primary-container border border-tertiary text-xs font-semibold text-primary flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                {statusNote}
              </span>
              <button
                type="button"
                onClick={() => setStatusNote(null)}
                className="underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {activeTab === "dashboard" && (
            <>
              {/* 6 Summary KPI Cards */}
              <section aria-label="Order summary metrics">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 shadow-sm">
                    <p className="font-label text-xs font-semibold text-on-surface-variant">
                      Total Orders
                    </p>
                    <p className="font-headline text-2xl font-semibold text-primary tabular-nums mt-1">
                      1,284
                    </p>
                    <p className="font-label text-xs font-semibold text-secondary mt-1">
                      +14% this month
                    </p>
                  </article>
                  <article className="bg-surface-container-lowest rounded-xl border-2 border-tertiary p-4 shadow-sm">
                    <p className="font-label text-xs font-semibold text-secondary">
                      New Orders
                    </p>
                    <p className="font-headline text-2xl font-semibold text-primary tabular-nums mt-1">
                      18
                    </p>
                    <p className="font-label text-xs font-semibold text-primary mt-1">
                      Awaiting acceptance
                    </p>
                  </article>
                  <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 shadow-sm">
                    <p className="font-label text-xs font-semibold text-on-surface-variant">
                      Processing
                    </p>
                    <p className="font-headline text-2xl font-semibold text-primary tabular-nums mt-1">
                      34
                    </p>
                    <p className="font-label text-xs font-semibold text-on-surface-variant mt-1">
                      In bindery &amp; print
                    </p>
                  </article>
                  <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 shadow-sm">
                    <p className="font-label text-xs font-semibold text-on-surface-variant">
                      Pending QC
                    </p>
                    <p className="font-headline text-2xl font-semibold text-primary tabular-nums mt-1">
                      11
                    </p>
                    <p className="font-label text-xs font-semibold text-secondary mt-1">
                      3-point check
                    </p>
                  </article>
                  <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 shadow-sm">
                    <p className="font-label text-xs font-semibold text-on-surface-variant">
                      Ready Dispatch
                    </p>
                    <p className="font-headline text-2xl font-semibold text-primary tabular-nums mt-1">
                      9
                    </p>
                    <p className="font-label text-xs font-semibold text-on-surface-variant mt-1">
                      Packed &amp; sealed
                    </p>
                  </article>
                  <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4 shadow-sm">
                    <p className="font-label text-xs font-semibold text-on-surface-variant">
                      Completed
                    </p>
                    <p className="font-headline text-2xl font-semibold text-primary tabular-nums mt-1">
                      1,212
                    </p>
                    <p className="font-label text-xs font-semibold text-primary mt-1">
                      99.2% on-time
                    </p>
                  </article>
                </div>
              </section>

              {/* Monthly Statistics + Production Floor Capacity */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="font-headline text-xl font-semibold text-secondary">
                        Monthly Order Statistics
                      </h2>
                      <p className="text-xs text-on-surface-variant">
                        Completed vs. in-production studio volume (Jul – Dec
                        2026)
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-primary-container text-primary font-label text-xs font-semibold">
                      Peak: Dec
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-3 items-end h-52 pt-6 pb-2 border-b border-outline-variant">
                    {[
                      { m: "Jul", val: 142, h: "55%", cls: "bg-secondary/80" },
                      { m: "Aug", val: 168, h: "64%", cls: "bg-secondary/85" },
                      { m: "Sep", val: 195, h: "74%", cls: "bg-secondary" },
                      { m: "Oct", val: 224, h: "82%", cls: "bg-primary/90" },
                      { m: "Nov", val: 258, h: "90%", cls: "bg-primary" },
                      { m: "Dec", val: 297, h: "100%", cls: "bg-tertiary" },
                    ].map((bar) => (
                      <div
                        key={bar.m}
                        className="flex flex-col items-center gap-2 h-full justify-end"
                      >
                        <span className="font-label text-xs font-semibold text-primary tabular-nums">
                          {bar.val}
                        </span>
                        <div
                          className={`w-full max-w-12 rounded-t-md ${bar.cls}`}
                          style={{ height: bar.h }}
                        />
                        <span className="font-label text-xs text-on-surface-variant">
                          {bar.m}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col justify-between gap-4">
                  <div>
                    <h2 className="font-headline text-xl font-semibold text-secondary mb-1">
                      Production &amp; Status Overview
                    </h2>
                    <p className="text-xs text-on-surface-variant mb-4">
                      Active studio floor capacity by stage
                    </p>
                    <div className="flex flex-col gap-3">
                      {[
                        { label: "Archival Pigment Printing", pct: 84, bar: "bg-primary" },
                        { label: "Silk & Linen Album Bindery", pct: 72, bar: "bg-secondary" },
                        { label: "Walnut Frame Joinery", pct: 65, bar: "bg-primary" },
                        { label: "Quality Check & Packaging", pct: 91, bar: "bg-tertiary" },
                      ].map((row) => (
                        <div key={row.label}>
                          <div className="flex justify-between font-label text-xs font-semibold mb-1">
                            <span className="text-primary">{row.label}</span>
                            <span className="tabular-nums text-secondary">
                              {row.pct}%
                            </span>
                          </div>
                          <div className="w-full h-2.5 rounded-full bg-primary-container overflow-hidden">
                            <div
                              className={`h-full rounded-full ${row.bar}`}
                              style={{ width: `${row.pct}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("orders")}
                    className="text-center py-2.5 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-secondary cursor-pointer"
                  >
                    Open Production Floor
                  </button>
                </div>
              </section>

              {/* Recent Studio Orders + Alerts */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm overflow-x-auto">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-headline text-xl font-semibold text-secondary">
                      Recent Studio Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("orders")}
                      className="font-label text-xs font-semibold text-primary hover:text-secondary underline cursor-pointer"
                    >
                      Manage Orders →
                    </button>
                  </div>
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-outline-variant font-label text-xs text-secondary">
                        <th className="py-2.5 pr-3">Order ID</th>
                        <th className="py-2.5 pr-3">Customer</th>
                        <th className="py-2.5 pr-3">Product</th>
                        <th className="py-2.5 pr-3">Amount</th>
                        <th className="py-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {mfgOrders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-3 pr-3 font-mono text-xs text-primary">
                            {ord.id}
                          </td>
                          <td className="py-3 pr-3">{ord.customer}</td>
                          <td className="py-3 pr-3">{ord.product}</td>
                          <td className="py-3 pr-3 tabular-nums">
                            {formatINR(ord.amount)}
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

                <aside className="lg:col-span-4 bg-primary-container/60 rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline text-xl font-semibold text-secondary flex items-center gap-1.5">
                      <Bell className="w-4 h-4" aria-hidden="true" />
                      <span>Studio Alerts</span>
                    </h2>
                  </div>
                  <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-3">
                    <p className="font-label text-xs font-semibold text-primary">
                      New Order #MP-2026-8412
                    </p>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Gold foil monogram requested · 10m ago
                    </p>
                  </div>
                  <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-3">
                    <p className="font-label text-xs font-semibold text-primary">
                      QC Passed: #MP-2026-8398
                    </p>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Moved to Packaging &amp; Dispatch · 1h ago
                    </p>
                  </div>
                  <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-3">
                    <p className="font-label text-xs font-semibold text-primary">
                      Settlement Credited: ₹42,850
                    </p>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Batch #ST-1208 cleared · Today
                    </p>
                  </div>
                </aside>
              </section>
            </>
          )}

          {activeTab === "products" && (
            <section className="flex flex-col gap-6">
              <div>
                <h2 className="font-headline text-2xl font-semibold text-primary">
                  Studio Inventory &amp; Catalogue Availability
                </h2>
                <p className="text-sm text-on-surface-variant">
                  All 10 Mindful Photography studio editions manufactured at our
                  Bengaluru facility.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {PRODUCTS.map((p) => {
                  const paused = pausedIds.includes(p.id);
                  return (
                    <article
                      key={p.id}
                      className="bg-surface-container-lowest rounded-xl border border-outline-variant overflow-hidden shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <img
                          src={p.img}
                          alt={p.name}
                          className="w-full h-48 object-cover"
                        />
                        <div className="p-5 flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-primary font-label text-xs font-semibold">
                              {p.category}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-label text-xs font-semibold ${
                                paused
                                  ? "bg-surface border border-outline-variant text-on-surface-variant"
                                  : "bg-primary text-on-primary"
                              }`}
                            >
                              {paused ? "Paused" : "Active"}
                            </span>
                          </div>
                          <h3 className="font-headline text-lg font-semibold text-primary">
                            {p.name}
                          </h3>
                          <p className="text-xs text-on-surface-variant">
                            {p.description}
                          </p>
                          <p className="font-title text-base font-semibold text-primary tabular-nums pt-1">
                            {formatINR(p.price)}
                          </p>
                        </div>
                      </div>
                      <footer className="px-5 pb-5 pt-3 border-t border-outline-variant">
                        <button
                          type="button"
                          onClick={() => toggleProductPause(p.id)}
                          className="w-full py-2 rounded-full border border-tertiary text-primary font-label text-xs font-semibold hover:bg-primary-container cursor-pointer"
                        >
                          {paused ? "Activate Production" : "Pause SKU"}
                        </button>
                      </footer>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {(activeTab === "orders" || activeTab === "quality") && (
            <section className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                {activeTab === "quality" ? (
                  <ClipboardCheck
                    className="w-5 h-5 text-primary"
                    aria-hidden="true"
                  />
                ) : (
                  <PackageCheck
                    className="w-5 h-5 text-primary"
                    aria-hidden="true"
                  />
                )}
                <h2 className="font-headline text-2xl font-semibold text-primary">
                  {activeTab === "quality"
                    ? "3-Point Quality Check & Insured Dispatch Queue"
                    : "Production Floor Order Queue"}
                </h2>
              </div>

              <div className="flex flex-col gap-3">
                {mfgOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-4 rounded-xl border border-outline-variant bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <span className="font-mono text-xs font-semibold text-primary bg-primary-container px-2.5 py-0.5 rounded-full">
                        #{ord.id}
                      </span>
                      <h3 className="font-headline text-lg font-semibold text-primary mt-1.5">
                        {ord.product}
                      </h3>
                      <p className="text-xs text-on-surface-variant">
                        Customer: {ord.customer} · Qty: {ord.qty} ·{" "}
                        {formatINR(ord.amount)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full bg-primary text-on-primary font-label text-xs font-semibold">
                        {ord.status}
                      </span>
                      {ord.status !== "Dispatched" && (
                        <button
                          type="button"
                          onClick={() => advanceMfgOrder(ord.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gold-shimmer text-on-tertiary font-label text-xs font-semibold hover:opacity-95 cursor-pointer"
                        >
                          <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Advance Stage</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === "ambassadors" && (
            <section className="flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
                <div>
                  <p className="font-label text-xs font-semibold uppercase tracking-wider text-secondary">Partner management</p>
                  <h2 className="font-headline text-2xl md:text-3xl font-semibold text-primary">Ambassador Applications</h2>
                  <p className="mt-1 text-sm text-on-surface-variant">Review people who have applied to represent Mindful Photography.</p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs font-semibold">
                  <span className="rounded-full bg-primary-container px-3 py-1.5 text-primary">{ambassadorApplications.filter((a) => a.status === "Pending").length} Pending</span>
                  <span className="rounded-full border border-outline-variant px-3 py-1.5 text-on-surface-variant">{ambassadorApplications.length} Total</span>
                </div>
              </div>

              {ambassadorApplications.length === 0 ? (
                <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-14 text-center">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-container text-primary">
                    <UserRoundCheck className="h-7 w-7" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 font-headline text-xl font-semibold text-primary">No applications yet</h3>
                  <p className="mt-2 text-sm text-on-surface-variant">New Ambassador requests submitted from the Customer Storefront will appear here.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                  {ambassadorApplications.map((application) => (
                    <article key={application.id} className="rounded-xl border border-outline-variant bg-surface-container-lowest p-5 shadow-sm flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="font-mono text-xs text-on-surface-variant">{application.id}</span>
                          <h3 className="mt-1 font-headline text-xl font-semibold text-primary">{application.name}</h3>
                          <p className="mt-1 text-xs text-on-surface-variant">{application.email} · {application.phone}</p>
                        </div>
                        <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                          application.status === "Approved"
                            ? "bg-green-100 text-green-800"
                            : application.status === "Rejected"
                              ? "bg-red-100 text-red-700"
                              : "bg-primary-container text-primary"
                        }`}>
                          {application.status === "Pending" ? <Clock3 className="h-3.5 w-3.5" aria-hidden="true" /> : application.status === "Approved" ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : <UserX className="h-3.5 w-3.5" aria-hidden="true" />}
                          {application.status}
                        </span>
                      </div>
                      <div className="rounded-lg bg-surface p-3">
                        <p className="text-xs font-semibold text-secondary">Instagram / Portfolio</p>
                        <p className="mt-1 break-all text-sm text-primary">{application.social}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-secondary">About their community</p>
                        <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-on-surface-variant">{application.about}</p>
                      </div>
                      <p className="text-xs text-on-surface-variant">Submitted {new Date(application.submittedAt).toLocaleString("en-IN")}</p>
                      {application.status === "Pending" && (
                        <div className="flex flex-wrap gap-2 border-t border-outline-variant pt-4">
                          <button type="button" onClick={() => updateAmbassadorApplication(application.id, "Approved")} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-on-primary hover:bg-secondary">
                            <UserRoundCheck className="h-4 w-4" aria-hidden="true" /> Approve Application
                          </button>
                          <button type="button" onClick={() => updateAmbassadorApplication(application.id, "Rejected")} className="inline-flex items-center gap-2 rounded-full border border-error/40 px-4 py-2.5 text-xs font-semibold text-error hover:bg-error-container/40">
                            <UserX className="h-4 w-4" aria-hidden="true" /> Reject
                          </button>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
              <p className="text-xs text-on-surface-variant">Demo limitation: applications are stored in this browser's LocalStorage. They will appear here when both portals are opened in the same browser and origin; they are not yet shared across devices or users.</p>
            </section>
          )}

          {(activeTab === "payments" || activeTab === "profile") && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm">
                <h2 className="font-headline text-2xl font-semibold text-primary mb-2">
                  Bengaluru Print &amp; Bindery Lab
                </h2>
                <p className="text-sm text-on-surface-variant leading-relaxed">
                  Archival pigment printing, raw mulberry silk bookbinding, and
                  hand-finished Indian walnut frame joinery facility.
                </p>
                <dl className="mt-4 flex flex-col gap-2 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-outline-variant">
                    <dt className="text-on-surface-variant">Lab Lead</dt>
                    <dd className="font-semibold text-primary">
                      Vikramaditya Rao
                    </dd>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-outline-variant">
                    <dt className="text-on-surface-variant">Location</dt>
                    <dd className="font-semibold text-primary">
                      Peenya Industrial Craft Zone, Bengaluru
                    </dd>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <dt className="text-on-surface-variant">SLA Compliance</dt>
                    <dd className="font-semibold text-primary">99.2% On-Time</dd>
                  </div>
                </dl>
              </div>

              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm">
                <h2 className="font-headline text-2xl font-semibold text-primary mb-2">
                  Recent Studio Settlements
                </h2>
                <div className="flex flex-col gap-2.5 mt-3 text-xs">
                  <div className="p-3 rounded-lg bg-surface border border-outline-variant flex justify-between">
                    <span>Batch #ST-1208 · 08 Dec 2026</span>
                    <strong className="text-primary tabular-nums">₹42,850</strong>
                  </div>
                  <div className="p-3 rounded-lg bg-surface border border-outline-variant flex justify-between">
                    <span>Batch #ST-1201 · 01 Dec 2026</span>
                    <strong className="text-primary tabular-nums">₹38,490</strong>
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      <footer className="bg-primary text-on-primary border-t-4 border-tertiary border-gold-frame py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p className="text-on-primary/85">
            Mindful Photography · Manufacturer Operations &amp; Archival Print
            Lab
          </p>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-tertiary hover:underline">
              Customer Portal
            </Link>
            <Link href="/ambassador" className="text-tertiary hover:underline">
              Ambassador Portal
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
