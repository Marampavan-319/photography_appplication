"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  FileEdit,
  Link2,
  Lock,
  LogOut,
  Menu,
  Percent,
  ShieldAlert,
  ShoppingBag,
  Truck,
  User,
  X,
} from "lucide-react";
import { formatINR } from "@/data/catalogue";
import { useStore } from "@/context/StoreContext";
import { UserAvatar } from "@/components/UserAvatar";
import { processCustomerPhotoUpload } from "@/lib/photoUpload";

type AmbTab =
  | "home"
  | "dashboard"
  | "referrals"
  | "orders"
  | "apply"
  | "login"
  | "profile";

const VALID_TABS: AmbTab[] = [
  "home",
  "dashboard",
  "referrals",
  "orders",
  "apply",
  "login",
  "profile",
];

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

function AmbassadorPortalContent() {
  const searchParams = useSearchParams();
  const rawTab = (searchParams.get("tab") as AmbTab) || "home";
  const initialTab: AmbTab = VALID_TABS.includes(rawTab) ? rawTab : "home";
  const { hydrated, ambassadorProfile } = useStore();

  return (
    <AmbassadorPortalInner
      key={`${initialTab}-${hydrated ? ambassadorProfile.email : "ssr"}`}
      initialTab={initialTab}
    />
  );
}

