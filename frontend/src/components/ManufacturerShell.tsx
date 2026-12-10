"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Eye,
  EyeOff,
  Factory,
  FileText,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  Users,
  X,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

export type ManufacturerSection =
  | "dashboard"
  | "orders"
  | "products"
  | "quality"
  | "payments"
  | "profile"
  | "customers"
  | "ambassadors"
  | "applications";

interface ManufacturerShellProps {
  activeSection: ManufacturerSection;
  onSelectDashboardTab?: (
    tab: "dashboard" | "orders" | "products" | "quality" | "payments" | "profile"
  ) => void;
  children: React.ReactNode;
}

export function ManufacturerShell({
  activeSection,
  onSelectDashboardTab,
  children,
}: ManufacturerShellProps) {
  const {
    hydrated,
    customers,
    ambassadors,
    ambassadorApplications,
    isManufacturerLoggedIn,
    loginManufacturer,
    loginManufacturerDemo,
    logoutManufacturer,
  } = useStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [email, setEmail] = useState("studio@mindfulphoto.in");
  const [password, setPassword] = useState("");
  const [showModalPw, setShowModalPw] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  const pendingAppsCount = hydrated
    ? ambassadorApplications.filter((a) => a.status === "Pending").length
    : 0;

  const operationItems: Array<{
    key: "dashboard" | "orders" | "products" | "quality" | "payments" | "profile";
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "orders", label: "Orders Queue", icon: ShoppingBag },
    { key: "products", label: "Products SKUs", icon: Package },
    { key: "quality", label: "Quality & Dispatch", icon: ClipboardCheck },
    { key: "payments", label: "Payments & Alerts", icon: CreditCard },
    { key: "profile", label: "Studio Profile & Security", icon: Factory },
  ];

  async function handleSignInSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    const res = await loginManufacturer(email, password);
    setAuthBusy(false);
    if (!res.ok) {
      setAuthError(res.error || "Authorization failed.");
      return;
    }
    setPassword("");
    setAuthModalOpen(false);
  }

  function renderSidebarNav(onNavigate?: () => void) {
    return (
      <div className="flex flex-col gap-6">
        {/* Operations Modules */}
        <div>
          <p className="px-3 mb-2.5 font-label text-xs font-bold uppercase tracking-wider text-secondary">
            Studio Operations
          </p>
          <div className="space-y-1.5">
            {operationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.key;
              if (onSelectDashboardTab) {
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      onSelectDashboardTab(item.key);
                      onNavigate?.();
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-label text-sm md:text-[15px] font-semibold transition-colors cursor-pointer text-left ${
                      isActive
                        ? "bg-primary text-on-primary shadow-sm"
                        : "text-on-surface hover:bg-primary-container hover:text-primary"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              }
              return (
                <Link
                  key={item.key}
                  href={`/manufacturer?tab=${item.key}`}
                  onClick={onNavigate}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-label text-sm md:text-[15px] font-semibold transition-colors ${
                    isActive
                      ? "bg-primary text-on-primary shadow-sm"
                      : "text-on-surface hover:bg-primary-container hover:text-primary"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Portal Management Modules */}
        <div>
          <p className="px-3 mb-2.5 font-label text-xs font-bold uppercase tracking-wider text-secondary">
            Directory &amp; Governance
          </p>
          <div className="space-y-1.5">
            <Link
              href="/manufacturer/customers"
              onClick={onNavigate}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl font-label text-sm md:text-[15px] font-semibold transition-colors ${
                activeSection === "customers"
                  ? "bg-primary text-on-primary shadow-sm"
                  : "text-on-surface hover:bg-primary-container hover:text-primary"
              }`}
            >
              <span className="flex items-center gap-3">
                <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Customer Management</span>
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  activeSection === "customers"
                    ? "bg-white/20 text-white"
                    : "bg-primary-container text-primary"
                }`}
              >
                {hydrated ? customers.length : 0}
              </span>
            </Link>

            <Link
              href="/manufacturer/ambassadors"
              onClick={onNavigate}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl font-label text-sm md:text-[15px] font-semibold transition-colors ${
                activeSection === "ambassadors"
                  ? "bg-primary text-on-primary shadow-sm"
                  : "text-on-surface hover:bg-primary-container hover:text-primary"
              }`}
            >
              <span className="flex items-center gap-3">
                <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Ambassador Management</span>
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                  activeSection === "ambassadors"
                    ? "bg-white/20 text-white"
                    : "bg-primary-container text-primary"
                }`}
              >
                {hydrated ? ambassadors.length : 0}
              </span>
            </Link>

            <Link
              href="/manufacturer/ambassadors?view=applications"
              onClick={onNavigate}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl font-label text-sm md:text-[15px] font-semibold transition-colors ${
                activeSection === "applications"
                  ? "bg-primary text-on-primary shadow-sm"
                  : "text-on-surface hover:bg-primary-container hover:text-primary"
              }`}
            >
              <span className="flex items-center gap-3">
                <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Ambassador Applications</span>
              </span>
              {pendingAppsCount > 0 && (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    activeSection === "applications"
                      ? "bg-gold-shimmer text-on-tertiary"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {pendingAppsCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Manufacturer Authorization Panel */}
        <div className="rounded-xl border border-tertiary/40 bg-surface-container p-4 space-y-3">
          <div className="flex items-center gap-2">
            {hydrated && isManufacturerLoggedIn ? (
              <ShieldCheck
                className="w-5 h-5 text-emerald-700 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <Lock
                className="w-5 h-5 text-amber-700 shrink-0"
                aria-hidden="true"
              />
            )}
            <span className="font-label text-sm font-bold text-primary">
              {hydrated && isManufacturerLoggedIn
                ? "Team Authorized"
                : "Authorization Required"}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-on-surface-variant leading-relaxed">
            {hydrated && isManufacturerLoggedIn
              ? "Signed in as Manufacturer Studio Team. Account governance & approvals unlocked."
              : "Sign in as Manufacturer Team to activate/deactivate accounts or review applications."}
          </p>
          {hydrated && isManufacturerLoggedIn ? (
            <button
              type="button"
              onClick={logoutManufacturer}
              className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-full border border-outline-variant bg-surface-container-lowest text-primary font-label text-sm font-semibold hover:bg-primary-container cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out Team</span>
            </button>
          ) : (
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={loginManufacturerDemo}
                className="w-full px-3.5 py-2.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary cursor-pointer"
              >
                Demo Team Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="w-full px-3.5 py-2 rounded-full border border-outline-variant bg-surface-container-lowest text-primary font-label text-xs sm:text-sm font-semibold hover:bg-primary-container cursor-pointer"
              >
                Use Studio Credentials
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface overflow-x-hidden">
      {/* Full-Width Top Manufacturer Header */}
      <header className="sticky top-0 z-40 w-full bg-surface-container-lowest border-b-4 border-tertiary border-gold-frame">
        <div className="w-full px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <Link
            href="/manufacturer"
            className="flex items-center gap-3 shrink-0 text-left"
          >
            <span className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary text-on-primary inline-flex items-center justify-center shadow-sm">
              <Factory className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <span className="font-headline text-lg sm:text-xl font-semibold text-primary block leading-none">
                Mindful Photography
              </span>
              <span className="font-label text-xs sm:text-sm font-semibold text-secondary">
                Manufacturer Portal
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5 shrink-0">
            {hydrated && isManufacturerLoggedIn ? (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 font-label text-xs sm:text-sm font-semibold">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Studio Team Authorized</span>
              </span>
            ) : (
              <button
                type="button"
                onClick={loginManufacturerDemo}
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-xs sm:text-sm font-semibold hover:bg-secondary cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Authorize Studio Team</span>
              </button>
            )}

            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-tertiary text-primary font-label text-xs sm:text-sm font-semibold hover:bg-primary-container whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Storefront</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle Manufacturer Sidebar"
              className="lg:hidden w-10 h-10 rounded-md border border-tertiary text-primary inline-flex items-center justify-center"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-tertiary bg-surface-container-lowest px-4 py-4 max-h-[80vh] overflow-y-auto">
            {renderSidebarNav(() => setMobileOpen(false))}
          </div>
        )}
      </header>

      {/* Main Layout: Full-Width Sidebar + Workspace Content without edge gaps */}
      <div className="flex-1 w-full flex">
        <aside
          aria-label="Manufacturer portal sidebar"
          className="hidden lg:block w-72 shrink-0 border-r border-outline-variant bg-surface-container-lowest p-4"
        >
          <div className="sticky top-20">{renderSidebarNav()}</div>
        </aside>

        <main className="flex-1 min-w-0 w-full">
          {hydrated && !isManufacturerLoggedIn && (
            <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-amber-900">
              <span className="inline-flex items-center gap-2 font-medium">
                <AlertTriangle
                  className="w-4 h-4 text-amber-700 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  Read-only preview mode. Authorize Studio Team to modify customer/ambassador status, review applications, or update security settings.
                </span>
              </span>
              <button
                type="button"
                onClick={loginManufacturerDemo}
                className="px-4 py-1.5 rounded-full bg-primary text-on-primary font-label text-xs sm:text-sm font-semibold hover:bg-secondary cursor-pointer"
              >
                Authorize Demo Session
              </button>
            </div>
          )}
          {children}
        </main>
      </div>

      {/* Studio Credentials Modal */}
      {authModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Manufacturer Team Sign In"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-surface-container-lowest rounded-2xl border-2 border-tertiary max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-2xl font-semibold text-primary">
                Manufacturer Team Authorization
              </h2>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="text-on-surface-variant hover:text-primary cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-on-surface-variant">
              Sign in with{" "}
              <span className="font-mono font-semibold text-primary">
                studio@mindfulphoto.in
              </span>{" "}
              (or use Quick Demo below). Password is verified via Web Crypto SHA-256 digest.
            </p>
            {authError && (
              <p
                role="alert"
                className="text-sm text-error bg-error-container px-3.5 py-2.5 rounded-xl font-medium"
              >
                {authError}
              </p>
            )}
            <form onSubmit={handleSignInSubmit} className="space-y-4">
              <div>
                <label className="block font-label text-sm font-semibold text-primary mb-1.5">
                  Studio Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-outline-variant bg-surface text-sm sm:text-base"
                />
              </div>
              <div>
                <label className="block font-label text-sm font-semibold text-primary mb-1.5">
                  Access Password
                </label>
                <div className="relative">
                  <input
                    type={showModalPw ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter studio password"
                    required
                    className="w-full pl-4 pr-11 py-2.5 rounded-xl border border-outline-variant bg-surface text-sm sm:text-base"
                  />
                  <button
                    type="button"
                    onClick={() => setShowModalPw((v) => !v)}
                    aria-label={showModalPw ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary cursor-pointer"
                  >
                    {showModalPw ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={authBusy}
                  className="flex-1 py-2.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary cursor-pointer disabled:opacity-60"
                >
                  {authBusy ? "Verifying..." : "Authorize Team"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    loginManufacturerDemo();
                    setAuthModalOpen(false);
                  }}
                  className="px-5 py-2.5 rounded-full border border-tertiary text-primary font-label text-sm font-semibold hover:bg-primary-container cursor-pointer"
                >
                  Quick Demo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
