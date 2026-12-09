"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Search,
  ArrowUpDown,
  CheckCircle2,
  ClipboardCheck,
  Factory,
  Menu,
  PackageCheck,
  Truck,
  UserRoundCheck,
  UserX,
  Clock3,
  LayoutDashboard,
  Package,
  ClipboardList,
  CircleDollarSign,
  Users,
  UserRound,
  LogOut,
  ArrowLeft,
  PauseCircle,
  PlayCircle,
  UserCheck,
  Wallet,
} from "lucide-react";
import { CATEGORIES, PRODUCTS, formatINR } from "@/data/catalogue";
import {
  advanceManufacturerOrder,
  approveAmbassadorApplication,
  listManufacturerCustomers,
  listManufacturerOrders,
  readApplications,
  readApprovedAmbassadors,
  rejectAmbassadorApplication,
  setAmbassadorAccountStatus,
  setManufacturerCustomerStatus,
  type ManufacturerCustomer,
  type ManufacturerOrder,
  type SharedAmbassadorApplication,
  type ApprovedAmbassador,
} from "@/lib/portal-data";

type MfgTab =
  | "dashboard"
  | "products"
  | "orders"
  | "customers"
  | "quality"
  | "payments"
  | "profile"
  | "ambassadors";

const PAUSED_PRODUCTS_KEY = "mp_paused_products_v1";