function AmbassadorPortalInner({ initialTab }: { initialTab: AmbTab }) {
  const {
    hydrated,
    isLoggedIn,
    profile,
    isAmbassadorLoggedIn,
    ambassadorProfile,
    loginAmbassador,
    loginAmbassadorDemo,
    logoutAmbassador,
    updateAmbassadorProfile,
    submitAmbassadorApplication,
    getCustomerApplicationStatus,
    showToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AmbTab>(initialTab);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const avatarRef = useRef<HTMLDivElement>(null);

  // Ambassador Login state
  const [loginEmail, setLoginEmail] = useState("ananya.rao@mindfulphoto.in");
  const [loginPass, setLoginPass] = useState("ambassador2026");
  const [loginError, setLoginError] = useState("");

  // Ambassador Profile edit state
  const [profName, setProfName] = useState(ambassadorProfile.name);
  const [profEmail, setProfEmail] = useState(ambassadorProfile.email);
  const [profPhone, setProfPhone] = useState(ambassadorProfile.phone);
  const [profCity, setProfCity] = useState(ambassadorProfile.city);
  const [profSocial, setProfSocial] = useState(ambassadorProfile.social);
  const [profBio, setProfBio] = useState(ambassadorProfile.bio);
  const [profError, setProfError] = useState("");
  const [profSaved, setProfSaved] = useState(false);

  // Application form state
  const [appName, setAppName] = useState(profile.name || "");
  const [appEmail, setAppEmail] = useState(profile.email || "");
  const [appPhone, setAppPhone] = useState(profile.phone || "");
  const [appSocial, setAppSocial] = useState("");
  const [appBio, setAppBio] = useState("");
  const [appExperience, setAppExperience] = useState("");
  const [appError, setAppError] = useState("");
  const [appSubmitted, setAppSubmitted] = useState(false);

  const customerAppStatus =
    hydrated && isLoggedIn
      ? getCustomerApplicationStatus(profile.email)
      : { status: "Not Applied" as const, latest: undefined, history: [] };

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) {
        setAvatarMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const referralCode = ambassadorProfile.referralCode || "ANANYA-MP10";
  const referralLink = `https://mindfulphoto.in/?ref=${referralCode}`;

  function copyText(text: string, label: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    showToast(`${label} copied to clipboard.`);
  }

  function handleAmbLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = loginAmbassador(loginEmail, loginPass);
    if (!res.ok) {
      setLoginError(res.error || "Unable to sign in.");
      return;
    }
    setActiveTab("dashboard");
  }

  function handleSaveAmbProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfError("");
    setProfSaved(false);
    if (profName.trim().length < 2) {
      setProfError("Full name must be at least 2 characters.");
      return;
    }
    if (!profEmail.includes("@")) {
      setProfError("Please enter a valid email address.");
      return;
    }
    updateAmbassadorProfile({
      name: profName.trim(),
      email: profEmail.trim(),
      phone: profPhone.trim(),
      city: profCity.trim(),
      social: profSocial.trim(),
      bio: profBio.trim(),
    });
    setProfSaved(true);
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
              <span className="font-headline text-base sm:text-lg font-semibold text-primary block leading-none">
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

          {/* Right Actions: Products + Ambassador Login OR Ambassador Avatar */}
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/products"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-tertiary text-primary font-label text-xs font-semibold hover:bg-primary-container whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Products</span>
            </Link>

            {hydrated && isAmbassadorLoggedIn ? (
              <div className="relative" ref={avatarRef}>
                <button
                  type="button"
                  onClick={() => setAvatarMenuOpen((v) => !v)}
                  aria-label="Ambassador account menu"
                  aria-expanded={avatarMenuOpen}
                  className="inline-flex items-center gap-2 p-1 pr-2.5 rounded-full border border-tertiary bg-primary-container/45 hover:bg-primary-container transition-colors cursor-pointer"
                >
                  <UserAvatar
                    avatarUrl={ambassadorProfile.avatarUrl}
                    name={ambassadorProfile.name}
                    size="sm"
                  />
                  <span className="hidden md:inline font-label text-xs font-semibold text-primary max-w-28 truncate">
                    {ambassadorProfile.name.split(" ")[0]}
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
                        avatarUrl={ambassadorProfile.avatarUrl}
                        name={ambassadorProfile.name}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="font-label text-sm font-semibold text-primary truncate">
                          {ambassadorProfile.name}
                        </p>
                        <p className="text-xs text-on-surface-variant truncate">
                          {ambassadorProfile.email}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarMenuOpen(false);
                        setActiveTab("profile");
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-primary-container hover:text-primary cursor-pointer"
                    >
                      Ambassador Profile &amp; Photo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarMenuOpen(false);
                        setActiveTab("dashboard");
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-primary-container hover:text-primary cursor-pointer"
                    >
                      Ambassador Dashboard
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarMenuOpen(false);
                        setActiveTab("referrals");
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-primary-container hover:text-primary cursor-pointer"
                    >
                      Referral Link &amp; Code
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarMenuOpen(false);
                        setActiveTab("orders");
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-primary-container hover:text-primary cursor-pointer"
                    >
                      Orders &amp; Commissions
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarMenuOpen(false);
                        logoutAmbassador();
                        setActiveTab("home");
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
              <button
                type="button"
                onClick={() => setActiveTab("login")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-secondary whitespace-nowrap cursor-pointer shadow-sm"
              >
                <User className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Login</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="lg:hidden w-10 h-10 rounded-full border border-tertiary text-primary inline-flex items-center justify-center cursor-pointer"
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
              {hydrated && isAmbassadorLoggedIn ? (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("profile");
                    setMobileOpen(false);
                  }}
                  className="text-left px-3 py-2 rounded-md font-label text-xs font-semibold text-primary hover:bg-primary-container"
                >
                  Ambassador Profile
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("login");
                    setMobileOpen(false);
                  }}
                  className="text-left px-3 py-2 rounded-md font-label text-xs font-semibold text-primary hover:bg-primary-container"
                >
                  Ambassador Login
                </button>
              )}
              <Link
                href="/products"
                className="px-3 py-2 rounded-md font-label text-xs font-semibold text-primary hover:bg-primary-container"
              >
                Products
              </Link>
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
                {!(hydrated && isAmbassadorLoggedIn) && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("login")}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-surface-container-lowest/10 text-on-primary border border-tertiary font-label text-sm font-semibold hover:bg-surface-container-lowest/20 cursor-pointer"
                  >
                    <span>Existing Ambassador Login</span>
                  </button>
                )}
                {hydrated && isAmbassadorLoggedIn && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("dashboard")}
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full text-on-primary font-label text-sm font-semibold underline hover:opacity-90 cursor-pointer"
                  >
                    <span>Open Ambassador Dashboard</span>
                  </button>
                )}
                <Link
                  href="/apply-ambassador"
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full text-tertiary font-label text-sm font-semibold underline hover:opacity-90"
                >
                  <span>Customer Application Form</span>
                </Link>
              </div>
            </div>

            {/* Exchanged Image -> Ambassador Portal */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-md rounded-t-full rounded-b-xl overflow-hidden border-4 border-tertiary border-gold-frame shadow-lg bg-primary p-2">
                <img
                  src="/images/portal_manufacturer.jpg"
                  alt="Mindful Photography Ambassador Portal event & community showcase"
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

        {activeTab === "login" && (
          <section className="max-w-md mx-auto px-4 py-12">
            <div className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-8 shadow-sm flex flex-col gap-4">
              <div>
                <p className="font-label text-xs font-semibold text-secondary uppercase tracking-wider">
                  Partner Access
                </p>
                <h2 className="font-headline text-2xl font-semibold text-primary mt-1">
                  Ambassador Sign In
                </h2>
                <p className="text-xs text-on-surface-variant mt-1">
                  Sign in to manage your Ambassador profile, referral link, and
                  commissions.
                </p>
              </div>

              {loginError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-error-container text-on-error-container text-xs font-semibold"
                >
                  {loginError}
                </div>
              )}

              <form onSubmit={handleAmbLogin} className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-primary">
                    Partner Email
                  </span>
                  <input
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-primary">
                    Password
                  </span>
                  <input
                    type="password"
                    required
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                  />
                </label>

                <button
                  type="submit"
                  className="mt-1 py-2.5 px-6 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary cursor-pointer"
                >
                  Sign In as Ambassador
                </button>
              </form>

              <button
                type="button"
                onClick={() => {
                  loginAmbassadorDemo();
                  setActiveTab("dashboard");
                }}
                className="py-2.5 px-6 rounded-full bg-gold-shimmer text-on-tertiary font-label text-sm font-semibold hover:opacity-95 cursor-pointer"
              >
                Demo Ambassador Login (Ananya Rao)
              </button>
            </div>
          </section>
        )}

        {/* Access Gate for Ambassador-only sections */}
        {(activeTab === "dashboard" ||
          activeTab === "referrals" ||
          activeTab === "orders" ||
          activeTab === "profile") &&
          (!hydrated || !isAmbassadorLoggedIn) && (
            <section className="max-w-3xl mx-auto px-4 md:px-8 py-12">
              <div className="bg-surface-container-lowest rounded-2xl border-4 border-tertiary border-gold-frame p-8 shadow-sm space-y-5 text-center">
                <span className="w-14 h-14 rounded-full bg-primary-container text-primary inline-flex items-center justify-center mx-auto">
                  {customerAppStatus.status === "Pending" ? (
                    <Clock className="w-7 h-7" aria-hidden="true" />
                  ) : customerAppStatus.status === "Rejected" ? (
                    <ShieldAlert className="w-7 h-7 text-error" aria-hidden="true" />
                  ) : (
                    <Lock className="w-7 h-7" aria-hidden="true" />
                  )}
                </span>

                {customerAppStatus.status === "Pending" ? (
                  <>
                    <h2 className="font-headline text-2xl font-semibold text-primary">
                      Application Pending Manufacturer Review
                    </h2>
                    <p className="text-sm text-on-surface-variant max-w-lg mx-auto">
                      Your Ambassador application ({profile.email}) is currently{" "}
                      <strong>Pending</strong> approval from the Manufacturer Team.
                      Ambassador-only tools remain locked until your application is approved.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                      <Link
                        href="/profile?tab=ambassador"
                        className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary"
                      >
                        Track Application in Profile
                      </Link>
                      <button
                        type="button"
                        onClick={() => setActiveTab("home")}
                        className="px-6 py-2.5 rounded-full border border-outline-variant text-primary font-label text-sm font-semibold hover:bg-primary-container cursor-pointer"
                      >
                        Back to Overview
                      </button>
                    </div>
                  </>
                ) : customerAppStatus.status === "Rejected" ? (
                  <>
                    <h2 className="font-headline text-2xl font-semibold text-primary">
                      Ambassador Application Not Approved
                    </h2>
                    <p className="text-sm text-on-surface-variant max-w-lg mx-auto">
                      Your most recent application was marked as Rejected by the Manufacturer Team. Your Customer account and order history remain fully active.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                      <Link
                        href="/profile?tab=ambassador"
                        className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary"
                      >
                        View Review Details
                      </Link>
                      <Link
                        href="/apply-ambassador"
                        className="px-6 py-2.5 rounded-full border border-tertiary text-primary font-label text-sm font-semibold hover:bg-primary-container"
                      >
                        Submit New Application
                      </Link>
                    </div>
                  </>
                ) : customerAppStatus.status === "Approved" ? (
                  <>
                    <h2 className="font-headline text-2xl font-semibold text-primary">
                      Your Ambassador Role Is Approved!
                    </h2>
                    <p className="text-sm text-on-surface-variant max-w-lg mx-auto">
                      The Manufacturer Team approved <strong>{profile.email}</strong>. Sign in to unlock your Ambassador Dashboard, referral code, and commission ledger.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          const res = loginAmbassador(profile.email, "approved");
                          if (!res.ok) {
                            setLoginEmail(profile.email);
                            setActiveTab("login");
                          }
                        }}
                        className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary cursor-pointer"
                      >
                        Enter Ambassador Dashboard
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <h2 className="font-headline text-2xl font-semibold text-primary">
                      Approved Ambassador Access Required
                    </h2>
                    <p className="text-sm text-on-surface-variant max-w-lg mx-auto">
                      Ambassador Dashboard, Referral Link, and Commission Ledger are reserved for Manufacturer-approved Ambassadors. Sign in with an approved partner account or apply below.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab("login")}
                        className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary cursor-pointer"
                      >
                        Ambassador Sign In
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          loginAmbassadorDemo();
                          setActiveTab("dashboard");
                        }}
                        className="px-6 py-2.5 rounded-full bg-gold-shimmer text-on-tertiary font-label text-sm font-semibold hover:opacity-95 cursor-pointer"
                      >
                        Demo Approved Ambassador (Ananya Rao)
                      </button>
                      <Link
                        href="/apply-ambassador"
                        className="px-6 py-2.5 rounded-full border border-tertiary text-primary font-label text-sm font-semibold hover:bg-primary-container"
                      >
                        Apply as Customer
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </section>
          )}

        {activeTab === "profile" && hydrated && isAmbassadorLoggedIn && (
          <section className="max-w-3xl mx-auto px-4 md:px-8 py-10">
            <div className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div>
                  <h2 className="font-headline text-2xl font-semibold text-primary">
                    Ambassador Profile &amp; Photo
                  </h2>
                  <p className="text-xs text-on-surface-variant mt-1">
                    {ambassadorProfile.tier}
                  </p>
                </div>
                {hydrated && isAmbassadorLoggedIn && (
                  <button
                    type="button"
                    onClick={() => {
                      logoutAmbassador();
                      setActiveTab("home");
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-outline-variant text-error font-label text-xs font-semibold hover:bg-error-container/40 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                )}
              </div>

              {/* Ambassador Profile Picture Upload */}
              <div className="mb-6 p-4 rounded-xl bg-primary-container/35 border border-outline-variant flex flex-wrap items-center gap-4">
                <UserAvatar
                  avatarUrl={ambassadorProfile.avatarUrl}
                  name={ambassadorProfile.name}
                  size="lg"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-label text-sm font-semibold text-primary">
                    Ambassador Profile Picture
                  </p>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    JPG, JPEG, PNG, or WebP up to 5 MB. Displayed in the
                    Ambassador Portal navigation bar.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-3">
                    <label
                      htmlFor="ambAvatarUpload"
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-secondary cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        {ambassadorProfile.avatarUrl
                          ? "Change Photo"
                          : "Upload Photo"}
                      </span>
                    </label>
                    <input
                      id="ambAvatarUpload"
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setProfError("");
                        const res = await processCustomerPhotoUpload(file);
                        if (!res.ok) {
                          setProfError(res.error);
                          return;
                        }
                        updateAmbassadorProfile({
                          avatarUrl: res.photo.dataUrl,
                        });
                        setProfSaved(true);
                      }}
                    />
                    {ambassadorProfile.avatarUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          updateAmbassadorProfile({ avatarUrl: undefined })
                        }
                        className="px-4 py-1.5 rounded-full border border-outline-variant text-error font-label text-xs font-semibold hover:bg-error-container/30 cursor-pointer"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {profError && (
                <div
                  role="alert"
                  className="mb-4 p-3 rounded-lg bg-error-container text-on-error-container text-xs font-semibold"
                >
                  {profError}
                </div>
              )}

              <form
                onSubmit={handleSaveAmbProfile}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-primary">
                    Full Name
                  </span>
                  <input
                    type="text"
                    value={profName}
                    onChange={(e) => {
                      setProfName(e.target.value);
                      setProfSaved(false);
                    }}
                    className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-primary">
                    Email
                  </span>
                  <input
                    type="email"
                    value={profEmail}
                    onChange={(e) => {
                      setProfEmail(e.target.value);
                      setProfSaved(false);
                    }}
                    className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-primary">
                    Phone
                  </span>
                  <input
                    type="tel"
                    value={profPhone}
                    onChange={(e) => {
                      setProfPhone(e.target.value);
                      setProfSaved(false);
                    }}
                    className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-primary">
                    City
                  </span>
                  <input
                    type="text"
                    value={profCity}
                    onChange={(e) => {
                      setProfCity(e.target.value);
                      setProfSaved(false);
                    }}
                    className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                  />
                </label>
                <label className="sm:col-span-2 flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-primary">
                    Social Handle
                  </span>
                  <input
                    type="text"
                    value={profSocial}
                    onChange={(e) => {
                      setProfSocial(e.target.value);
                      setProfSaved(false);
                    }}
                    className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                  />
                </label>
                <label className="sm:col-span-2 flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-primary">
                    Partner Bio
                  </span>
                  <textarea
                    rows={3}
                    value={profBio}
                    onChange={(e) => {
                      setProfBio(e.target.value);
                      setProfSaved(false);
                    }}
                    className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                  />
                </label>
                <div className="sm:col-span-2 flex items-center gap-4 pt-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary cursor-pointer"
                  >
                    Save Ambassador Profile
                  </button>
                  {profSaved && (
                    <span className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-primary">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Updated</span>
                    </span>
                  )}
                </div>
              </form>
            </div>
          </section>
        )}

        {activeTab === "dashboard" && hydrated && isAmbassadorLoggedIn && (
          <section className="max-w-7xl mx-auto px-4 md:px-8 py-10 flex flex-col gap-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <article className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-5 shadow-sm">
                <p className="text-xs font-label font-semibold text-on-surface-variant">
                  Referred Customers
                </p>
                <p className="font-headline text-3xl font-semibold text-primary tabular-nums mt-1">
                  {ambassadorProfile.referredCustomersCount ?? 14}
                </p>
              </article>
              <article className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-5 shadow-sm">
                <p className="text-xs font-label font-semibold text-on-surface-variant">
                  Total Referred Orders
                </p>
                <p className="font-headline text-3xl font-semibold text-primary tabular-nums mt-1">
                  {ambassadorProfile.referredOrdersCount ?? 18}
                </p>
              </article>
              <article className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-5 shadow-sm">
                <p className="text-xs font-label font-semibold text-on-surface-variant">
                  Commission Earned (10%)
                </p>
                <p className="font-headline text-3xl font-semibold text-primary tabular-nums mt-1">
                  {formatINR(ambassadorProfile.totalCommissionEarned ?? 4850)}
                </p>
              </article>
              <article className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-5 shadow-sm">
                <p className="text-xs font-label font-semibold text-on-surface-variant">
                  Partner Tier
                </p>
                <p className="font-headline text-2xl font-semibold text-secondary mt-1">
                  {ambassadorProfile.tier || "Gold Studio"}
                </p>
              </article>
            </div>
          </section>
        )}

        {activeTab === "referrals" && hydrated && isAmbassadorLoggedIn && (
          <section className="max-w-4xl mx-auto px-4 md:px-8 py-10">
            <div className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-8 shadow-sm">
              <h2 className="font-headline text-2xl font-semibold text-primary mb-2">
                Your Active Referral Link &amp; Code
              </h2>
              <p className="text-sm text-on-surface-variant mb-6">
                Share this link with clients or couples to attribute studio
                orders directly to your Ambassador account (
                {ambassadorProfile.name}).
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

        {activeTab === "orders" && hydrated && isAmbassadorLoggedIn && (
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
                setAppError("");
                const res = submitAmbassadorApplication({
                  fullName: appName,
                  email: appEmail,
                  phone: appPhone || profile.phone || "+91 98450 11223",
                  avatarUrl: isLoggedIn ? profile.avatarUrl : undefined,
                  socialLinks: appSocial,
                  reason: appBio,
                  experience: appExperience,
                });
                if (!res.ok) {
                  setAppError(res.error || "Unable to submit application.");
                  return;
                }
                setAppSubmitted(true);
                showToast(
                  "Ambassador application sent directly to Manufacturer Team for review."
                );
              }}
              className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-8 shadow-sm flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-headline text-2xl font-semibold text-primary">
                  Apply to Join Mindful Photography Partners
                </h2>
                <Link
                  href="/apply-ambassador"
                  className="text-xs font-label font-semibold text-secondary underline hover:text-primary"
                >
                  Open Full Customer Application Page
                </Link>
              </div>
              <p className="text-xs text-on-surface-variant">
                Applications are reviewed directly by our Manufacturer Studio Team (Bengaluru).
              </p>

              {appError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-lg bg-error-container text-on-error-container text-xs font-semibold"
                >
                  {appError}
                </div>
              )}

              {appSubmitted && (
                <div className="p-3.5 rounded-lg bg-primary-container border border-tertiary text-xs font-semibold text-primary flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2">
                    <CheckCircle2
                      className="w-4 h-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      Application submitted to the Manufacturer Team! Track its status in your Customer Profile.
                    </span>
                  </span>
                  <Link
                    href="/profile?tab=ambassador"
                    className="underline font-bold shrink-0"
                  >
                    Track Status
                  </Link>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-primary">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                    placeholder="Meera Nair"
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
                    placeholder="meera.nair@mindfulphoto.in"
                    className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-primary">
                    Phone Number
                  </span>
                  <input
                    type="tel"
                    required
                    value={appPhone}
                    onChange={(e) => setAppPhone(e.target.value)}
                    placeholder="+91 98450 11223"
                    className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-primary">
                    Social Media Links
                  </span>
                  <input
                    type="text"
                    required
                    value={appSocial}
                    onChange={(e) => setAppSocial(e.target.value)}
                    placeholder="@meera.frames"
                    className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-primary">
                  Reason for Becoming an Ambassador
                </span>
                <textarea
                  rows={3}
                  required
                  value={appBio}
                  onChange={(e) => setAppBio(e.target.value)}
                  placeholder="Share how you celebrate Mindful Photography in your community..."
                  className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-primary">
                  Previous Experience (Optional)
                </span>
                <input
                  type="text"
                  value={appExperience}
                  onChange={(e) => setAppExperience(e.target.value)}
                  placeholder="Campus photography club lead, workshop organizer..."
                  className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm"
                />
              </label>

              <button
                type="submit"
                className="mt-2 py-3 px-6 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary cursor-pointer"
              >
                Submit to Manufacturer Team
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
            <Link
              href="/products"
              className="text-sm text-tertiary hover:underline"
            >
              Products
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

export default function AmbassadorPortalPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 text-sm text-on-surface-variant">
          Loading Ambassador Portal...
        </div>
      }
    >
      <AmbassadorPortalContent />
    </Suspense>
  );
}
