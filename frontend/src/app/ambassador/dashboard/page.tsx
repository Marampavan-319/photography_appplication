"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  CircleDollarSign,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Users,
  UserRound,
  Wallet,
  Link2,
  Copy,
  Menu,
  X,
} from "lucide-react";

type AmbassadorSession = {
  email: string;
  name: string;
  signedInAt: string;
};

type Section =
  | "dashboard"
  | "customers"
  | "orders"
  | "commissions"
  | "profile"
  | "notifications";

const navigation: { id: Section; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "customers", label: "Customer Details", icon: Users },
  { id: "orders", label: "Customer Orders", icon: ClipboardList },
  { id: "commissions", label: "Commission & Payments", icon: Wallet },
  { id: "profile", label: "My Profile", icon: UserRound },
  { id: "notifications", label: "Notifications", icon: Bell },
];

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-lowest px-6 py-14 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-container text-primary">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-headline text-xl font-semibold text-primary">{title}</h3>
      <p className="mx-auto mt-2 max-w-xl text-base leading-relaxed text-on-surface-variant">{description}</p>
    </div>
  );
}

export default function AmbassadorDashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<AmbassadorSession | null>(null);
  const [ready, setReady] = useState(false);
  const [activeSection, setActiveSection] = useState<Section>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem("mp_ambassador_session_v1");
    if (!raw) {
      router.replace("/ambassador/auth");
      return;
    }

    try {
      const parsed = JSON.parse(raw) as AmbassadorSession;
      if (parsed.email !== "pavandivyesh143@gmail.com") {
        window.localStorage.removeItem("mp_ambassador_session_v1");
        router.replace("/ambassador/auth");
        return;
      }
      setSession(parsed);
      setReady(true);
    } catch {
      window.localStorage.removeItem("mp_ambassador_session_v1");
      router.replace("/ambassador/auth");
    }
  }, [router]);

  function handleLogout() {
    window.localStorage.removeItem("mp_ambassador_session_v1");
    router.replace("/ambassador/auth");
  }

  async function copyReferralLink() {
    const referralLink = `${window.location.origin}/?ref=AMB-DEMO`;
    try {
      await navigator.clipboard.writeText(referralLink);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  if (!ready || !session) {
    return (
      <main className="min-h-[60vh] flex items-center justify-center px-4">
        <p className="text-base text-on-surface-variant">Opening your Ambassador workspace...</p>
      </main>
    );
  }

  const activeLabel = navigation.find((item) => item.id === activeSection)?.label ?? "Dashboard";

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <header className="sticky top-0 z-30 h-[76px] border-b-4 border-tertiary border-gold-frame bg-surface-container-lowest">
        <div className="flex h-full w-full items-center justify-between gap-4 px-4 md:px-8 lg:px-8">
          <div>
            <p className="font-headline text-xl font-semibold text-primary">Mindful Photography</p>
            <p className="text-base font-semibold text-secondary">Ambassador Workspace</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-base text-on-surface-variant sm:inline">{session.name}</span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full border border-outline-variant px-4 py-2 text-base font-semibold text-primary transition-colors hover:bg-primary-container"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pt-5 md:px-8 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-expanded={mobileNavOpen}
          aria-controls="ambassador-main-menu"
          className="inline-flex items-center gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest px-4 py-3 text-base font-semibold text-primary shadow-sm"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
          Open Main Menu
        </button>
      </div>

      {mobileNavOpen && (
        <button
          type="button"
          aria-label="Close main menu overlay"
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 px-4 py-6 md:px-8 lg:ml-[280px] lg:mr-auto lg:max-w-[1100px] lg:grid-cols-1 lg:px-10 xl:px-14">
        <aside
          id="ambassador-main-menu"
          className={`fixed inset-y-0 left-0 z-50 w-[min(20rem,85vw)] overflow-y-auto rounded-r-2xl border-r border-outline-variant bg-surface-container-lowest p-3 shadow-xl transition-transform duration-300 ease-in-out lg:fixed lg:top-[76px] lg:bottom-0 lg:left-0 lg:z-40 lg:h-[calc(100vh-76px)] lg:w-[280px] lg:translate-x-0 lg:rounded-none lg:border-y-0 lg:border-l-0 lg:shadow-none ${mobileNavOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}
        >
          <div className="flex items-center justify-between px-3 py-3">
            <p className="text-base font-semibold uppercase tracking-wider text-on-surface-variant">Main menu</p>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close main menu"
              className="rounded-lg p-2 text-primary hover:bg-primary-container lg:hidden"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <nav className="grid gap-1" aria-label="Ambassador menu">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-base font-semibold transition-colors ${active ? "bg-primary text-on-primary shadow-sm" : "text-on-surface-variant hover:bg-primary-container hover:text-primary"}`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </button>
              );
            })}
          </nav>
          <div className="mt-4 border-t border-outline-variant px-3 pt-4">
            <p className="text-base leading-relaxed text-on-surface-variant">
              Demo workspace. Customer, order and payment records will appear when the application is connected to its backend.
            </p>
          </div>
        </aside>

        <main className="min-w-0">
          <div className="mb-6">
            <p className="text-base font-semibold uppercase tracking-wider text-secondary">Ambassador Portal</p>
            <h1 className="mt-1 font-headline text-4xl font-semibold text-primary">{activeLabel}</h1>
            <p className="mt-2 text-base text-on-surface-variant">
              Welcome back, {session.name}. Manage your Ambassador activity from here.
            </p>
          </div>

          {activeSection === "dashboard" && (
            <div className="space-y-6">
              <section className="rounded-2xl bg-gradient-to-br from-primary via-secondary to-primary p-6 text-on-primary shadow-sm sm:p-8">
                <p className="text-base font-semibold text-on-primary/80">Your Ambassador account</p>
                <h2 className="mt-2 font-headline text-2xl font-semibold sm:text-3xl">Welcome to your workspace</h2>
                <p className="mt-2 max-w-2xl text-base leading-relaxed text-on-primary/85">
                  Track customers introduced by you, follow their orders and review commission payments once those records are connected.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button type="button" onClick={() => setActiveSection("customers")} className="rounded-full bg-gold-shimmer px-5 py-2.5 text-base font-semibold text-on-tertiary hover:opacity-95">View Customers</button>
                  <button type="button" onClick={() => setActiveSection("commissions")} className="rounded-full border border-tertiary px-5 py-2.5 text-base font-semibold text-on-primary hover:bg-white/10">Commission & Payments</button>
                </div>
              </section>

              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Ambassador overview">
                {[
                  { label: "Referred Customers", value: "—", note: "No connected records", icon: Users },
                  { label: "Customer Orders", value: "—", note: "No connected records", icon: ClipboardList },
                  { label: "Pending Commission", value: "—", note: "Awaiting order data", icon: CircleDollarSign },
                  { label: "Paid Commission", value: "—", note: "No payment records", icon: Wallet },
                ].map((metric) => {
                  const Icon = metric.icon;
                  return (
                    <article key={metric.label} className="rounded-xl border border-outline-variant bg-surface-container-lowest p-5 shadow-sm">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-container text-primary"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                      <p className="mt-4 text-base font-semibold text-on-surface-variant">{metric.label}</p>
                      <p className="mt-1 font-headline text-3xl font-semibold text-primary">{metric.value}</p>
                      <p className="mt-1 text-base text-on-surface-variant">{metric.note}</p>
                    </article>
                  );
                })}
              </section>

              <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-5 shadow-sm">
                <div className="flex items-center gap-2">
                  <Link2 className="h-5 w-5 text-primary" aria-hidden="true" />
                  <h2 className="font-headline text-xl font-semibold text-primary">Referral Link & Code</h2>
                </div>
                <p className="mt-2 text-base text-on-surface-variant">
                  A unique referral link and code will be assigned after the referral system is connected. This demo does not generate a working referral code.
                </p>
                <button type="button" disabled onClick={copyReferralLink} className="mt-4 inline-flex cursor-not-allowed items-center gap-2 rounded-full border border-outline-variant px-4 py-2 text-base font-semibold text-on-surface-variant opacity-60">
                  <Copy className="h-4 w-4" aria-hidden="true" /> Referral link not assigned
                </button>
                {copied && <span className="ml-3 text-base text-secondary">Copied</span>}
              </section>
            </div>
          )}

          {activeSection === "customers" && (
            <EmptyState icon={Users} title="No referred customers yet" description="Customer details will appear here after someone registers or places an order through your assigned referral link. No sample customer records are shown." />
          )}

          {activeSection === "orders" && (
            <EmptyState icon={ClipboardList} title="No customer orders yet" description="Orders associated with your referral account will appear here, including order ID, products, quantity, purchase amount and order status." />
          )}

          {activeSection === "commissions" && (
            <div className="space-y-5">
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                  { label: "Total Commission", icon: CircleDollarSign },
                  { label: "Pending Commission", icon: Wallet },
                  { label: "Paid Commission", icon: Wallet },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <article key={item.label} className="rounded-xl border border-outline-variant bg-surface-container-lowest p-5">
                      <Icon className="h-5 w-5 text-primary" aria-hidden="true" />
                      <p className="mt-3 text-base font-semibold text-on-surface-variant">{item.label}</p>
                      <p className="mt-1 font-headline text-3xl font-semibold text-primary">—</p>
                      <p className="mt-1 text-base text-on-surface-variant">No commission data available</p>
                    </article>
                  );
                })}
              </section>
              <EmptyState icon={Wallet} title="No commission or payment records" description="Eligible commission will be calculated from qualifying referred purchases after the order, delivery and commission rules are connected. Payment history and payout status will appear here when available." />
            </div>
          )}

          {activeSection === "profile" && (
            <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-container text-primary"><UserRound className="h-6 w-6" aria-hidden="true" /></span>
                <div>
                  <h2 className="font-headline text-xl font-semibold text-primary">Personal Details</h2>
                  <p className="text-base text-on-surface-variant">Your current demo account information.</p>
                </div>
              </div>
              <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg bg-surface p-4"><dt className="text-base font-semibold text-on-surface-variant">Name</dt><dd className="mt-1 text-base font-semibold text-primary">{session.name}</dd></div>
                <div className="rounded-lg bg-surface p-4"><dt className="text-base font-semibold text-on-surface-variant">Email</dt><dd className="mt-1 break-all text-base font-semibold text-primary">{session.email}</dd></div>
              </dl>
              <p className="mt-4 text-base text-on-surface-variant">Profile editing will be enabled when profile storage is implemented.</p>
            </section>
          )}

          {activeSection === "notifications" && (
            <EmptyState icon={Bell} title="No notifications" description="You will see new referred orders, order status changes, commission eligibility updates and payout notifications here." />
          )}

          <p className="mt-6 text-center text-base text-on-surface-variant">
            Frontend demonstration only. The dashboard contains no fabricated customer, order, commission or payment records. Browser-side access is not secure and will be replaced by backend authentication.
          </p>
        </main>
      </div>
    </div>
  );
}
