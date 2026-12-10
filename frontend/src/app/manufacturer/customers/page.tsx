"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Eye,
  ImageIcon,
  Lock,
  Mail,
  MapPin,
  Package,
  Phone,
  Search,
  ShieldAlert,
  UserCheck,
  UserX,
  Users,
  X,
} from "lucide-react";
import { DEFAULT_ORDERS, formatINR } from "@/data/catalogue";
import { listManufacturerOrders } from "@/lib/portal-data";
import { useStore } from "@/context/StoreContext";
import { ManufacturerShell } from "@/components/ManufacturerShell";
import { UserAvatar } from "@/components/UserAvatar";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import type { AccountStatus, CustomerOrder, CustomerProfile } from "@/types/store";

export default function ManufacturerCustomersPage() {
  const {
    hydrated,
    customers,
    orders,
    isManufacturerLoggedIn,
    toggleCustomerStatus,
    getCustomerApplicationStatus,
  } = useStore();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | AccountStatus>("All");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    null
  );
  const [pendingToggleCustomer, setPendingToggleCustomer] =
    useState<CustomerProfile | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const list = hydrated ? customers : [];
  const filteredCustomers = list.filter((c) => {
    const matchesStatus =
      statusFilter === "All" || (c.status || "Active") === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const activeCount = list.filter((c) => (c.status || "Active") === "Active").length;
  const inactiveCount = list.filter((c) => c.status === "Inactive").length;

  const selectedCustomer = selectedCustomerId
    ? list.find((c) => c.id === selectedCustomerId) || null
    : null;

  function getOrdersForCustomer(c: CustomerProfile): CustomerOrder[] {
    if (!hydrated) return [];
    const perAccount = listManufacturerOrders();
    const combined: CustomerOrder[] = [];
    const seen = new Set<string>();
    [...orders, ...perAccount, ...DEFAULT_ORDERS].forEach((o) => {
      if (seen.has(o.id)) return;
      const matchesCustomer =
        o.customerId === c.id ||
        (o.customerEmail &&
          o.customerEmail.toLowerCase() === c.email.toLowerCase());
      if (matchesCustomer) {
        seen.add(o.id);
        combined.push(o);
      }
    });
    return combined;
  }

  function handleConfirmToggle() {
    if (!pendingToggleCustomer) return;
    const res = toggleCustomerStatus(pendingToggleCustomer.id);
    if (!res.ok) {
      setFeedback({
        type: "error",
        text: res.error || "Authorization required to update customer status.",
      });
    } else {
      const nextStatus =
        pendingToggleCustomer.status === "Active" ? "Inactive" : "Active";
      setFeedback({
        type: "success",
        text: `${pendingToggleCustomer.name}'s account status changed to ${nextStatus}.`,
      });
    }
    setPendingToggleCustomer(null);
  }

  return (
    <ManufacturerShell activeSection="customers">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-label text-xs sm:text-sm font-semibold text-secondary uppercase tracking-wider">
              Manufacturer Governance
            </p>
            <h1 className="font-headline text-3xl sm:text-4xl font-semibold text-primary mt-1">
              Customer Management
            </h1>
            <p className="text-sm sm:text-base text-on-surface-variant mt-1.5">
              View registered customers, inspect order histories and uploaded customer photographs, and manage account access.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <div className="px-4 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant text-sm">
              <span className="text-on-surface-variant">Total: </span>
              <strong className="text-primary">{list.length}</strong>
            </div>
            <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-sm">
              <span className="text-emerald-800">Active: </span>
              <strong className="text-emerald-900">{activeCount}</strong>
            </div>
            <div className="px-4 py-2 rounded-xl bg-error-container/50 border border-error/20 text-sm">
              <span className="text-error">Inactive: </span>
              <strong className="text-error">{inactiveCount}</strong>
            </div>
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

        {/* Search & Status Filters */}
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search customers by name or email..."
                aria-label="Search customers by name or email"
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-outline-variant bg-surface text-sm sm:text-base focus:outline-none focus:border-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(["All", "Active", "Inactive"] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-4 py-2 rounded-full font-label text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                  statusFilter === status
                    ? "bg-primary text-on-primary"
                    : "bg-surface border border-outline-variant text-primary hover:bg-primary-container"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Customer Directory Table */}
        <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant shadow-sm overflow-hidden">
          {filteredCustomers.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Users
                className="w-8 h-8 text-secondary mx-auto"
                aria-hidden="true"
              />
              <p className="font-headline text-lg font-semibold text-primary">
                No matching customers found
              </p>
              <p className="text-xs text-on-surface-variant">
                Try clearing your search filter or switching account status tabs.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant bg-surface-container text-xs sm:text-sm font-label uppercase tracking-wider text-secondary">
                    <th className="py-4 px-4">Customer</th>
                    <th className="py-4 px-4">Contact</th>
                    <th className="py-4 px-4">Registration Date</th>
                    <th className="py-4 px-4">Orders</th>
                    <th className="py-4 px-4">Account Status</th>
                    <th className="py-4 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant text-sm sm:text-base">
                  {filteredCustomers.map((c) => {
                    const custOrders = getOrdersForCustomer(c);
                    const status = c.status || "Active";
                    return (
                      <tr
                        key={c.id}
                        className="hover:bg-primary-container/20 transition-colors"
                      >
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <UserAvatar
                              name={c.name}
                              avatarUrl={c.avatarUrl}
                              size="md"
                            />
                            <div>
                              <p className="font-headline text-base sm:text-lg font-semibold text-primary">
                                {c.name}
                              </p>
                              <p className="text-xs sm:text-sm text-on-surface-variant">
                                {c.city || "Bengaluru"} · {c.id}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-sm">
                          <p className="font-medium text-on-surface">{c.email}</p>
                          <p className="text-on-surface-variant mt-0.5">
                            {c.phone || "—"}
                          </p>
                        </td>
                        <td className="py-4 px-4 text-sm text-on-surface-variant whitespace-nowrap">
                          {c.registeredAt || "2026-01-01"}
                        </td>
                        <td className="py-4 px-4 text-sm font-semibold text-primary whitespace-nowrap">
                          {custOrders.length} order{custOrders.length === 1 ? "" : "s"}
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-label text-xs sm:text-sm font-bold ${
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
                              onClick={() => setSelectedCustomerId(c.id)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-outline-variant text-primary font-label text-xs sm:text-sm font-semibold hover:bg-primary-container cursor-pointer whitespace-nowrap"
                            >
                              <Eye className="w-4 h-4" aria-hidden="true" />
                              <span>View Details</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (!isManufacturerLoggedIn) {
                                  setFeedback({
                                    type: "error",
                                    text: "Authorization required: click 'Authorize Demo Session' in the top bar or sidebar to activate/deactivate customer accounts.",
                                  });
                                  return;
                                }
                                setPendingToggleCustomer(c);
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
                                {status === "Active" ? "Deactivate" : "Activate"}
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

        {/* Selected Customer Full Details & Uploaded Photos Panel */}
        {selectedCustomer && (
          <section
            aria-label="Customer details inspection"
            className="bg-surface-container-lowest rounded-2xl border-2 border-tertiary p-6 shadow-md space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-outline-variant">
              <div className="flex items-center gap-4">
                <UserAvatar
                  name={selectedCustomer.name}
                  avatarUrl={selectedCustomer.avatarUrl}
                  size="lg"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-headline text-2xl sm:text-3xl font-semibold text-primary">
                      {selectedCustomer.name}
                    </h2>
                    <span
                      className={`px-3.5 py-0.5 rounded-full font-label text-xs sm:text-sm font-bold ${
                        (selectedCustomer.status || "Active") === "Active"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-error-container text-error"
                      }`}
                    >
                      {selectedCustomer.status || "Active"}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-on-surface-variant mt-1.5">
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-4 h-4" aria-hidden="true" />
                      {selectedCustomer.email}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-4 h-4" aria-hidden="true" />
                      {selectedCustomer.phone || "N/A"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                      {selectedCustomer.city || "Bengaluru"}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCustomerId(null)}
                className="self-start sm:self-center inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-outline-variant text-primary font-label text-sm font-semibold hover:bg-primary-container cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Close Details</span>
              </button>
            </div>

            {/* Profile Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-surface-container border border-outline-variant">
                <p className="font-label text-xs sm:text-sm uppercase tracking-wider text-on-surface-variant font-semibold">
                  Customer ID &amp; Joined
                </p>
                <p className="font-mono text-base font-bold text-primary mt-1">
                  {selectedCustomer.id}
                </p>
                <p className="text-sm text-on-surface-variant mt-0.5">
                  Registered {selectedCustomer.registeredAt || "2026-01-01"}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-surface-container border border-outline-variant">
                <p className="font-label text-xs sm:text-sm uppercase tracking-wider text-on-surface-variant font-semibold">
                  Ambassador Status
                </p>
                <p className="font-headline text-xl font-semibold text-primary mt-1">
                  {getCustomerApplicationStatus(selectedCustomer.email).status}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-surface-container border border-outline-variant">
                <p className="font-label text-xs sm:text-sm uppercase tracking-wider text-on-surface-variant font-semibold">
                  Lifetime Orders
                </p>
                <p className="font-headline text-xl font-semibold text-primary mt-1">
                  {getOrdersForCustomer(selectedCustomer).length} Order(s)
                </p>
              </div>
            </div>

            {/* Order History & Customer Uploaded Photographs */}
            <div>
              <h3 className="font-headline text-2xl font-semibold text-primary mb-3 flex items-center gap-2">
                <Package className="w-5 h-5" aria-hidden="true" />
                <span>Order History &amp; Uploaded Customer Photographs</span>
              </h3>

              {getOrdersForCustomer(selectedCustomer).length === 0 ? (
                <p className="text-base text-on-surface-variant p-4 rounded-xl bg-surface border border-outline-variant">
                  This customer has not placed any orders yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {getOrdersForCustomer(selectedCustomer).map((order) => (
                    <div
                      key={order.id}
                      className="rounded-xl border border-outline-variant p-4 bg-surface/50 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-outline-variant">
                        <div>
                          <span className="font-mono text-base font-bold text-primary">
                            Order #{order.orderNumber || order.id}
                          </span>
                          <span className="text-sm text-on-surface-variant ml-3">
                            {order.date} · {order.paymentMethod}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="px-3.5 py-1 rounded-full bg-primary-container text-primary font-label text-xs sm:text-sm font-bold">
                            {order.status}
                          </span>
                          <span className="font-title text-base font-bold text-primary tabular-nums">
                            {formatINR(order.total)}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {order.items.map((item, idx) => (
                          <div
                            key={`${order.id}-${item.productId}-${idx}`}
                            className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant"
                          >
                            {item.uploadedPhoto?.dataUrl ? (
                              <img
                                src={item.uploadedPhoto.dataUrl}
                                alt={
                                  item.uploadedPhoto.fileName ||
                                  `Uploaded photo for ${item.name}`
                                }
                                className="w-20 h-20 rounded-lg object-cover border-2 border-tertiary shrink-0"
                              />
                            ) : (
                              <div className="w-20 h-20 rounded-lg bg-surface-container border border-dashed border-outline-variant flex flex-col items-center justify-center text-xs text-on-surface-variant shrink-0 p-1 text-center">
                                <ImageIcon
                                  className="w-4 h-4 mb-1"
                                  aria-hidden="true"
                                />
                                No Upload
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-headline text-base font-semibold text-primary truncate">
                                {item.name}
                              </p>
                              <p className="text-sm text-on-surface-variant mt-0.5">
                                Qty: {item.qty} · {formatINR(item.price)}
                              </p>
                              {item.uploadedPhoto?.fileName && (
                                <p className="text-xs text-secondary font-medium mt-1 truncate">
                                  Customer Photo: {item.uploadedPhoto.fileName}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        <ConfirmDialog
          open={Boolean(pendingToggleCustomer)}
          title={
            pendingToggleCustomer?.status === "Active"
              ? "Deactivate Customer Account?"
              : "Activate Customer Account?"
          }
          message={
            pendingToggleCustomer?.status === "Active"
              ? `Deactivating ${pendingToggleCustomer?.name} will suspend their ability to sign in until reactivated by the Manufacturer Team.`
              : `Re-activating ${pendingToggleCustomer?.name} restores full customer storefront sign-in access.`
          }
          confirmLabel={
            pendingToggleCustomer?.status === "Active"
              ? "Deactivate Account"
              : "Activate Account"
          }
          onConfirm={handleConfirmToggle}
          onCancel={() => setPendingToggleCustomer(null)}
        />
      </div>
    </ManufacturerShell>
  );
}
