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
  Wallet,
  Boxes,
  History,
  MoreVertical,
  X,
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
  readProductStock,
  adjustProductStock,
  listStockMovements,
  type ProductStock,
  type StockMovement,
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
const MANUFACTURER_ACTIVE_TAB_KEY = "mp_manufacturer_active_tab_v1";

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
  const [productStock, setProductStock] = useState<ProductStock>({});
  const [stockAdjustments, setStockAdjustments] = useState<Record<string, string>>({});
  const [stockReasons, setStockReasons] = useState<Record<string, string>>({});
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [stockMenuProductId, setStockMenuProductId] = useState<string | null>(null);
  const [stockEditorProductId, setStockEditorProductId] = useState<string | null>(null);
  const [productSectionView, setProductSectionView] = useState<"catalogue" | "history">("catalogue");
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [ambassadorApplications, setAmbassadorApplications] = useState<SharedAmbassadorApplication[]>([]);

  function refreshPortalData() {
    setMfgOrders(listManufacturerOrders());
    setCustomers(listManufacturerCustomers());
    setAmbassadorApplications(readApplications());
    setApprovedAmbassadors(readApprovedAmbassadors());
    setProductStock(readProductStock());
    setStockMovements(listStockMovements());
    try {
      const paused = window.localStorage.getItem(PAUSED_PRODUCTS_KEY);
      setPausedProductIds(paused ? JSON.parse(paused) as string[] : []);
    } catch {
      setPausedProductIds([]);
    }
  }

  useEffect(() => {
    // Restore the last selected Manufacturer section after a browser refresh.
    const onRefresh = () => refreshPortalData();
    const timer = window.setTimeout(() => {
      const savedTab = window.localStorage.getItem(MANUFACTURER_ACTIVE_TAB_KEY);
      const validTabs: MfgTab[] = ["dashboard", "products", "orders", "customers", "quality", "payments", "profile", "ambassadors"];
      if (savedTab === "stock-history") setActiveTab("products");
      else if (savedTab && validTabs.includes(savedTab as MfgTab)) {
        setActiveTab(savedTab as MfgTab);
      }
      refreshPortalData();
    }, 0);
    window.addEventListener("mp-portal-data-updated", onRefresh);
    window.addEventListener("storage", onRefresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("mp-portal-data-updated", onRefresh);
      window.removeEventListener("storage", onRefresh);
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
      // Notify customer and Ambassador catalogues in this tab; storage handles other tabs.
      window.dispatchEvent(new Event("mp-portal-data-updated"));
      setStatusNote(`Product ${productId} is now ${isPaused ? "available" : "unavailable"} in the catalogue.`);
    } catch {
      setStatusNote("Unable to save this product availability change in this browser.");
    }
  }


  function updateProductStock(productId: string, direction: "add" | "reduce"): boolean {
    const quantity = Number(stockAdjustments[productId]);
    if (!Number.isInteger(quantity) || quantity <= 0) {
      setStatusNote("Enter a whole-number quantity greater than zero.");
      return false;
    }

    const change = direction === "add" ? quantity : -quantity;
    const result = adjustProductStock(
      productId,
      change,
      stockReasons[productId] || (direction === "add" ? "New stock received" : "Manual stock reduction")
    );
    if (!result.ok) {
      setStatusNote(result.error);
      return false;
    }

    setProductStock(result.stock);
    setStockMovements(listStockMovements());
    setStockAdjustments((current) => ({ ...current, [productId]: "" }));
    setStockReasons((current) => ({ ...current, [productId]: "" }));
    const product = PRODUCTS.find((item) => item.id === productId);
    setStatusNote(`${product?.name || "Product"} stock ${direction === "add" ? "increased" : "reduced"} by ${quantity}. New available stock: ${result.movement.newQuantity}.`);
    return true;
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
    { key: "ambassadors", label: "Ambassador Management", icon: Users },
    { key: "profile", label: "Manufacturer Profile", icon: UserRound },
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
                  // Save the selected section so refresh returns to this same section.
                  window.localStorage.setItem(MANUFACTURER_ACTIVE_TAB_KEY, item.key);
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
            onClick={async () => {
              setMobileOpen(false);
              try {
                const response = await fetch("/api/manufacturer/logout", {
                  method: "POST",
                  cache: "no-store",
                });
                if (!response.ok) {
                  setStatusNote("Unable to log out. Please try again.");
                  return;
                }
                window.location.replace("/manufacturer/login");
              } catch {
                setStatusNote("Unable to connect while logging out. Please try again.");
              }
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
                Manufacturer Operations
              </span>
              <h1 className="font-headline text-3xl md:text-4xl font-semibold text-on-primary leading-tight">
                Manufacturer Operations Overview
              </h1>
              <p className="text-sm md:text-base text-on-primary/90 leading-relaxed">
                Manage customer orders, production stages, quality checks, dispatch, catalogue availability and Ambassador applications from one workspace.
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
          {stockEditorProductId && (() => {
            const editingProduct = PRODUCTS.find((item) => item.id === stockEditorProductId);
            if (!editingProduct) return null;
            return (
              <div
                className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
                role="presentation"
                onMouseDown={(event) => {
                  if (event.target === event.currentTarget) setStockEditorProductId(null);
                }}
              >
                <section
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="stock-editor-title"
                  className="w-full max-w-md rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 shadow-2xl"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-secondary">Inventory adjustment</p>
                      <h2 id="stock-editor-title" className="mt-1 font-headline text-xl font-semibold text-primary">Edit available stock</h2>
                      <p className="mt-1 text-sm text-on-surface-variant">{editingProduct.name}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setStockEditorProductId(null);
                        setStockAdjustments((current) => ({ ...current, [editingProduct.id]: "" }));
                        setStockReasons((current) => ({ ...current, [editingProduct.id]: "" }));
                      }}
                      aria-label="Close stock editor"
                      className="rounded-full p-2 text-on-surface-variant hover:bg-surface-container-high hover:text-primary"
                    >
                      <X className="h-5 w-5" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mt-4 rounded-xl bg-surface p-3">
                    <p className="text-xs font-semibold text-on-surface-variant">Current available stock</p>
                    <p className="mt-1 font-headline text-3xl font-semibold text-primary tabular-nums">
                      {productStock[editingProduct.id] ?? 0} <span className="text-sm font-normal text-on-surface-variant">units</span>
                    </p>
                  </div>
                  <label className="mt-4 block text-xs font-semibold text-on-surface-variant">Quantity to adjust</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    value={stockAdjustments[editingProduct.id] ?? ""}
                    onChange={(event) => setStockAdjustments((current) => ({ ...current, [editingProduct.id]: event.target.value }))}
                    placeholder="Enter quantity"
                    aria-label={`Quantity to adjust for ${editingProduct.name}`}
                    autoFocus
                    className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm text-on-surface outline-none focus:border-primary"
                  />
                  <label className="mt-3 block text-xs font-semibold text-on-surface-variant">Reason (optional)</label>
                  <input
                    type="text"
                    value={stockReasons[editingProduct.id] ?? ""}
                    onChange={(event) => setStockReasons((current) => ({ ...current, [editingProduct.id]: event.target.value }))}
                    placeholder="e.g. New delivery received"
                    aria-label={`Reason for stock adjustment for ${editingProduct.name}`}
                    className="mt-1 w-full rounded-lg border border-outline-variant bg-surface px-3 py-2.5 text-sm text-on-surface outline-none focus:border-primary"
                  />
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (updateProductStock(editingProduct.id, "add")) setStockEditorProductId(null);
                      }}
                      className="rounded-full bg-primary px-4 py-3 text-sm font-semibold text-on-primary hover:bg-secondary"
                    >
                      Add stock
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (updateProductStock(editingProduct.id, "reduce")) setStockEditorProductId(null);
                      }}
                      disabled={(productStock[editingProduct.id] ?? 0) === 0}
                      className="rounded-full border border-error/40 px-4 py-3 text-sm font-semibold text-error hover:bg-error-container/40 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Reduce stock
                    </button>
                  </div>
                </section>
              </div>
            );
          })()}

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
                      {mfgOrders.length}
                    </p>
                    <p className="font-label text-xs font-semibold text-secondary mt-1">
                      Across customer accounts
                    </p>
                  </article>
                  <article className="bg-surface-container-lowest rounded-xl border-2 border-tertiary p-4 shadow-sm">
                    <p className="font-label text-xs font-semibold text-secondary">
                      New Orders
                    </p>
                    <p className="font-headline text-2xl font-semibold text-primary tabular-nums mt-1">
                      {mfgOrders.filter((order) => order.stageIndex <= 1).length}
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
                      {mfgOrders.filter((order) => order.stageIndex >= 2 && order.stageIndex <= 3).length}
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
                      {mfgOrders.filter((order) => order.stageIndex === 4).length}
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
                      {mfgOrders.filter((order) => order.stageIndex >= 5 && order.stageIndex < 7).length}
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
                      {mfgOrders.filter((order) => order.stageIndex >= 7).length}
                    </p>
                    <p className="font-label text-xs font-semibold text-primary mt-1">
                      Delivered orders
                    </p>
                  </article>
                </div>
              </section>

              <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {[
                  { label: "Customer Accounts", value: customers.length, detail: "Registered customer profiles" },
                  { label: "Approved Ambassadors", value: approvedAmbassadors.length, detail: "Eligible Ambassador accounts" },
                  { label: "Pending Applications", value: ambassadorApplications.filter((item) => item.status === "Pending").length, detail: "Awaiting Manufacturer review" },
                ].map((metric) => (
                  <article key={metric.label} className="rounded-xl border border-outline-variant bg-surface-container-lowest p-5 shadow-sm">
                    <p className="text-xs font-semibold uppercase tracking-wide text-secondary">{metric.label}</p>
                    <p className="mt-2 font-headline text-3xl font-semibold text-primary tabular-nums">{metric.value}</p>
                    <p className="mt-1 text-xs text-on-surface-variant">{metric.detail}</p>
                  </article>
                ))}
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
                            {ord.orderNumber}
                          </td>
                          <td className="py-3 pr-3">{ord.customerName}</td>
                          <td className="py-3 pr-3">{ord.items.map((item) => item.name).join(", ")}</td>
                          <td className="py-3 pr-3 tabular-nums">
                            {formatINR(ord.total)}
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
                    <p className="font-label text-xs font-semibold text-primary">{mfgOrders.filter((order) => order.stageIndex <= 1).length} orders need production review</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">Customer orders currently awaiting early-stage processing.</p>
                  </div>
                  <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-3">
                    <p className="font-label text-xs font-semibold text-primary">{mfgOrders.filter((order) => order.stageIndex === 4).length} orders in quality check</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">Review quality queue before packaging.</p>
                  </div>
                  <div className="bg-surface-container-lowest rounded-lg border border-outline-variant p-3">
                    <p className="font-label text-xs font-semibold text-primary">{ambassadorApplications.filter((application) => application.status === "Pending").length} Ambassador applications pending</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">Review applications in Partner Management.</p>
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

              <div className="flex flex-wrap gap-2 border-b border-outline-variant pb-3">
                <button
                  type="button"
                  onClick={() => setProductSectionView("catalogue")}
                  aria-pressed={productSectionView === "catalogue"}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${productSectionView === "catalogue" ? "bg-primary text-on-primary" : "border border-outline-variant bg-surface-container-lowest text-primary hover:bg-primary-container"}`}
                >
                  Products
                </button>
                <button
                  type="button"
                  onClick={() => setProductSectionView("history")}
                  aria-pressed={productSectionView === "history"}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${productSectionView === "history" ? "bg-primary text-on-primary" : "border border-outline-variant bg-surface-container-lowest text-primary hover:bg-primary-container"}`}
                >
                  <History className="h-4 w-4" aria-hidden="true" /> Stock History
                </button>
              </div>

              {productSectionView === "catalogue" ? (
                <>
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


                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Products tracked</p>
                    <p className="mt-1 font-headline text-2xl font-semibold text-primary tabular-nums">{PRODUCTS.length}</p>
                  </div>
                  <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Total units available</p>
                    <p className="mt-1 font-headline text-2xl font-semibold text-primary tabular-nums">{Object.values(productStock).reduce((sum, quantity) => sum + quantity, 0)}</p>
                  </div>
                  <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Low / out of stock</p>
                    <p className="mt-1 font-headline text-2xl font-semibold text-primary tabular-nums">{PRODUCTS.filter((item) => (productStock[item.id] ?? 0) <= 5).length}</p>
                    <p className="text-xs text-on-surface-variant">5 units or fewer</p>
                  </div>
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

                        <div className="relative mt-4 rounded-xl border border-outline-variant bg-surface p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><Boxes className="h-4 w-4" aria-hidden="true" /> Available stock</span>
                            <div className="flex items-center gap-2">
                              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${(productStock[product.id] ?? 0) === 0 ? "bg-error-container text-error" : (productStock[product.id] ?? 0) <= 5 ? "bg-tertiary-container text-on-tertiary-container" : "bg-primary-container text-primary"}`}>
                                {(productStock[product.id] ?? 0) === 0 ? "Out of stock" : (productStock[product.id] ?? 0) <= 5 ? "Low stock" : "In stock"}
                              </span>
                              <button
                                type="button"
                                onClick={() => setStockMenuProductId((current) => current === product.id ? null : product.id)}
                                aria-label={`Stock options for ${product.name}`}
                                aria-haspopup="menu"
                                aria-expanded={stockMenuProductId === product.id}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-primary"
                              >
                                <MoreVertical className="h-5 w-5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                          {stockMenuProductId === product.id && (
                            <div role="menu" className="absolute right-3 top-12 z-20 min-w-36 rounded-xl border border-outline-variant bg-surface-container-lowest p-1.5 shadow-lg">
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setStockEditorProductId(product.id);
                                  setStockMenuProductId(null);
                                }}
                                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-primary transition-colors hover:bg-primary-container"
                              >
                                <Boxes className="h-4 w-4" aria-hidden="true" /> Edit stock
                              </button>
                            </div>
                          )}
                          <p className="mt-2 font-headline text-3xl font-semibold text-primary tabular-nums">{productStock[product.id] ?? 0} <span className="text-sm font-normal text-on-surface-variant">units</span></p>
                        </div>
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

                </>
              ) : (

            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-secondary">Inventory records</p>
                  <h2 className="mt-1 font-headline text-2xl font-semibold text-primary">Stock History</h2>
                  <p className="mt-1 text-sm text-on-surface-variant">Review every stock addition and reduction made from the Manufacturer portal, including the reason and resulting balance.</p>
                </div>
                <div className="rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3">
                  <p className="text-xs font-semibold text-on-surface-variant">Recorded changes</p>
                  <p className="mt-1 font-headline text-2xl font-semibold text-primary tabular-nums">{stockMovements.length}</p>
                </div>
              </div>

              {stockMovements.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-14 text-center">
                  <History className="mx-auto h-9 w-9 text-primary" aria-hidden="true" />
                  <h3 className="mt-3 font-headline text-xl font-semibold text-primary">No stock history yet</h3>
                  <p className="mt-1 text-sm text-on-surface-variant">Stock changes will appear here after you add or reduce a product&apos;s quantity.</p>
                  <button
                    type="button"
                    onClick={() => setProductSectionView("catalogue")}
                    className="mt-4 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-on-primary hover:bg-secondary"
                  >
                    Go to Products
                  </button>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-sm">
                  <div className="hidden grid-cols-[minmax(0,1.5fr)_minmax(100px,0.7fr)_minmax(110px,0.8fr)_minmax(130px,1fr)] gap-4 border-b border-outline-variant bg-surface-container-low px-5 py-3 text-xs font-semibold uppercase tracking-wide text-on-surface-variant md:grid">
                    <span>Product / Reason</span>
                    <span>Change</span>
                    <span>Stock balance</span>
                    <span>Date &amp; Time</span>
                  </div>
                  <div className="divide-y divide-outline-variant">
                    {stockMovements.map((movement) => {
                      const item = PRODUCTS.find((product) => product.id === movement.productId);
                      return (
                        <article key={movement.id} className="grid grid-cols-1 gap-2 px-5 py-4 md:grid-cols-[minmax(0,1.5fr)_minmax(100px,0.7fr)_minmax(110px,0.8fr)_minmax(130px,1fr)] md:items-center md:gap-4">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-primary">{item?.name || movement.productId}</p>
                            <p className="mt-1 text-xs text-on-surface-variant">{movement.reason || "No reason provided"}</p>
                          </div>
                          <div>
                            <span className="text-xs text-on-surface-variant md:hidden">Quantity change: </span>
                            <span className={`text-sm font-semibold tabular-nums ${movement.change > 0 ? "text-primary" : "text-error"}`}>{movement.change > 0 ? "+" : ""}{movement.change} units</span>
                          </div>
                          <div>
                            <span className="text-xs text-on-surface-variant md:hidden">Previous → New: </span>
                            <span className="text-sm font-medium tabular-nums text-on-surface">{movement.previousQuantity} → {movement.newQuantity}</span>
                          </div>
                          <p className="text-xs text-on-surface-variant">{new Date(movement.createdAt).toLocaleString("en-IN")}</p>
                        </article>
                      );
                    })}
                  </div>
                </div>
              )}
              <p className="text-xs text-on-surface-variant">This history records manual stock adjustments made in this browser. It does not include automatic deductions from customer orders.</p>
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
                {mfgOrders.filter((ord) => activeTab !== "quality" || ord.stageIndex >= 4).length === 0 ? (
                  <div className="rounded-xl border border-dashed border-outline-variant p-10 text-center">
                    <PackageCheck className="mx-auto h-8 w-8 text-primary" aria-hidden="true" />
                    <h3 className="mt-3 font-headline text-xl font-semibold text-primary">No orders in this queue</h3>
                    <p className="mt-1 text-sm text-on-surface-variant">Customer orders will appear here when they are placed.</p>
                  </div>
                ) : mfgOrders.filter((ord) => activeTab !== "quality" || ord.stageIndex >= 4).map((ord) => (
                  <div
                    key={ord.orderNumber}
                    className="p-4 rounded-xl border border-outline-variant bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <span className="font-mono text-xs font-semibold text-primary bg-primary-container px-2.5 py-0.5 rounded-full">
                        #{ord.orderNumber}
                      </span>
                      <h3 className="font-headline text-lg font-semibold text-primary mt-1.5">
                        {ord.items.map((item) => item.name).join(", ")}
                      </h3>
                      <p className="text-xs text-on-surface-variant">
                        Customer: {ord.customerName} · {ord.customerEmail} · Qty: {ord.items.reduce((sum, item) => sum + item.qty, 0)} · {formatINR(ord.total)}
                      </p>
                      {ord.referralCode && <p className="mt-1 text-xs font-semibold text-secondary">Ambassador referral: {ord.referralCode}</p>}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 rounded-full bg-primary text-on-primary font-label text-xs font-semibold">
                        {ord.status}
                      </span>
                      {ord.stageIndex < 7 && (
                        <button
                          type="button"
                          onClick={() => advanceMfgOrder(ord)}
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

          {activeTab === "customers" && (
            <section className="flex flex-col gap-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-secondary">Customer records</p>
                  <h2 className="mt-1 font-headline text-2xl font-semibold text-primary">Customer Management</h2>
                  <p className="mt-1 text-sm text-on-surface-variant">View customer profiles and order history totals. Customer accounts cannot be deactivated from this portal.</p>
                </div>
                <span className="rounded-full bg-primary-container px-3 py-1.5 text-xs font-semibold text-primary">{customers.length} customer accounts</span>
              </div>
              {customers.length === 0 ? (
                <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-14 text-center">
                  <Users className="mx-auto h-8 w-8 text-primary" aria-hidden="true" />
                  <h3 className="mt-3 font-headline text-xl font-semibold text-primary">No customer accounts found</h3>
                  <p className="mt-1 text-sm text-on-surface-variant">Customer profiles will appear after a customer registers or signs in on this browser.</p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface-container-lowest">
                  <table className="w-full min-w-[760px] text-left text-sm">
                    <thead className="bg-surface-container-low text-xs text-secondary">
                      <tr>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Contact</th>
                        <th className="px-4 py-3">Orders</th>
                        <th className="px-4 py-3">Order Value</th>
                        <th className="px-4 py-3">Account</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {customers.map((customer) => (
                        <tr key={customer.email}>
                          <td className="px-4 py-4">
                            <p className="font-semibold text-primary">{customer.name}</p>
                            <p className="mt-0.5 text-xs text-on-surface-variant">{customer.city || "Location not provided"}</p>
                          </td>
                          <td className="px-4 py-4">
                            <p>{customer.email}</p>
                            <p className="mt-0.5 text-xs text-on-surface-variant">{customer.phone || "Phone not provided"}</p>
                          </td>
                          <td className="px-4 py-4 tabular-nums">{customer.orderCount}</td>
                          <td className="px-4 py-4 font-semibold tabular-nums text-primary">{formatINR(customer.totalSpend)}</td>
                          <td className="px-4 py-4">
                            <span className="rounded-full bg-surface-container-high px-3 py-1 text-xs font-semibold text-on-surface-variant">Customer-managed</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <p className="text-xs text-on-surface-variant">Customer account access is not controlled by the Manufacturer.</p>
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
                      {application.status === "Approved" && application.referralCode && (
                        <div className="rounded-lg border border-outline-variant bg-primary-container/40 p-3 text-xs">
                          <p className="font-semibold text-primary">Ambassador access created</p>
                          <p className="mt-1 text-on-surface-variant">ID: {application.ambassadorAccountId} · Referral code: {application.referralCode}</p>
                          {application.temporaryPassword && <p className="mt-1 break-all text-on-surface-variant">Temporary demo password: <strong>{application.temporaryPassword}</strong></p>}
                        </div>
                      )}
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
              <div className="flex flex-col gap-4 border-t border-outline-variant pt-6">
                <div>
                  <h3 className="font-headline text-xl font-semibold text-primary">Approved Ambassador Accounts</h3>
                  <p className="mt-1 text-sm text-on-surface-variant">Manage access for approved Ambassadors and review their referral identifiers.</p>
                </div>
                {approvedAmbassadors.length === 0 ? (
                  <p className="rounded-lg bg-surface p-4 text-sm text-on-surface-variant">No approved Ambassador accounts yet.</p>
                ) : (
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    {approvedAmbassadors.map((account) => (
                      <article key={account.id} className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="font-mono text-xs text-on-surface-variant">{account.id}</p>
                            <h4 className="mt-1 font-semibold text-primary">{account.name}</h4>
                            <p className="text-xs text-on-surface-variant">{account.email}</p>
                          </div>
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${account.active === false ? "bg-error-container text-error" : "bg-green-100 text-green-800"}`}>{account.active === false ? "Access Paused" : "Active"}</span>
                        </div>
                        <p className="mt-3 text-xs text-on-surface-variant">Referral code: <strong className="text-primary">{account.referralCode}</strong></p>
                        <button type="button" onClick={() => toggleAmbassadorStatus(account)} className="mt-3 rounded-full border border-outline-variant px-3 py-2 text-xs font-semibold text-primary hover:bg-primary-container">
                          {account.active === false ? "Restore Access" : "Pause Access"}
                        </button>
                      </article>
                    ))}
                  </div>
                )}
              </div>
              <p className="text-xs text-on-surface-variant">Demo limitation: applications are stored in this browser&apos;s LocalStorage. They will appear here when both portals are opened in the same browser and origin; they are not yet shared across devices or users.</p>
            </section>
          )}

          {(activeTab === "payments" || activeTab === "profile") && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeTab === "profile" && (
                <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm">
                  <h2 className="font-headline text-2xl font-semibold text-primary mb-2">Manufacturer Profile</h2>
                  <p className="text-sm leading-relaxed text-on-surface-variant">Official organization and staff details have not been configured yet. Add verified organization information when the Manufacturer profile workflow is finalized.</p>
                  <dl className="mt-5 flex flex-col gap-3 text-sm">
                    <div className="flex justify-between gap-4 border-b border-outline-variant pb-2"><dt className="text-on-surface-variant">Organization</dt><dd className="font-semibold text-primary">Not configured</dd></div>
                    <div className="flex justify-between gap-4 border-b border-outline-variant pb-2"><dt className="text-on-surface-variant">Authorized contact</dt><dd className="font-semibold text-primary">Not configured</dd></div>
                    <div className="flex justify-between gap-4"><dt className="text-on-surface-variant">Facility location</dt><dd className="font-semibold text-primary">Not configured</dd></div>
                  </dl>
                </div>
              )}

              {activeTab === "payments" && (
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <Wallet className="h-5 w-5 text-primary" aria-hidden="true" />
                  <h2 className="font-headline text-2xl font-semibold text-primary">Order Payment Overview</h2>
                </div>
                <p className="mt-2 text-sm text-on-surface-variant">Order totals and payment methods recorded by customers. This demo does not confirm settlement or transfer completion.</p>
                <div className="mt-4 rounded-lg bg-primary-container/40 p-4">
                  <p className="text-xs font-semibold text-secondary">Recorded order value</p>
                  <p className="mt-1 font-headline text-2xl font-semibold text-primary tabular-nums">{formatINR(mfgOrders.reduce((sum, order) => sum + order.total, 0))}</p>
                  <p className="mt-1 text-xs text-on-surface-variant">{mfgOrders.length} customer orders</p>
                </div>
                <div className="mt-4 flex flex-col gap-2">
                  {Array.from(new Set(mfgOrders.map((order) => order.paymentMethod))).filter(Boolean).map((method) => (
                    <div key={method} className="flex items-center justify-between rounded-lg border border-outline-variant p-3 text-xs">
                      <span className="font-semibold text-primary">{method}</span>
                      <span className="text-on-surface-variant">{mfgOrders.filter((order) => order.paymentMethod === method).length} orders</span>
                    </div>
                  ))}
                  {mfgOrders.length === 0 && <p className="text-xs text-on-surface-variant">Payment details will appear when customer orders exist.</p>}
                </div>
                <p className="mt-4 text-xs text-on-surface-variant">Ambassador commissions and payouts are not calculated because the commission policy has not been defined.</p>
              </div>
              )}
            </section>
          )}
        </div>
      </main>

    </div>
  );
}
