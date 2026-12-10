"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  Award,
  Bell,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  PackageCheck,
  ShieldCheck,
  Truck,
  Users,
} from "lucide-react";
import { PRODUCTS, formatINR } from "@/data/catalogue";
import { PAUSED_PRODUCTS_KEY } from "@/lib/portal-data";
import { useStore } from "@/context/StoreContext";
import { ManufacturerShell } from "@/components/ManufacturerShell";
import { UserAvatar } from "@/components/UserAvatar";

type MfgTab =
  | "dashboard"
  | "products"
  | "orders"
  | "quality"
  | "payments"
  | "profile";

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
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface flex items-center justify-center p-8 text-base text-on-surface-variant">
          Loading Manufacturer Portal...
        </div>
      }
    >
      <ManufacturerContent />
    </Suspense>
  );
}

function ManufacturerContent() {
  const searchParams = useSearchParams();
  const rawTab = (searchParams.get("tab") as MfgTab) || "dashboard";
  const initialTab: MfgTab = [
    "dashboard",
    "products",
    "orders",
    "quality",
    "payments",
    "profile",
  ].includes(rawTab)
    ? rawTab
    : "dashboard";

  return <ManufacturerInner key={initialTab} initialTab={initialTab} />;
}

function ManufacturerInner({ initialTab }: { initialTab: MfgTab }) {
  const {
    hydrated,
    customers,
    ambassadors,
    ambassadorApplications,
    isManufacturerLoggedIn,
    manufacturerEmail,
    loginManufacturerDemo,
    reviewAmbassadorApplication,
    resetManufacturerPassword,
  } = useStore();

  const [activeTab, setActiveTab] = useState<MfgTab>(initialTab);
  const [mfgOrders, setMfgOrders] = useState(INITIAL_MFG_ORDERS);
  const [pausedIds, setPausedIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(PAUSED_PRODUCTS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [statusNote, setStatusNote] = useState<string | null>(null);

  // Account Settings & Reset Password state
  const [resetFormOpen, setResetFormOpen] = useState(true);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [resetError, setResetError] = useState("");
  const [resetSuccess, setResetSuccess] = useState("");
  const [resetBusy, setResetBusy] = useState(false);

  async function handleResetPasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setResetError("");
    setResetSuccess("");
    setResetBusy(true);
    const res = await resetManufacturerPassword({
      currentPassword,
      newPassword,
      confirmPassword,
    });
    setResetBusy(false);
    if (!res.ok) {
      setResetError(res.error || "Unable to update password.");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowCurrentPw(false);
    setShowNewPw(false);
    setShowConfirmPw(false);
    setResetSuccess(
      res.message ||
        "Password updated locally for demo verification via SHA-256."
    );
  }

  function handleCancelResetPassword() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowCurrentPw(false);
    setShowNewPw(false);
    setShowConfirmPw(false);
    setResetError("");
    setResetSuccess("");
    setResetFormOpen(false);
  }

  const pendingApplications = hydrated
    ? ambassadorApplications.filter((a) => a.status === "Pending")
    : [];

  function handleQuickDecision(
    applicationId: string,
    decision: "Approved" | "Rejected"
  ) {
    const res = reviewAmbassadorApplication(applicationId, decision);
    if (!res.ok) {
      setStatusNote(res.error || "Unable to review application.");
      return;
    }
    setStatusNote(
      `Application #${applicationId} marked as ${decision} and customer notified.`
    );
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
    setPausedIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      if (typeof window !== "undefined") {
        window.localStorage.setItem(PAUSED_PRODUCTS_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event("mp-portal-data-updated"));
      }
      return next;
    });
  }

  return (
    <ManufacturerShell
      activeSection={activeTab}
      onSelectDashboardTab={(t) => setActiveTab(t)}
    >
      <div className="text-on-surface font-body">
        {/* Deep Burgundy & Plum Studio Banner */}
        <section className="bg-gradient-to-br from-primary via-secondary to-primary text-on-primary border-b-4 border-tertiary border-gold-frame py-8 lg:py-10">
          <div className="w-full px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-6 flex flex-col gap-4">
              <span className="self-start px-3.5 py-1 rounded-full bg-primary/80 border border-tertiary font-label text-xs sm:text-sm font-semibold text-on-primary">
                Bengaluru Print &amp; Bindery Lab
              </span>
              <h1 className="font-headline text-3xl sm:text-4xl lg:text-[42px] font-semibold text-on-primary leading-tight">
                Manufacturer Operations Overview
              </h1>
              <p className="text-base md:text-lg text-on-primary/90 leading-relaxed">
                Live studio queue across order intake, archival pigment
                printing, 3-point quality inspection, customer accounts, and
                ambassador network governance.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("orders")}
                  className="px-6 py-3 rounded-full bg-gold-shimmer text-on-tertiary font-label text-sm sm:text-base font-semibold shadow-sm hover:opacity-95 cursor-pointer"
                >
                  Review New Orders
                </button>
                <Link
                  href="/manufacturer/ambassadors?view=applications"
                  className="px-6 py-3 rounded-full bg-secondary text-on-secondary border border-tertiary font-label text-sm sm:text-base font-semibold hover:opacity-95"
                >
                  Ambassador Applications ({pendingApplications.length})
                </Link>
                <Link
                  href="/manufacturer/login"
                  className="px-4 py-2 rounded-full text-tertiary font-label text-sm font-semibold underline hover:opacity-90"
                >
                  Staff Portal Login
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border-4 border-tertiary border-gold-frame shadow-lg bg-primary">
                <img
                  src="/images/portal_ambassador.jpg"
                  alt="Mindful Photography Manufacturer Portal workshop showcase"
                  className="w-full h-64 sm:h-72 md:h-80 object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <div className="w-full px-4 sm:px-6 lg:px-8 py-6 lg:py-8 flex flex-col gap-7 lg:gap-8">
          {statusNote && (
            <div className="p-4 rounded-xl bg-primary-container border border-tertiary text-sm font-semibold text-primary flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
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
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                  <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm">
                    <p className="font-label text-sm font-semibold text-on-surface-variant">
                      Total Orders
                    </p>
                    <p className="font-headline text-3xl font-semibold text-primary tabular-nums mt-1.5">
                      1,284
                    </p>
                    <p className="font-label text-xs sm:text-sm font-semibold text-secondary mt-1">
                      +14% this month
                    </p>
                  </article>
                  <article className="bg-surface-container-lowest rounded-xl border-2 border-tertiary p-5 shadow-sm">
                    <p className="font-label text-sm font-semibold text-secondary">
                      New Orders
                    </p>
                    <p className="font-headline text-3xl font-semibold text-primary tabular-nums mt-1.5">
                      18
                    </p>
                    <p className="font-label text-xs sm:text-sm font-semibold text-primary mt-1">
                      Awaiting acceptance
                    </p>
                  </article>
                  <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm">
                    <p className="font-label text-sm font-semibold text-on-surface-variant">
                      Processing
                    </p>
                    <p className="font-headline text-3xl font-semibold text-primary tabular-nums mt-1.5">
                      34
                    </p>
                    <p className="font-label text-xs sm:text-sm font-semibold text-on-surface-variant mt-1">
                      In bindery &amp; print
                    </p>
                  </article>
                  <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm">
                    <p className="font-label text-sm font-semibold text-on-surface-variant">
                      Pending QC
                    </p>
                    <p className="font-headline text-3xl font-semibold text-primary tabular-nums mt-1.5">
                      11
                    </p>
                    <p className="font-label text-xs sm:text-sm font-semibold text-secondary mt-1">
                      3-point check
                    </p>
                  </article>
                  <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm">
                    <p className="font-label text-sm font-semibold text-on-surface-variant">
                      Ready Dispatch
                    </p>
                    <p className="font-headline text-3xl font-semibold text-primary tabular-nums mt-1.5">
                      9
                    </p>
                    <p className="font-label text-xs sm:text-sm font-semibold text-on-surface-variant mt-1">
                      Packed &amp; sealed
                    </p>
                  </article>
                  <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-5 shadow-sm">
                    <p className="font-label text-sm font-semibold text-on-surface-variant">
                      Completed
                    </p>
                    <p className="font-headline text-3xl font-semibold text-primary tabular-nums mt-1.5">
                      1,212
                    </p>
                    <p className="font-label text-xs sm:text-sm font-semibold text-primary mt-1">
                      99.2% on-time
                    </p>
                  </article>
                </div>
              </section>

              {/* Monthly Statistics + Production Floor Capacity */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="font-headline text-2xl font-semibold text-secondary">
                        Monthly Order Statistics
                      </h2>
                      <p className="text-sm text-on-surface-variant mt-0.5">
                        Completed vs. in-production studio volume (Jul – Dec
                        2026)
                      </p>
                    </div>
                    <span className="px-3.5 py-1 rounded-full bg-primary-container text-primary font-label text-xs sm:text-sm font-semibold">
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
                        <span className="font-label text-sm font-semibold text-primary tabular-nums">
                          {bar.val}
                        </span>
                        <div
                          className={`w-full max-w-12 rounded-t-md ${bar.cls}`}
                          style={{ height: bar.h }}
                        />
                        <span className="font-label text-xs sm:text-sm text-on-surface-variant">
                          {bar.m}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-5 bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col justify-between gap-4">
                  <div>
                    <h2 className="font-headline text-2xl font-semibold text-secondary mb-1">
                      Production &amp; Status Overview
                    </h2>
                    <p className="text-sm text-on-surface-variant mb-4">
                      Active studio floor capacity by stage
                    </p>
                    <div className="flex flex-col gap-3.5">
                      {[
                        { label: "Archival Pigment Printing", pct: 84, bar: "bg-primary" },
                        { label: "Silk & Linen Album Bindery", pct: 72, bar: "bg-secondary" },
                        { label: "Walnut Frame Joinery", pct: 65, bar: "bg-primary" },
                        { label: "Quality Check & Packaging", pct: 91, bar: "bg-tertiary" },
                      ].map((row) => (
                        <div key={row.label}>
                          <div className="flex justify-between font-label text-sm font-semibold mb-1.5">
                            <span className="text-primary">{row.label}</span>
                            <span className="tabular-nums text-secondary">
                              {row.pct}%
                            </span>
                          </div>
                          <div className="w-full h-3 rounded-full bg-primary-container overflow-hidden">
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
                    className="text-center py-3 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary cursor-pointer"
                  >
                    Open Production Floor
                  </button>
                </div>
              </section>

              {/* Recent Studio Orders + Alerts */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm overflow-x-auto">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-headline text-2xl font-semibold text-secondary">
                      Recent Studio Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab("orders")}
                      className="font-label text-sm font-semibold text-primary hover:text-secondary underline cursor-pointer"
                    >
                      Manage Orders →
                    </button>
                  </div>
                  <table className="w-full text-left border-collapse text-sm sm:text-base">
                    <thead>
                      <tr className="border-b border-outline-variant font-label text-xs sm:text-sm font-bold text-secondary">
                        <th className="py-3 pr-3">Order ID</th>
                        <th className="py-3 pr-3">Customer</th>
                        <th className="py-3 pr-3">Product</th>
                        <th className="py-3 pr-3">Amount</th>
                        <th className="py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant">
                      {mfgOrders.map((ord) => (
                        <tr key={ord.id}>
                          <td className="py-3.5 pr-3 font-mono text-xs sm:text-sm font-semibold text-primary">
                            {ord.id}
                          </td>
                          <td className="py-3.5 pr-3 font-medium">{ord.customer}</td>
                          <td className="py-3.5 pr-3">{ord.product}</td>
                          <td className="py-3.5 pr-3 tabular-nums font-semibold">
                            {formatINR(ord.amount)}
                          </td>
                          <td className="py-3.5">
                            <span className="px-3 py-1 rounded-full bg-primary-container text-primary font-label text-xs sm:text-sm font-semibold whitespace-nowrap">
                              {ord.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <aside className="lg:col-span-4 bg-primary-container/60 rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col gap-3.5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-headline text-2xl font-semibold text-secondary flex items-center gap-2">
                      <Bell className="w-5 h-5" aria-hidden="true" />
                      <span>Studio Alerts</span>
                    </h2>
                  </div>
                  <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4">
                    <p className="font-label text-sm font-semibold text-primary">
                      New Order #MP-2026-8412
                    </p>
                    <p className="text-sm text-on-surface-variant mt-1">
                      Gold foil monogram requested · 10m ago
                    </p>
                  </div>
                  <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4">
                    <p className="font-label text-sm font-semibold text-primary">
                      QC Passed: #MP-2026-8398
                    </p>
                    <p className="text-sm text-on-surface-variant mt-1">
                      Moved to Packaging &amp; Dispatch · 1h ago
                    </p>
                  </div>
                  <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-4">
                    <p className="font-label text-sm font-semibold text-primary">
                      Settlement Credited: ₹42,850
                    </p>
                    <p className="text-sm text-on-surface-variant mt-1">
                      Batch #ST-1208 cleared · Today
                    </p>
                  </div>
                </aside>
              </section>

              {/* Directory & Governance Quick Access */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-label text-xs sm:text-sm font-semibold text-secondary uppercase tracking-wider">
                        Module 01
                      </p>
                      <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-primary mt-1">
                        Customer Management
                      </h2>
                      <p className="text-sm sm:text-base text-on-surface-variant mt-1.5 leading-relaxed">
                        Inspect customer profiles, active/inactive statuses, order histories, and customer-uploaded print photographs.
                      </p>
                    </div>
                    <span className="w-11 h-11 rounded-full bg-primary-container text-primary inline-flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-outline-variant text-sm">
                    <span className="font-semibold text-primary">
                      {hydrated ? customers.length : 0} Registered Customers
                    </span>
                    <Link
                      href="/manufacturer/customers"
                      className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label font-semibold hover:bg-secondary"
                    >
                      Open Customer Management
                    </Link>
                  </div>
                </div>

                <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col justify-between gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-label text-xs sm:text-sm font-semibold text-secondary uppercase tracking-wider">
                        Module 02
                      </p>
                      <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-primary mt-1">
                        Ambassador Management
                      </h2>
                      <p className="text-sm sm:text-base text-on-surface-variant mt-1.5 leading-relaxed">
                        Manage approved campus &amp; creator ambassadors, track referral codes, commission performance, and account status.
                      </p>
                    </div>
                    <span className="w-11 h-11 rounded-full bg-primary-container text-primary inline-flex items-center justify-center shrink-0">
                      <Award className="w-5 h-5" aria-hidden="true" />
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-outline-variant text-sm">
                    <span className="font-semibold text-primary">
                      {hydrated ? ambassadors.length : 0} Approved Ambassadors
                    </span>
                    <Link
                      href="/manufacturer/ambassadors"
                      className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label font-semibold hover:bg-secondary"
                    >
                      Open Ambassador Management
                    </Link>
                  </div>
                </div>
              </section>

              {/* Ambassador Applications Review Summary */}
              <section
                aria-label="Ambassador Applications"
                className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <FileText className="w-5 h-5 text-primary" aria-hidden="true" />
                      <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-primary">
                        Ambassador Applications
                      </h2>
                      <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 font-label text-xs sm:text-sm font-bold">
                        {pendingApplications.length} Pending
                      </span>
                    </div>
                    <p className="text-sm sm:text-base text-on-surface-variant mt-1">
                      Applications submitted directly by registered customers for Manufacturer Team approval.
                    </p>
                  </div>
                  <Link
                    href="/manufacturer/ambassadors?view=applications"
                    className="px-5 py-2.5 rounded-full border border-tertiary text-primary font-label text-sm font-semibold hover:bg-primary-container"
                  >
                    Review All Applications ({hydrated ? ambassadorApplications.length : 0})
                  </Link>
                </div>

                {hydrated && ambassadorApplications.length === 0 ? (
                  <p className="text-base text-on-surface-variant">
                    No ambassador applications submitted yet.
                  </p>
                ) : (
                  <div className="space-y-3.5">
                    {(hydrated ? ambassadorApplications : []).slice(0, 4).map((app) => (
                      <div
                        key={app.id}
                        className="rounded-xl border border-outline-variant p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface/60"
                      >
                        <div className="flex items-start gap-3.5">
                          <UserAvatar
                            name={app.fullName}
                            avatarUrl={app.avatarUrl}
                            size="md"
                          />
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-headline text-lg font-semibold text-primary">
                                {app.fullName}
                              </p>
                              <span
                                className={`px-3 py-0.5 rounded-full font-label text-xs font-bold ${
                                  app.status === "Approved"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : app.status === "Pending"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-error-container text-error"
                                }`}
                              >
                                {app.status}
                              </span>
                            </div>
                            <p className="text-sm text-on-surface-variant mt-0.5">
                              {app.email} · {app.phone} · Submitted {app.submittedAt}
                            </p>
                            <p className="text-sm text-on-surface mt-1.5 line-clamp-2">
                              {app.reason}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {app.status === "Pending" ? (
                            isManufacturerLoggedIn ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleQuickDecision(app.id, "Approved")}
                                  className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary cursor-pointer"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleQuickDecision(app.id, "Rejected")}
                                  className="px-4 py-2 rounded-full border border-error/40 text-error font-label text-sm font-semibold hover:bg-error-container cursor-pointer"
                                >
                                  Reject
                                </button>
                              </>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-amber-800 bg-amber-50 px-3.5 py-1.5 rounded-full border border-amber-200">
                                <Clock className="w-4 h-4" aria-hidden="true" />
                                Authorize Team to Review
                              </span>
                            )
                          ) : (
                            <Link
                              href="/manufacturer/ambassadors?view=applications"
                              className="px-4 py-2 rounded-full border border-outline-variant text-primary font-label text-sm font-semibold hover:bg-primary-container"
                            >
                              View Record
                            </Link>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {activeTab === "products" && (
            <section className="flex flex-col gap-6">
              <div>
                <h2 className="font-headline text-3xl font-semibold text-primary">
                  Studio Inventory &amp; Catalogue Availability
                </h2>
                <p className="text-base text-on-surface-variant mt-1">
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
                          className="w-full h-52 object-cover"
                        />
                        <div className="p-5 flex flex-col gap-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-3 py-0.5 rounded-full bg-primary-container text-primary font-label text-xs sm:text-sm font-semibold">
                              {p.category}
                            </span>
                            <span
                              className={`px-3 py-0.5 rounded-full font-label text-xs sm:text-sm font-semibold ${
                                paused
                                  ? "bg-surface border border-outline-variant text-on-surface-variant"
                                  : "bg-primary text-on-primary"
                              }`}
                            >
                              {paused ? "Paused" : "Active"}
                            </span>
                          </div>
                          <h3 className="font-headline text-xl font-semibold text-primary">
                            {p.name}
                          </h3>
                          <p className="text-sm text-on-surface-variant">
                            {p.description}
                          </p>
                          <p className="font-title text-lg font-semibold text-primary tabular-nums pt-1">
                            {formatINR(p.price)}
                          </p>
                        </div>
                      </div>
                      <footer className="px-5 pb-5 pt-3 border-t border-outline-variant">
                        <button
                          type="button"
                          onClick={() => toggleProductPause(p.id)}
                          className="w-full py-2.5 rounded-full border border-tertiary text-primary font-label text-sm font-semibold hover:bg-primary-container cursor-pointer"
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
              <div className="flex items-center gap-2.5 mb-5">
                {activeTab === "quality" ? (
                  <ClipboardCheck
                    className="w-6 h-6 text-primary"
                    aria-hidden="true"
                  />
                ) : (
                  <PackageCheck
                    className="w-6 h-6 text-primary"
                    aria-hidden="true"
                  />
                )}
                <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-primary">
                  {activeTab === "quality"
                    ? "3-Point Quality Check & Insured Dispatch Queue"
                    : "Production Floor Order Queue"}
                </h2>
              </div>

              <div className="flex flex-col gap-3.5">
                {mfgOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="p-5 rounded-xl border border-outline-variant bg-surface flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <span className="font-mono text-xs sm:text-sm font-semibold text-primary bg-primary-container px-3 py-0.5 rounded-full">
                        #{ord.id}
                      </span>
                      <h3 className="font-headline text-xl font-semibold text-primary mt-2">
                        {ord.product}
                      </h3>
                      <p className="text-sm text-on-surface-variant mt-0.5">
                        Customer: {ord.customer} · Qty: {ord.qty} ·{" "}
                        {formatINR(ord.amount)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="px-3.5 py-1 rounded-full bg-primary text-on-primary font-label text-xs sm:text-sm font-semibold">
                        {ord.status}
                      </span>
                      {ord.status !== "Dispatched" && (
                        <button
                          type="button"
                          onClick={() => advanceMfgOrder(ord.id)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gold-shimmer text-on-tertiary font-label text-sm font-semibold hover:opacity-95 cursor-pointer"
                        >
                          <Truck className="w-4 h-4" aria-hidden="true" />
                          <span>Advance Stage</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(activeTab === "payments" || activeTab === "profile") && (
            <div className="space-y-6">
              <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm">
                  <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-primary mb-2">
                    Bengaluru Print &amp; Bindery Lab
                  </h2>
                  <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
                    Archival pigment printing, raw mulberry silk bookbinding, and
                    hand-finished Indian walnut frame joinery facility.
                  </p>
                  <dl className="mt-5 flex flex-col gap-2.5 text-sm">
                    <div className="flex justify-between py-2 border-b border-outline-variant">
                      <dt className="text-on-surface-variant">Account Email</dt>
                      <dd className="font-mono font-semibold text-primary">
                        {manufacturerEmail}
                      </dd>
                    </div>
                    <div className="flex justify-between py-2 border-b border-outline-variant">
                      <dt className="text-on-surface-variant">Lab Lead</dt>
                      <dd className="font-semibold text-primary">
                        Vikramaditya Rao
                      </dd>
                    </div>
                    <div className="flex justify-between py-2 border-b border-outline-variant">
                      <dt className="text-on-surface-variant">Location</dt>
                      <dd className="font-semibold text-primary">
                        Peenya Industrial Craft Zone, Bengaluru
                      </dd>
                    </div>
                    <div className="flex justify-between py-2">
                      <dt className="text-on-surface-variant">SLA Compliance</dt>
                      <dd className="font-semibold text-primary">99.2% On-Time</dd>
                    </div>
                  </dl>
                </div>

                <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm">
                  <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-primary mb-2">
                    Recent Studio Settlements
                  </h2>
                  <div className="flex flex-col gap-3 mt-4 text-sm sm:text-base">
                    <div className="p-4 rounded-xl bg-surface border border-outline-variant flex justify-between items-center">
                      <span>Batch #ST-1208 · 08 Dec 2026</span>
                      <strong className="text-primary tabular-nums">₹42,850</strong>
                    </div>
                    <div className="p-4 rounded-xl bg-surface border border-outline-variant flex justify-between items-center">
                      <span>Batch #ST-1201 · 01 Dec 2026</span>
                      <strong className="text-primary tabular-nums">₹38,490</strong>
                    </div>
                  </div>
                </div>
              </section>

              {/* Account Settings & Reset Password */}
              <section
                aria-label="Manufacturer Account Settings and Reset Password"
                className="bg-surface-container-lowest rounded-xl border-2 border-tertiary p-6 sm:p-8 shadow-sm space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant">
                  <div className="flex items-start gap-3">
                    <span className="w-11 h-11 rounded-full bg-primary-container text-primary inline-flex items-center justify-center shrink-0">
                      <KeyRound className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-label text-xs sm:text-sm font-semibold text-secondary uppercase tracking-wider">
                        Account Security Settings
                      </p>
                      <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-primary mt-0.5">
                        Reset Manufacturer Password
                      </h2>
                      <p className="text-sm sm:text-base text-on-surface-variant mt-1">
                        Update the Manufacturer Studio credentials for{" "}
                        <span className="font-mono font-semibold text-primary">
                          {manufacturerEmail}
                        </span>
                        .
                      </p>
                    </div>
                  </div>

                  {!resetFormOpen && (
                    <button
                      type="button"
                      onClick={() => setResetFormOpen(true)}
                      className="self-start sm:self-center px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary cursor-pointer"
                    >
                      Open Reset Password
                    </button>
                  )}
                </div>

                {/* Transparent Demo Authentication Scope Notice */}
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-sm text-amber-900">
                  <AlertTriangle
                    className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-semibold">
                      Demo Authentication Security Scope
                    </p>
                    <p className="mt-0.5 leading-relaxed">
                      Passwords are never stored in plain text. Verification and updates compute a salted Web Crypto SHA-256 digest in this browser&apos;s LocalStorage (`mp_manufacturer_auth_digest_v1`). Because this storefront is a frontend-only demo with no backend identity server, updates apply only inside this browser environment and not across external devices.
                    </p>
                  </div>
                </div>

                {hydrated && !isManufacturerLoggedIn ? (
                  <div className="rounded-xl border border-outline-variant bg-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3 text-sm sm:text-base text-on-surface">
                      <ShieldCheck
                        className="w-5 h-5 text-secondary shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        Authorize the Manufacturer Studio Team session before updating account security settings.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={loginManufacturerDemo}
                      className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary cursor-pointer shrink-0"
                    >
                      Authorize Demo Session
                    </button>
                  </div>
                ) : (
                  resetFormOpen && (
                    <form
                      onSubmit={handleResetPasswordSubmit}
                      className="space-y-5 max-w-2xl"
                    >
                      {resetError && (
                        <div
                          role="alert"
                          className="p-4 rounded-xl bg-error-container border border-error/30 text-error text-sm font-semibold"
                        >
                          {resetError}
                        </div>
                      )}

                      {resetSuccess && (
                        <div
                          role="alert"
                          className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-medium flex items-start gap-2.5"
                        >
                          <CheckCircle2
                            className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{resetSuccess}</span>
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="mfg-current-password"
                          className="block font-label text-sm font-semibold text-primary mb-1.5"
                        >
                          Current Password
                        </label>
                        <div className="relative">
                          <input
                            id="mfg-current-password"
                            type={showCurrentPw ? "text" : "password"}
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            placeholder="Enter current studio password"
                            autoComplete="current-password"
                            required
                            className="w-full pl-4 pr-12 py-3 rounded-xl border border-outline-variant bg-surface text-sm sm:text-base focus:outline-none focus:border-primary"
                          />
                          <button
                            type="button"
                            onClick={() => setShowCurrentPw((v) => !v)}
                            aria-label={
                              showCurrentPw
                                ? "Hide current password"
                                : "Show current password"
                            }
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary cursor-pointer"
                          >
                            {showCurrentPw ? (
                              <EyeOff className="w-5 h-5" aria-hidden="true" />
                            ) : (
                              <Eye className="w-5 h-5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="mfg-new-password"
                            className="block font-label text-sm font-semibold text-primary mb-1.5"
                          >
                            New Password
                          </label>
                          <div className="relative">
                            <input
                              id="mfg-new-password"
                              type={showNewPw ? "text" : "password"}
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="Minimum 8 characters"
                              autoComplete="new-password"
                              required
                              className="w-full pl-4 pr-12 py-3 rounded-xl border border-outline-variant bg-surface text-sm sm:text-base focus:outline-none focus:border-primary"
                            />
                            <button
                              type="button"
                              onClick={() => setShowNewPw((v) => !v)}
                              aria-label={
                                showNewPw
                                  ? "Hide new password"
                                  : "Show new password"
                              }
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary cursor-pointer"
                            >
                              {showNewPw ? (
                                <EyeOff className="w-5 h-5" aria-hidden="true" />
                              ) : (
                                <Eye className="w-5 h-5" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="mfg-confirm-password"
                            className="block font-label text-sm font-semibold text-primary mb-1.5"
                          >
                            Confirm New Password
                          </label>
                          <div className="relative">
                            <input
                              id="mfg-confirm-password"
                              type={showConfirmPw ? "text" : "password"}
                              value={confirmPassword}
                              onChange={(e) =>
                                setConfirmPassword(e.target.value)
                              }
                              placeholder="Re-enter new password"
                              autoComplete="new-password"
                              required
                              className="w-full pl-4 pr-12 py-3 rounded-xl border border-outline-variant bg-surface text-sm sm:text-base focus:outline-none focus:border-primary"
                            />
                            <button
                              type="button"
                              onClick={() => setShowConfirmPw((v) => !v)}
                              aria-label={
                                showConfirmPw
                                  ? "Hide confirm password"
                                  : "Show confirm password"
                              }
                              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary cursor-pointer"
                            >
                              {showConfirmPw ? (
                                <EyeOff className="w-5 h-5" aria-hidden="true" />
                              ) : (
                                <Eye className="w-5 h-5" aria-hidden="true" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <button
                          type="submit"
                          disabled={resetBusy}
                          className="px-6 py-3 rounded-full bg-primary text-on-primary font-label text-sm sm:text-base font-semibold hover:bg-secondary cursor-pointer disabled:opacity-60"
                        >
                          {resetBusy ? "Verifying & Updating..." : "Save Changes"}
                        </button>
                        <button
                          type="button"
                          onClick={handleCancelResetPassword}
                          className="px-6 py-3 rounded-full border border-outline-variant bg-surface text-primary font-label text-sm sm:text-base font-semibold hover:bg-primary-container cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )
                )}
              </section>
            </div>
          )}
        </div>

        <footer className="bg-primary text-on-primary border-t-4 border-tertiary border-gold-frame py-7 mt-auto">
          <div className="w-full px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
            <p className="text-on-primary/85">
              Mindful Photography · Manufacturer Operations &amp; Archival Print
              Lab
            </p>
            <div className="flex items-center gap-4">
              <Link href="/" className="text-tertiary hover:underline">
                Home
              </Link>
              <Link href="/products" className="text-tertiary hover:underline">
                Products
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </ManufacturerShell>
  );
}
