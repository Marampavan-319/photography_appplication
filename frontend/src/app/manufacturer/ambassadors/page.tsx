"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Award,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Link2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Search,
  ShieldAlert,
  TrendingUp,
  UserCheck,
  UserX,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { formatINR } from "@/data/catalogue";
import { useStore } from "@/context/StoreContext";
import { ManufacturerShell } from "@/components/ManufacturerShell";
import { UserAvatar } from "@/components/UserAvatar";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import type {
  AccountStatus,
  AmbassadorApplication,
  AmbassadorProfile,
  ApplicationStatus,
} from "@/types/store";

type AmbassadorsView = "approved" | "applications";

export default function ManufacturerAmbassadorsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface flex items-center justify-center p-8 text-sm text-on-surface-variant">
          Loading Ambassador Governance...
        </div>
      }
    >
      <AmbassadorsContent />
    </Suspense>
  );
}

function AmbassadorsContent() {
  const searchParams = useSearchParams();
  const rawView = searchParams.get("view");
  const initialView: AmbassadorsView =
    rawView === "applications" ? "applications" : "approved";

  return <AmbassadorsInner key={initialView} initialView={initialView} />;
}

function AmbassadorsInner({ initialView }: { initialView: AmbassadorsView }) {
  const {
    hydrated,
    ambassadors,
    ambassadorApplications,
    isManufacturerLoggedIn,
    toggleAmbassadorStatus,
    reviewAmbassadorApplication,
  } = useStore();

  const [view, setView] = useState<AmbassadorsView>(initialView);

  // Approved Ambassadors Filters & Selection
  const [ambQuery, setAmbQuery] = useState("");
  const [ambStatusFilter, setAmbStatusFilter] = useState<
    "All" | AccountStatus
  >("All");
  const [selectedAmbassadorId, setSelectedAmbassadorId] = useState<
    string | null
  >(null);
  const [pendingToggleAmb, setPendingToggleAmb] =
    useState<AmbassadorProfile | null>(null);

  // Applications Filters & Selection
  const [appQuery, setAppQuery] = useState("");
  const [appStatusFilter, setAppStatusFilter] = useState<
    "All" | Exclude<ApplicationStatus, "Not Applied">
  >("All");
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [reviewNotesDraft, setReviewNotesDraft] = useState("");
  const [pendingDecision, setPendingDecision] = useState<{
    app: AmbassadorApplication;
    decision: "Approved" | "Rejected";
  } | null>(null);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const approvedList = hydrated ? ambassadors : [];
  const appsList = hydrated ? ambassadorApplications : [];

  const filteredAmbassadors = approvedList.filter((a) => {
    const status = a.status || "Active";
    const matchesStatus =
      ambStatusFilter === "All" || status === ambStatusFilter;
    const q = ambQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      a.name.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      a.referralCode.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const filteredApps = appsList.filter((app) => {
    const matchesStatus =
      appStatusFilter === "All" || app.status === appStatusFilter;
    const q = appQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      app.fullName.toLowerCase().includes(q) ||
      app.email.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const pendingAppsCount = appsList.filter((a) => a.status === "Pending").length;

  const selectedAmbassador = selectedAmbassadorId
    ? approvedList.find((a) => a.id === selectedAmbassadorId) || null
    : null;

  const selectedApplication = selectedAppId
    ? appsList.find((a) => a.id === selectedAppId) || null
    : null;

  function openApplicationDetail(app: AmbassadorApplication) {
    setSelectedAppId(app.id);
    setReviewNotesDraft(app.reviewNotes || "");
  }

  function handleConfirmAmbassadorToggle() {
    if (!pendingToggleAmb) return;
    const res = toggleAmbassadorStatus(pendingToggleAmb.id);
    if (!res.ok) {
      setFeedback({
        type: "error",
        text: res.error || "Authorization required.",
      });
    } else {
      const next =
        (pendingToggleAmb.status || "Active") === "Active"
          ? "Inactive"
          : "Active";
      setFeedback({
        type: "success",
        text: `Ambassador ${pendingToggleAmb.name} status updated to ${next}.`,
      });
    }
    setPendingToggleAmb(null);
  }

  function handleConfirmApplicationDecision() {
    if (!pendingDecision) return;
    const { app, decision } = pendingDecision;
    const res = reviewAmbassadorApplication(
      app.id,
      decision,
      reviewNotesDraft
    );
    if (!res.ok) {
      setFeedback({
        type: "error",
        text: res.error || "Authorization required to review applications.",
      });
    } else {
      setFeedback({
        type: "success",
        text:
          decision === "Approved"
            ? `${app.fullName} approved as Ambassador! Portal access & referral code unlocked, and customer notified.`
            : `${app.fullName}'s application rejected. Account remains a Customer account and applicant notified.`,
      });
    }
    setPendingDecision(null);
  }

  return (
    <ManufacturerShell
      activeSection={view === "applications" ? "applications" : "ambassadors"}
    >
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
        {/* Header & Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-label text-xs sm:text-sm font-semibold text-secondary uppercase tracking-wider">
              Manufacturer Governance
            </p>
            <h1 className="font-headline text-3xl sm:text-4xl font-semibold text-primary mt-1">
              {view === "approved"
                ? "Ambassador Management"
                : "Ambassador Applications"}
            </h1>
            <p className="text-sm sm:text-base text-on-surface-variant mt-1.5">
              {view === "approved"
                ? "Manage approved Mindful Photography Ambassadors, referral codes, campaign reach, and account status."
                : "Review, approve, or reject Ambassador applications submitted directly by registered customers."}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Ambassador sections"
            className="flex flex-wrap gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={view === "approved"}
              onClick={() => setView("approved")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-label text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                view === "approved"
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-lowest border border-outline-variant text-primary hover:bg-primary-container"
              }`}
            >
              <Award className="w-4 h-4" aria-hidden="true" />
              <span>Approved Ambassadors ({approvedList.length})</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={view === "applications"}
              onClick={() => setView("applications")}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-label text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                view === "applications"
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container-lowest border border-outline-variant text-primary hover:bg-primary-container"
              }`}
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Ambassador Applications</span>
              {pendingAppsCount > 0 && (
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    view === "applications"
                      ? "bg-gold-shimmer text-on-tertiary"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {pendingAppsCount} Pending
                </span>
              )}
            </button>
          </div>
        </div>

        {feedback && (
          <div
            role="alert"
            className={`p-4 rounded-xl border text-sm font-semibold flex items-center justify-between ${
              feedback.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                : "bg-error-container border-error/30 text-error"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {feedback.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              {feedback.text}
            </span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* VIEW 1: APPROVED AMBASSADORS (kept separate from pending applicants) */}
        {view === "approved" && (
          <div className="space-y-6">
            {/* Search & Status Filters */}
            <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={ambQuery}
                  onChange={(e) => setAmbQuery(e.target.value)}
                  placeholder="Search ambassadors by name, email, or referral code..."
                  aria-label="Search ambassadors by name or email"
                  className="w-full pl-10 pr-4 py-2.5 rounded-full border border-outline-variant bg-surface text-sm sm:text-base focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(["All", "Active", "Inactive"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setAmbStatusFilter(status)}
                    className={`px-4 py-2 rounded-full font-label text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                      ambStatusFilter === status
                        ? "bg-primary text-on-primary"
                        : "bg-surface border border-outline-variant text-primary hover:bg-primary-container"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {/* Approved Ambassadors Table */}
            <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant shadow-sm overflow-hidden">
              {filteredAmbassadors.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <Award
                    className="w-8 h-8 text-secondary mx-auto"
                    aria-hidden="true"
                  />
                  <p className="font-headline text-lg font-semibold text-primary">
                    No approved ambassadors match your filter
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-outline-variant bg-surface-container text-xs sm:text-sm font-label uppercase tracking-wider text-secondary">
                        <th className="py-4 px-4">Ambassador</th>
                        <th className="py-4 px-4">Contact</th>
                        <th className="py-4 px-4">Referral Code</th>
                        <th className="py-4 px-4">Performance</th>
                        <th className="py-4 px-4">Registered</th>
                        <th className="py-4 px-4">Status</th>
                        <th className="py-4 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant text-sm sm:text-base">
                      {filteredAmbassadors.map((amb) => {
                        const status = amb.status || "Active";
                        return (
                          <tr
                            key={amb.id}
                            className="hover:bg-primary-container/20 transition-colors"
                          >
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-3">
                                <UserAvatar
                                  name={amb.name}
                                  avatarUrl={amb.avatarUrl}
                                  size="md"
                                />
                                <div>
                                  <p className="font-headline text-base sm:text-lg font-semibold text-primary">
                                    {amb.name}
                                  </p>
                                  <p className="text-xs sm:text-sm text-on-surface-variant">
                                    {amb.city}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4 text-sm">
                              <p className="font-medium text-on-surface">
                                {amb.email}
                              </p>
                              <p className="text-on-surface-variant mt-0.5">
                                {amb.phone}
                              </p>
                            </td>
                            <td className="py-4 px-4">
                              <span className="font-mono text-xs sm:text-sm font-bold px-3 py-1 rounded-md bg-primary-container text-primary">
                                {amb.referralCode}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-sm">
                              <p className="font-semibold text-primary">
                                {amb.referredCustomersCount ?? 0} referred ·{" "}
                                {amb.referredOrdersCount ?? 0} orders
                              </p>
                              <p className="text-on-surface-variant">
                                {formatINR(amb.totalCommissionEarned ?? 0)} earned
                              </p>
                            </td>
                            <td className="py-4 px-4 text-sm text-on-surface-variant whitespace-nowrap">
                              {amb.registeredAt || "2026-01-10"}
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className={`inline-flex px-3 py-1 rounded-full font-label text-xs sm:text-sm font-bold ${
                                  status === "Active"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-error-container text-error"
                                }`}
                              >
                                {status}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setSelectedAmbassadorId(amb.id)}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-outline-variant text-primary font-label text-xs sm:text-sm font-semibold hover:bg-primary-container cursor-pointer whitespace-nowrap"
                                >
                                  <Eye className="w-4 h-4" aria-hidden="true" />
                                  <span>View Profile</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!isManufacturerLoggedIn) {
                                      setFeedback({
                                        type: "error",
                                        text: "Authorization required: authorize Manufacturer Studio Team to activate or deactivate ambassador accounts.",
                                      });
                                      return;
                                    }
                                    setPendingToggleAmb(amb);
                                  }}
                                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full font-label text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap ${
                                    !isManufacturerLoggedIn
                                      ? "border border-outline-variant text-on-surface-variant bg-surface"
                                      : status === "Active"
                                      ? "border border-error/40 text-error hover:bg-error-container"
                                      : "bg-primary text-on-primary hover:bg-secondary"
                                  }`}
                                >
                                  {!isManufacturerLoggedIn ? (
                                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                                  ) : status === "Active" ? (
                                    <UserX className="w-4 h-4" aria-hidden="true" />
                                  ) : (
                                    <UserCheck className="w-4 h-4" aria-hidden="true" />
                                  )}
                                  <span>
                                    {status === "Active"
                                      ? "Deactivate"
                                      : "Activate"}
                                  </span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Selected Ambassador Profile Panel */}
            {selectedAmbassador && (
              <section
                aria-label="Ambassador profile details"
                className="bg-surface-container-lowest rounded-2xl border-2 border-tertiary p-6 shadow-md space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant">
                  <div className="flex items-center gap-4">
                    <UserAvatar
                      name={selectedAmbassador.name}
                      avatarUrl={selectedAmbassador.avatarUrl}
                      size="lg"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-primary">
                          {selectedAmbassador.name}
                        </h2>
                        <span className="font-mono text-xs sm:text-sm font-bold px-3 py-0.5 rounded-full bg-primary-container text-primary">
                          {selectedAmbassador.referralCode}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-on-surface-variant mt-1.5">
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="w-4 h-4" aria-hidden="true" />
                          {selectedAmbassador.email}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="w-4 h-4" aria-hidden="true" />
                          {selectedAmbassador.phone}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-4 h-4" aria-hidden="true" />
                          {selectedAmbassador.city}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedAmbassadorId(null)}
                    className="self-start sm:self-center inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-outline-variant text-primary font-label text-sm font-semibold hover:bg-primary-container cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                    <span>Close</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-surface-container border border-outline-variant">
                    <p className="font-label text-xs sm:text-sm uppercase tracking-wider text-on-surface-variant font-semibold">
                      Referred Customers
                    </p>
                    <p className="font-headline text-2xl font-semibold text-primary mt-1 flex items-center gap-2">
                      <Users className="w-5 h-5 text-secondary" aria-hidden="true" />
                      {selectedAmbassador.referredCustomersCount ?? 0}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-surface-container border border-outline-variant">
                    <p className="font-label text-xs sm:text-sm uppercase tracking-wider text-on-surface-variant font-semibold">
                      Referred Orders
                    </p>
                    <p className="font-headline text-2xl font-semibold text-primary mt-1 flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-secondary" aria-hidden="true" />
                      {selectedAmbassador.referredOrdersCount ?? 0}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-surface-container border border-outline-variant">
                    <p className="font-label text-xs sm:text-sm uppercase tracking-wider text-on-surface-variant font-semibold">
                      Total Commission Earned
                    </p>
                    <p className="font-headline text-2xl font-semibold text-primary mt-1 tabular-nums">
                      {formatINR(selectedAmbassador.totalCommissionEarned ?? 0)}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-surface-container border border-outline-variant">
                    <p className="font-label text-xs sm:text-sm uppercase tracking-wider text-on-surface-variant font-semibold">
                      Joined Date
                    </p>
                    <p className="font-headline text-xl font-semibold text-primary mt-1">
                      {selectedAmbassador.registeredAt || "2026-01-10"}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-outline-variant p-4 bg-surface">
                  <p className="font-label text-xs sm:text-sm font-semibold text-secondary uppercase tracking-wider">
                    Ambassador Bio &amp; Showcase Note
                  </p>
                  <p className="text-sm sm:text-base text-on-surface mt-1.5 leading-relaxed">
                    {selectedAmbassador.bio || "Mindful Photography Campus & Community Ambassador."}
                  </p>
                </div>
              </section>
            )}
          </div>
        )}

        {/* VIEW 2: AMBASSADOR APPLICATIONS */}
        {view === "applications" && (
          <div className="space-y-6">
            {/* Search & Status Filters */}
            <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={appQuery}
                  onChange={(e) => setAppQuery(e.target.value)}
                  placeholder="Search applicants by name or email..."
                  aria-label="Search applicants by name or email"
                  className="w-full pl-10 pr-4 py-2.5 rounded-full border border-outline-variant bg-surface text-sm sm:text-base focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(["All", "Pending", "Approved", "Rejected"] as const).map(
                  (status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setAppStatusFilter(status)}
                      className={`px-4 py-2 rounded-full font-label text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        appStatusFilter === status
                          ? "bg-primary text-on-primary"
                          : "bg-surface border border-outline-variant text-primary hover:bg-primary-container"
                      }`}
                    >
                      {status}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Applications List */}
            <div className="space-y-4">
              {filteredApps.length === 0 ? (
                <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant p-10 text-center">
                  <FileText
                    className="w-8 h-8 text-secondary mx-auto mb-2"
                    aria-hidden="true"
                  />
                  <p className="font-headline text-lg font-semibold text-primary">
                    No applications match your filters
                  </p>
                </div>
              ) : (
                filteredApps.map((app) => (
                  <article
                    key={app.id}
                    className="bg-surface-container-lowest rounded-2xl border border-outline-variant p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4">
                      <UserAvatar
                        name={app.fullName}
                        avatarUrl={app.avatarUrl}
                        size="lg"
                      />
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-headline text-xl sm:text-2xl font-semibold text-primary">
                            {app.fullName}
                          </h2>
                          <span
                            className={`inline-flex items-center gap-1 px-3 py-0.5 rounded-full font-label text-xs sm:text-sm font-bold ${
                              app.status === "Approved"
                                ? "bg-emerald-100 text-emerald-800"
                                : app.status === "Pending"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-error-container text-error"
                            }`}
                          >
                            {app.status === "Approved" && (
                              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            {app.status === "Pending" && (
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            {app.status === "Rejected" && (
                              <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span>{app.status}</span>
                          </span>
                          <span className="font-mono text-xs sm:text-sm text-on-surface-variant">
                            #{app.id}
                          </span>
                        </div>
                        <p className="text-sm text-on-surface-variant">
                          {app.email} · {app.phone} · Submitted {app.submittedAt}
                        </p>
                        <p className="text-sm text-secondary font-medium flex items-center gap-1.5">
                          <Link2 className="w-4 h-4" aria-hidden="true" />
                          <span>{app.socialLinks}</span>
                        </p>
                        <p className="text-sm sm:text-base text-on-surface pt-1 leading-relaxed">
                          {app.reason}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openApplicationDetail(app)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-outline-variant text-primary font-label text-xs sm:text-sm font-semibold hover:bg-primary-container cursor-pointer"
                      >
                        <Eye className="w-4 h-4" aria-hidden="true" />
                        <span>Open Application</span>
                      </button>

                      {app.status === "Pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              if (!isManufacturerLoggedIn) {
                                setFeedback({
                                  type: "error",
                                  text: "Authorization required: authorize Manufacturer Studio Team to approve applications.",
                                });
                                return;
                              }
                              setReviewNotesDraft(app.reviewNotes || "");
                              setPendingDecision({ app, decision: "Approved" });
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-on-primary font-label text-xs sm:text-sm font-semibold hover:bg-secondary cursor-pointer"
                          >
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (!isManufacturerLoggedIn) {
                                setFeedback({
                                  type: "error",
                                  text: "Authorization required: authorize Manufacturer Studio Team to reject applications.",
                                });
                                return;
                              }
                              setReviewNotesDraft(app.reviewNotes || "");
                              setPendingDecision({ app, decision: "Rejected" });
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-error/40 text-error font-label text-xs sm:text-sm font-semibold hover:bg-error-container cursor-pointer"
                          >
                            <XCircle className="w-4 h-4" aria-hidden="true" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}
                    </div>
                  </article>
                ))
              )}
            </div>

            {/* Individual Application Inspection + Review Notes + History */}
            {selectedApplication && (
              <section
                aria-label="Individual application review"
                className="bg-surface-container-lowest rounded-2xl border-2 border-tertiary p-6 shadow-md space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant">
                  <div className="flex items-center gap-4">
                    <UserAvatar
                      name={selectedApplication.fullName}
                      avatarUrl={selectedApplication.avatarUrl}
                      size="lg"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-primary">
                          {selectedApplication.fullName}
                        </h2>
                        <span
                          className={`px-3.5 py-0.5 rounded-full font-label text-xs sm:text-sm font-bold ${
                            selectedApplication.status === "Approved"
                              ? "bg-emerald-100 text-emerald-800"
                              : selectedApplication.status === "Pending"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-error-container text-error"
                          }`}
                        >
                          {selectedApplication.status}
                        </span>
                      </div>
                      <p className="text-sm text-on-surface-variant mt-1">
                        Application #{selectedApplication.id} · Submitted{" "}
                        {selectedApplication.submittedAt}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedAppId(null)}
                    className="self-start sm:self-center inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-outline-variant text-primary font-label text-sm font-semibold hover:bg-primary-container cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                    <span>Close</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm sm:text-base">
                  <div className="p-4 rounded-xl bg-surface-container border border-outline-variant space-y-2">
                    <p className="font-label text-xs sm:text-sm font-semibold text-secondary uppercase tracking-wider">
                      Applicant Information
                    </p>
                    <p>
                      <strong className="text-primary">Email:</strong>{" "}
                      {selectedApplication.email}
                    </p>
                    <p>
                      <strong className="text-primary">Phone:</strong>{" "}
                      {selectedApplication.phone}
                    </p>
                    <p>
                      <strong className="text-primary">Social Links:</strong>{" "}
                      {selectedApplication.socialLinks}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-surface-container border border-outline-variant space-y-2">
                    <p className="font-label text-xs sm:text-sm font-semibold text-secondary uppercase tracking-wider">
                      Reason &amp; Experience
                    </p>
                    <p className="leading-relaxed">
                      {selectedApplication.reason}
                    </p>
                    {selectedApplication.experience && (
                      <p className="text-sm text-on-surface-variant pt-1">
                        <strong className="text-primary">Experience:</strong>{" "}
                        {selectedApplication.experience}
                      </p>
                    )}
                  </div>
                </div>

                {/* Internal Review Notes */}
                <div className="space-y-3">
                  <label
                    htmlFor="internal-review-notes"
                    className="block font-label text-xs sm:text-sm font-bold text-primary uppercase tracking-wider"
                  >
                    Internal Manufacturer Review Notes
                  </label>
                  <textarea
                    id="internal-review-notes"
                    rows={3}
                    value={reviewNotesDraft}
                    onChange={(e) => setReviewNotesDraft(e.target.value)}
                    placeholder="Add verification remarks, portfolio observations, or rejection reason..."
                    className="w-full px-4 py-3 rounded-xl border border-outline-variant bg-surface text-sm sm:text-base focus:outline-none focus:border-primary"
                  />

                  {selectedApplication.status === "Pending" && (
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          if (!isManufacturerLoggedIn) {
                            setFeedback({
                              type: "error",
                              text: "Authorization required: authorize Manufacturer Studio Team to approve applications.",
                            });
                            return;
                          }
                          setPendingDecision({
                            app: selectedApplication,
                            decision: "Approved",
                          });
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>Approve &amp; Grant Ambassador Role</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!isManufacturerLoggedIn) {
                            setFeedback({
                              type: "error",
                              text: "Authorization required: authorize Manufacturer Studio Team to reject applications.",
                            });
                            return;
                          }
                          setPendingDecision({
                            app: selectedApplication,
                            decision: "Rejected",
                          });
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-error/40 text-error font-label text-sm font-semibold hover:bg-error-container cursor-pointer"
                      >
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Reject Application</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Previous Application History for this applicant */}
                <div className="pt-4 border-t border-outline-variant">
                  <h3 className="font-headline text-xl font-semibold text-primary mb-2">
                    Applicant History ({selectedApplication.email})
                  </h3>
                  <div className="space-y-2">
                    {appsList
                      .filter(
                        (item) =>
                          item.email.toLowerCase() ===
                          selectedApplication.email.toLowerCase()
                      )
                      .map((hist) => (
                        <div
                          key={hist.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-outline-variant px-4 py-3 text-sm bg-surface"
                        >
                          <div>
                            <span className="font-mono font-bold text-primary">
                              #{hist.id}
                            </span>
                            <span className="text-on-surface-variant ml-2">
                              Submitted {hist.submittedAt}
                            </span>
                            {hist.reviewNotes && (
                              <span className="text-on-surface-variant ml-2">
                                · Note: {hist.reviewNotes}
                              </span>
                            )}
                          </div>
                          <span
                            className={`px-3 py-0.5 rounded-full font-semibold text-xs sm:text-sm ${
                              hist.status === "Approved"
                                ? "bg-emerald-100 text-emerald-800"
                                : hist.status === "Pending"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-error-container text-error"
                            }`}
                          >
                            {hist.status}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {/* Confirmation Dialogs */}
        <ConfirmDialog
          open={Boolean(pendingToggleAmb)}
          title={
            (pendingToggleAmb?.status || "Active") === "Active"
              ? "Deactivate Ambassador Account?"
              : "Activate Ambassador Account?"
          }
          message={
            (pendingToggleAmb?.status || "Active") === "Active"
              ? `Deactivating ${pendingToggleAmb?.name} suspends their Ambassador Portal sign-in until reactivated.`
              : `Activating ${pendingToggleAmb?.name} restores Ambassador Portal access.`
          }
          confirmLabel={
            (pendingToggleAmb?.status || "Active") === "Active"
              ? "Deactivate"
              : "Activate"
          }
          onConfirm={handleConfirmAmbassadorToggle}
          onCancel={() => setPendingToggleAmb(null)}
        />

        <ConfirmDialog
          open={Boolean(pendingDecision)}
          title={
            pendingDecision?.decision === "Approved"
              ? "Approve Ambassador Application?"
              : "Reject Ambassador Application?"
          }
          message={
            pendingDecision?.decision === "Approved"
              ? `Approving ${pendingDecision?.app.fullName} will grant Ambassador Portal access, activate their Ambassador profile & referral code, preserve their Customer account/orders, and send an approval notification.`
              : `Rejecting ${pendingDecision?.app.fullName} keeps them as a normal Customer without Ambassador Portal access and sends a rejection notification.`
          }
          confirmLabel={
            pendingDecision?.decision === "Approved"
              ? "Approve & Notify Customer"
              : "Reject & Notify Customer"
          }
          onConfirm={handleConfirmApplicationDecision}
          onCancel={() => setPendingDecision(null)}
        />
      </div>
    </ManufacturerShell>
  );
}