export default function ManufacturerPortalPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<MfgTab>("dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mfgOrders, setMfgOrders] = useState<ManufacturerOrder[]>([]);
  const [customers, setCustomers] = useState<ManufacturerCustomer[]>([]);
  const [approvedAmbassadors, setApprovedAmbassadors] = useState<ApprovedAmbassador[]>([]);
  const [productCategory, setProductCategory] = useState("All");
  const [productQuery, setProductQuery] = useState("");
  const [productSort, setProductSort] = useState("featured");
  const [pausedProductIds, setPausedProductIds] = useState<string[]>([]);
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [ambassadorApplications, setAmbassadorApplications] = useState<SharedAmbassadorApplication[]>([]);

  function refreshPortalData() {
    setMfgOrders(listManufacturerOrders());
    setCustomers(listManufacturerCustomers());
    setAmbassadorApplications(readApplications());
    setApprovedAmbassadors(readApprovedAmbassadors());
    try {
      const paused = window.localStorage.getItem(PAUSED_PRODUCTS_KEY);
      setPausedProductIds(paused ? JSON.parse(paused) as string[] : []);
    } catch {
      setPausedProductIds([]);
    }
  }

  useEffect(() => {
    refreshPortalData();
    window.addEventListener("mp-portal-data-updated", refreshPortalData);
    window.addEventListener("storage", refreshPortalData);
    return () => {
      window.removeEventListener("mp-portal-data-updated", refreshPortalData);
      window.removeEventListener("storage", refreshPortalData);
    };
  }, []);

  function toggleProductPause(productId: string) {
    const isPaused = pausedProductIds.includes(productId);
    const updated = isPaused
      ? pausedProductIds.filter((id) => id !== productId)
      : [...pausedProductIds, productId];
    setPausedProductIds(updated);
    try {
      window.localStorage.setItem(PAUSED_PRODUCTS_KEY, JSON.stringify(updated));
      setStatusNote(`Product ${productId} is now ${isPaused ? "available" : "unavailable"} in the catalogue.`);
    } catch {
      setStatusNote("Unable to save this product availability change in this browser.");
    }
  }

  function updateAmbassadorApplication(id: string, status: "Approved" | "Rejected") {
    if (status === "Approved") {
      const result = approveAmbassadorApplication(id);
      if (!result.application) {
        setStatusNote("This application is no longer pending.");
        return;
      }
      refreshPortalData();
      setStatusNote(
        result.account
          ? `Approved ${result.account.name}. Ambassador ID: ${result.account.id}; referral code: ${result.account.referralCode}. Temporary password: ${result.account.password}`
          : "Application approved."
      );
      return;
    }
    rejectAmbassadorApplication(id);
    refreshPortalData();
    setStatusNote(`Ambassador application ${id} rejected.`);
  }

  function advanceMfgOrder(order: ManufacturerOrder) {
    const updated = advanceManufacturerOrder(order);
    if (!updated) {
      setStatusNote("Unable to update this order. Refresh the page and try again.");
      return;
    }
    refreshPortalData();
    setStatusNote(`Order #${order.orderNumber} updated to ${updated.status}.`);
  }

  function toggleCustomerStatus(customer: ManufacturerCustomer) {
    const next = customer.status === "Active" ? "Inactive" : "Active";
    setManufacturerCustomerStatus(customer.email, next);
    refreshPortalData();
    setStatusNote(`${customer.name}'s account marked ${next.toLowerCase()}.`);
  }

  function toggleAmbassadorStatus(account: ApprovedAmbassador) {
    const nextActive = account.active === false;
    setAmbassadorAccountStatus(account.id, nextActive);
    refreshPortalData();
    setStatusNote(`${account.name}'s Ambassador access ${nextActive ? "enabled" : "paused"}.`);
  }

  const filteredProducts = useMemo(() => {
    const term = productQuery.trim().toLowerCase();
    const filtered = PRODUCTS.filter((product) =>
      (productCategory === "All" || product.category === productCategory) &&
      (!term ||
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term))
    );

    if (productSort === "price-low") {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (productSort === "price-high") {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    return filtered;
  }, [productCategory, productQuery, productSort]);

  const navItems: { key: MfgTab; label: string; icon: React.ElementType }[] = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "products", label: "Products", icon: Package },
    { key: "orders", label: "Orders & Production", icon: ClipboardList },
    { key: "customers", label: "Customer Management", icon: Users },
    { key: "quality", label: "Quality & Dispatch", icon: ClipboardCheck },
    { key: "payments", label: "Payments & Alerts", icon: CircleDollarSign },
    { key: "ambassadors", label: "Ambassador Applications", icon: Users },
    { key: "profile", label: "Lab Profile", icon: UserRound },
  ];

  return (
    <div className="min-h-screen bg-surface text-on-surface font-body">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close manufacturer menu overlay"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        id="manufacturer-main-menu"
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(20rem,85vw)] flex-col overflow-y-auto border-r border-outline-variant bg-surface-container-lowest p-3 shadow-xl transition-transform duration-300 ease-in-out lg:z-40 lg:w-[300px] lg:translate-x-0 lg:rounded-none lg:shadow-none ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
      >
        <button
          type="button"
          onClick={() => {
            setActiveTab("dashboard");
            setMobileOpen(false);
          }}
          className="flex items-center gap-3 rounded-xl px-3 py-4 text-left"
          aria-label="Mindful Photography Manufacturer Dashboard"
        >
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-secondary text-on-primary shadow-sm">
            <Factory className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block font-headline text-base font-semibold leading-tight text-primary">Mindful Photography</span>
            <span className="mt-1 block text-xs font-semibold text-secondary">Manufacturer Portal</span>
          </span>
        </button>

        <div className="mt-3 flex items-center justify-between border-t border-outline-variant px-3 py-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">Main menu</p>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close main menu"
            className="rounded-lg p-2 text-primary hover:bg-primary-container lg:hidden"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="grid gap-2" aria-label="Manufacturer menu">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveTab(item.key);
                  setMobileOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3.5 text-left text-sm font-semibold transition-colors ${active ? "bg-primary text-on-primary shadow-sm" : "text-on-surface-variant hover:bg-primary-container hover:text-primary"}`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-outline-variant pt-4">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              router.push("/manufacturer/auth");
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3.5 text-left text-sm font-semibold text-on-surface-variant transition-colors hover:bg-primary-container hover:text-primary"
          >
            <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
            Log Out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 lg:ml-[300px]">
        <div className="px-4 pt-4 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-expanded={mobileOpen}
            aria-controls="manufacturer-main-menu"
            className="inline-flex items-center gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-sm font-semibold text-primary shadow-sm"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
            Open Main Menu
          </button>
        </div>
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
                  src="/images/portal_ambassador.jpg"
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
                  Product Catalogue
                </h2>
                <p className="text-sm text-on-surface-variant">
                  Browse the official Mindful Photography catalogue. Product information and displayed prices are read-only in this portal.
                </p>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setProductCategory("All")}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${productCategory === "All" ? "bg-primary text-on-primary" : "border border-outline-variant bg-surface-container-lowest text-primary hover:bg-primary-container"}`}
                  >
                    All Products
                  </button>
                  {CATEGORIES.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setProductCategory(item.name)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${productCategory === item.name ? "bg-primary text-on-primary" : "border border-outline-variant bg-surface-container-lowest text-primary hover:bg-primary-container"}`}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>

                <div className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest p-3 sm:flex-row">
                  <label className="relative min-w-0 flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" aria-hidden="true" />
                    <input
                      type="search"
                      value={productQuery}
                      onChange={(event) => setProductQuery(event.target.value)}
                      placeholder="Search products, materials or categories..."
                      aria-label="Search manufacturer catalogue"
                      className="w-full rounded-full border border-outline-variant bg-surface py-2.5 pl-10 pr-4 text-sm outline-none focus:border-primary"
                    />
                  </label>
                  <label className="relative flex items-center">
                    <ArrowUpDown className="pointer-events-none absolute left-3 h-4 w-4 text-primary" aria-hidden="true" />
                    <select
                      value={productSort}
                      onChange={(event) => setProductSort(event.target.value)}
                      aria-label="Sort manufacturer catalogue"
                      className="w-full rounded-full border border-outline-variant bg-surface py-2.5 pl-9 pr-4 text-sm font-semibold text-primary sm:w-auto"
                    >
                      <option value="featured">Sort: Featured</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                    </select>
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-on-surface-variant" aria-live="polite">
                    {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"} found
                  </p>
                  {(productQuery || productCategory !== "All" || productSort !== "featured") && (
                    <button
                      type="button"
                      onClick={() => {
                        setProductQuery("");
                        setProductCategory("All");
                        setProductSort("featured");
                      }}
                      className="text-sm font-semibold text-primary underline underline-offset-4 hover:text-secondary"
                    >
                      Clear filters
                    </button>
                  )}
                </div>
              </div>

              {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {filteredProducts.map((product) => (
                    <article
                      key={product.id}
                      className="flex h-full flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-sm transition-shadow hover:shadow-md"
                    >
                      <img
                        src={product.img}
                        alt={product.name}
                        className="h-52 w-full object-cover"
                      />
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-primary-container px-3 py-1 text-xs font-semibold text-primary">
                            {product.category}
                          </span>
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${pausedProductIds.includes(product.id) ? "bg-error-container text-error" : "bg-surface-container text-on-surface-variant"}`}>
                            {pausedProductIds.includes(product.id) ? "Unavailable · Paused" : product.availability}
                          </span>
                        </div>
                        <h3 className="mt-3 font-headline text-lg font-semibold text-primary">
                          {product.name}
                        </h3>
                        <p className="mt-2 flex-1 text-sm leading-relaxed text-on-surface-variant">
                          {product.description}
                        </p>
                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant pt-4">
                          <span className="font-headline text-xl font-semibold text-primary tabular-nums">
                            {formatINR(product.price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleProductPause(product.id)}
                            aria-label={pausedProductIds.includes(product.id) ? `Resume ${product.name}` : `Pause ${product.name}`}
                            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${pausedProductIds.includes(product.id) ? "bg-primary text-on-primary hover:bg-secondary" : "border border-error/40 text-error hover:bg-error-container/40"}`}
                          >
                            {pausedProductIds.includes(product.id) ? (
                              <><PlayCircle className="h-4 w-4" aria-hidden="true" /> Resume Product</>
                            ) : (
                              <><PauseCircle className="h-4 w-4" aria-hidden="true" /> Pause Product</>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-16 text-center">
                  <h3 className="font-headline text-2xl font-semibold text-primary">
                    No matching products
                  </h3>
                  <p className="mt-2 text-sm text-on-surface-variant">
                    Try another search term or select a different category.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setProductQuery("");
                      setProductCategory("All");
                      setProductSort("featured");
                    }}
                    className="mt-5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-secondary"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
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

    </div>
  );
}
