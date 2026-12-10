"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Edit3,
  Headphones,
  LogOut,
  MapPin,
  Package,
  Plus,
  Trash2,
} from "lucide-react";
import { ORDER_STAGES, formatINR } from "@/data/catalogue";
import { useStore } from "@/context/StoreContext";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import type { SavedAddress } from "@/types/store";

type ProfileTab = "orders" | "details" | "addresses";

function ProfileContent() {
  const searchParams = useSearchParams();
  const rawTab = (searchParams.get("tab") as ProfileTab) || "orders";
  const initialTab: ProfileTab = ["orders", "details", "addresses"].includes(
    rawTab
  )
    ? rawTab
    : "orders";
  const { hydrated, profile } = useStore();

  return (
    <ProfileInner
      key={`${initialTab}-${hydrated ? profile.id : "ssr"}`}
      initialTab={initialTab}
    />
  );
}

function ProfileInner({ initialTab }: { initialTab: ProfileTab }) {
  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab);

  const {
    hydrated,
    isLoggedIn,
    profile,
    orders,
    addresses,
    updateProfile,
    addAddress,
    updateAddress,
    deleteAddress,
    setDefaultAddress,
    advanceOrderStage,
    logout,
  } = useStore();

  // Personal Details state
  const [profName, setProfName] = useState(profile.name);
  const [profEmail, setProfEmail] = useState(profile.email);
  const [profPhone, setProfPhone] = useState(profile.phone);
  const [profCity, setProfCity] = useState(profile.city);
  const [profSaved, setProfSaved] = useState(false);
  const [profError, setProfError] = useState("");

  // Expanded order details
  const [expandedOrderId, setExpandedOrderId] = useState<string>(
    orders[0]?.id || ""
  );

  // Address Form state (Add or Edit)
  const [addrFormOpen, setAddrFormOpen] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState<string | null>(null);
  const [addrLabel, setAddrLabel] = useState("");
  const [addrRecipient, setAddrRecipient] = useState(profile.name);
  const [addrStreet, setAddrStreet] = useState("");
  const [addrCity, setAddrCity] = useState("Bengaluru");
  const [addrState, setAddrState] = useState("Karnataka");
  const [addrPin, setAddrPin] = useState("");
  const [addrPhone, setAddrPhone] = useState(profile.phone);
  const [addrDefault, setAddrDefault] = useState(false);
  const [addrError, setAddrError] = useState("");

  const [pendingDeleteAddrId, setPendingDeleteAddrId] = useState<string | null>(
    null
  );
  const [confirmLogoutOpen, setConfirmLogoutOpen] = useState(false);

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setProfError("");
    setProfSaved(false);
    if (profName.trim().length < 2) {
      setProfError("Full name must be at least 2 characters.");
      return;
    }
    if (!profEmail.includes("@")) {
      setProfError("Please provide a valid email address.");
      return;
    }
    updateProfile({
      name: profName.trim(),
      email: profEmail.trim(),
      phone: profPhone.trim(),
      city: profCity.trim(),
    });
    setProfSaved(true);
  }

  function openNewAddressForm() {
    setEditingAddrId(null);
    setAddrLabel("");
    setAddrRecipient(profile.name);
    setAddrStreet("");
    setAddrCity("Bengaluru");
    setAddrState("Karnataka");
    setAddrPin("");
    setAddrPhone(profile.phone);
    setAddrDefault(addresses.length === 0);
    setAddrError("");
    setAddrFormOpen(true);
  }

  function openEditAddressForm(addr: SavedAddress) {
    setEditingAddrId(addr.id);
    setAddrLabel(addr.label);
    setAddrRecipient(addr.recipientName);
    setAddrStreet(addr.street);
    setAddrCity(addr.city);
    setAddrState(addr.state);
    setAddrPin(addr.pincode);
    setAddrPhone(addr.phone);
    setAddrDefault(addr.isDefault);
    setAddrError("");
    setAddrFormOpen(true);
  }

  function handleSaveAddress(e: React.FormEvent) {
    e.preventDefault();
    setAddrError("");
    if (
      !addrLabel.trim() ||
      !addrStreet.trim() ||
      !addrCity.trim() ||
      !addrPin.trim()
    ) {
      setAddrError("Please complete all required address fields.");
      return;
    }

    const payload = {
      label: addrLabel.trim(),
      recipientName: addrRecipient.trim() || profile.name,
      street: addrStreet.trim(),
      city: addrCity.trim(),
      state: addrState.trim() || "Karnataka",
      pincode: addrPin.trim(),
      phone: addrPhone.trim() || profile.phone,
      isDefault: addrDefault,
    };

    if (editingAddrId) {
      updateAddress(editingAddrId, payload);
    } else {
      addAddress(payload);
    }
    setAddrFormOpen(false);
    setEditingAddrId(null);
  }

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-12">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <p className="font-label text-xs font-semibold text-secondary uppercase tracking-wider">
            Customer Account
          </p>
          <h1 className="font-headline text-3xl md:text-4xl font-semibold text-primary mt-1">
            {hydrated && isLoggedIn ? `Welcome back, ${profile.name}` : "Welcome, Guest"}
          </h1>
          <p className="text-sm text-on-surface-variant mt-1">
            {hydrated && isLoggedIn
              ? `Signed in as ${profile.email}`
              : "Guest mode · Sign in to access your personal details, saved addresses and order history."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/support"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-outline-variant text-primary font-label text-xs font-semibold hover:bg-primary-container"
          >
            <Headphones className="w-4 h-4" aria-hidden="true" />
            <span>Reviews &amp; Support</span>
          </Link>
          {hydrated && isLoggedIn ? (
            <button
              type="button"
              onClick={() => setConfirmLogoutOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-outline-variant text-error font-label text-xs font-semibold hover:bg-error-container/40 cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Logout</span>
            </button>
          ) : (
            <Link
              href="/customer/auth"
              className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-secondary"
            >
              Sign In / Switch User
            </Link>
          )}
        </div>
      </div>

      {/* Horizontal Sub-Navigation Tabs (NO Vertical Sidebar) */}
      <div
        role="tablist"
        aria-label="Profile sections"
        className="flex flex-wrap gap-2 border-b border-outline-variant pb-4 mb-8"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "orders"}
          onClick={() => setActiveTab("orders")}
          className={`px-5 py-2.5 rounded-full font-label text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "orders"
              ? "bg-primary text-on-primary"
              : "bg-surface-container-lowest border border-outline-variant text-primary hover:bg-primary-container"
          }`}
        >
          Order History &amp; Tracking ({hydrated ? orders.length : 0})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "details"}
          onClick={() => setActiveTab("details")}
          className={`px-5 py-2.5 rounded-full font-label text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "details"
              ? "bg-primary text-on-primary"
              : "bg-surface-container-lowest border border-outline-variant text-primary hover:bg-primary-container"
          }`}
        >
          Personal Details
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "addresses"}
          onClick={() => setActiveTab("addresses")}
          className={`px-5 py-2.5 rounded-full font-label text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === "addresses"
              ? "bg-primary text-on-primary"
              : "bg-surface-container-lowest border border-outline-variant text-primary hover:bg-primary-container"
          }`}
        >
          Saved Addresses ({hydrated ? addresses.length : 0})
        </button>
      </div>

      {/* Panel 1: Order History & 8-Stage Horizontal Tracking */}
      {activeTab === "orders" && (
        <section id="orders" className="flex flex-col gap-6">
          {!hydrated ? (
            <p className="text-sm text-on-surface-variant">
              Loading your orders...
            </p>
          ) : orders.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-10 text-center flex flex-col items-center gap-3">
              <Package className="w-10 h-10 text-primary" aria-hidden="true" />
              <h2 className="font-headline text-2xl font-semibold text-primary">
                No Orders Yet
              </h2>
              <p className="text-sm text-on-surface-variant max-w-md">
                Once you place an order, you can track all 8 studio milestones
                here.
              </p>
              <Link
                href="/products"
                className="mt-2 px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold"
              >
                Explore Studio Catalogue
              </Link>
            </div>
          ) : (
            orders.map((order) => {
              const isExpanded = expandedOrderId === order.id;
              return (
                <article
                  key={order.id}
                  className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline-variant">
                    <div>
                      <span className="font-mono text-xs font-medium text-primary bg-primary-container px-3 py-1 rounded-full">
                        ORDER #{order.orderNumber}
                      </span>
                      <p className="text-xs text-on-surface-variant mt-2">
                        Placed on {order.date} · Purchase Amount:{" "}
                        <strong className="text-primary tabular-nums">
                          {formatINR(order.total)}
                        </strong>{" "}
                        · Total Items:{" "}
                        {order.items.reduce((s, i) => s + i.qty, 0)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-3.5 py-1.5 rounded-full bg-gold-shimmer text-on-tertiary font-label text-xs font-semibold">
                        Status: {order.status}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedOrderId(isExpanded ? "" : order.id)
                        }
                        className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full border border-outline-variant text-primary font-label text-xs font-semibold hover:bg-primary-container cursor-pointer"
                      >
                        <span>
                          {isExpanded ? "Hide Details" : "Order Details & Track"}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* 8-Stage Horizontal Order Tracking Progress */}
                  <div className="py-5">
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-label text-xs font-semibold text-secondary uppercase tracking-wider">
                        8-Stage Studio Production &amp; Delivery Tracking
                      </p>
                      {order.stageIndex < ORDER_STAGES.length - 1 && (
                        <button
                          type="button"
                          onClick={() => advanceOrderStage(order.id)}
                          className="text-xs font-label font-semibold text-primary underline hover:text-secondary cursor-pointer"
                        >
                          Simulate Next Stage →
                        </button>
                      )}
                    </div>

                    <ol className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                      {ORDER_STAGES.map((stageName, idx) => {
                        const completed = idx < order.stageIndex;
                        const active = idx === order.stageIndex;
                        return (
                          <li
                            key={stageName}
                            className={`p-2.5 rounded-lg border text-left transition-colors ${
                              active
                                ? "bg-primary text-on-primary border-primary shadow-sm"
                                : completed
                                ? "bg-primary-container/70 border-primary/40 text-primary"
                                : "bg-surface border-outline-variant text-on-surface-variant"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 mb-1">
                              <span className="font-mono text-[11px] font-semibold">
                                {idx + 1}.
                              </span>
                              {completed && (
                                <CheckCircle2
                                  className="w-3.5 h-3.5 text-primary shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                            <p className="font-label text-[11px] font-semibold leading-snug">
                              {stageName}
                            </p>
                            <p
                              className={`text-[10px] mt-0.5 ${
                                active
                                  ? "text-on-primary/85"
                                  : "text-on-surface-variant"
                              }`}
                            >
                              {active
                                ? "In Progress"
                                : completed
                                ? "Completed"
                                : "Pending"}
                            </p>
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {/* Ordered Products Summary */}
                  <div className="flex flex-col gap-3 pt-4 border-t border-outline-variant">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${order.id}-${item.productId}-${idx}`}
                        className="flex flex-wrap items-center gap-4"
                      >
                        <img
                          src={item.img}
                          alt={item.name}
                          className="w-16 h-16 rounded-md object-cover border border-outline-variant shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-headline text-base font-semibold text-primary">
                            {item.name}
                          </h3>
                          <p className="text-xs text-on-surface-variant">
                            Qty: {item.qty} · {item.meta}
                          </p>
                          {item.uploadedPhoto && (
                            <div className="mt-1.5 inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-primary-container/50 border border-outline-variant">
                              <img
                                src={item.uploadedPhoto.dataUrl}
                                alt={`Customer photo: ${item.uploadedPhoto.fileName}`}
                                className="w-6 h-6 rounded object-cover border border-tertiary shrink-0"
                              />
                              <span className="text-[11px] font-label font-semibold text-primary">
                                Photo: {item.uploadedPhoto.fileName}
                              </span>
                            </div>
                          )}
                        </div>
                        <p className="font-title text-sm font-semibold text-primary tabular-nums">
                          {formatINR(item.price * item.qty)}
                        </p>
                        <Link
                          href={`/products/${item.productId}`}
                          className="px-4 py-2 rounded-full border border-outline-variant font-label text-xs font-semibold text-primary hover:bg-primary-container"
                        >
                          View Item
                        </Link>
                      </div>
                    ))}
                  </div>

                  {/* Expanded Order Details */}
                  {isExpanded && (
                    <div className="mt-5 pt-4 border-t border-outline-variant grid grid-cols-1 md:grid-cols-3 gap-4 text-xs bg-surface rounded-xl p-4">
                      <div>
                        <p className="font-label font-semibold text-primary mb-1">
                          Delivery Destination
                        </p>
                        <p className="text-on-surface-variant leading-relaxed">
                          {order.deliveryAddress}
                        </p>
                        {order.deliveryNotes && (
                          <p className="text-on-surface-variant mt-1">
                            Instructions: {order.deliveryNotes}
                          </p>
                        )}
                      </div>
                      <div>
                        <p className="font-label font-semibold text-primary mb-1">
                          Payment &amp; Dispatch
                        </p>
                        <p className="text-on-surface-variant">
                          Method: {order.paymentMethod}
                        </p>
                        <p className="text-on-surface-variant mt-1">
                          Est. Dispatch: {order.estimatedDispatch}
                        </p>
                      </div>
                      <div>
                        <p className="font-label font-semibold text-primary mb-1">
                          Price Breakdown
                        </p>
                        <p className="text-on-surface-variant tabular-nums">
                          Subtotal: {formatINR(order.subtotal)} · GST:{" "}
                          {formatINR(order.gst)}
                        </p>
                        <p className="font-semibold text-primary mt-1 tabular-nums">
                          Total Paid: {formatINR(order.total)}
                        </p>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </section>
      )}

      {/* Panel 2: Personal Details & Edit Profile */}
      {activeTab === "details" && (
        <section className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 md:p-8 shadow-sm max-w-3xl">
          <h2 className="font-headline text-2xl font-semibold text-primary mb-1">
            Personal Details
          </h2>
          <p className="text-sm text-on-surface-variant mb-6">
            Update your studio contact details saved in this browser.
          </p>

          {profError && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-lg bg-error-container text-on-error-container text-xs font-semibold"
            >
              {profError}
            </div>
          )}

          <form
            onSubmit={handleSaveProfile}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div>
              <label
                htmlFor="profName"
                className="block font-label text-xs font-semibold text-primary mb-1"
              >
                Full Name
              </label>
              <input
                id="profName"
                type="text"
                value={profName}
                onChange={(e) => {
                  setProfName(e.target.value);
                  setProfSaved(false);
                }}
                className="w-full rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label
                htmlFor="profEmail"
                className="block font-label text-xs font-semibold text-primary mb-1"
              >
                Email Address
              </label>
              <input
                id="profEmail"
                type="email"
                value={profEmail}
                onChange={(e) => {
                  setProfEmail(e.target.value);
                  setProfSaved(false);
                }}
                className="w-full rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label
                htmlFor="profPhone"
                className="block font-label text-xs font-semibold text-primary mb-1"
              >
                Phone Number
              </label>
              <input
                id="profPhone"
                type="tel"
                value={profPhone}
                onChange={(e) => {
                  setProfPhone(e.target.value);
                  setProfSaved(false);
                }}
                className="w-full rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label
                htmlFor="profCity"
                className="block font-label text-xs font-semibold text-primary mb-1"
              >
                Preferred City
              </label>
              <input
                id="profCity"
                type="text"
                value={profCity}
                onChange={(e) => {
                  setProfCity(e.target.value);
                  setProfSaved(false);
                }}
                className="w-full rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary cursor-pointer"
              >
                Save Changes
              </button>
              {profSaved && (
                <span className="inline-flex items-center gap-1.5 font-label text-xs font-semibold text-primary">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Profile updated in LocalStorage.</span>
                </span>
              )}
            </div>
          </form>
        </section>
      )}

      {/* Panel 3: Saved Addresses (Add, Edit, Delete, Set Default) */}
      {activeTab === "addresses" && (
        <section className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-2xl font-semibold text-primary">
                Saved Delivery Addresses
              </h2>
              <p className="text-sm text-on-surface-variant">
                Manage addresses for insured studio courier delivery.
              </p>
            </div>
            <button
              type="button"
              onClick={openNewAddressForm}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gold-shimmer text-on-tertiary font-label text-xs font-semibold shadow-sm hover:opacity-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Address</span>
            </button>
          </div>

          {addrFormOpen && (
            <form
              onSubmit={handleSaveAddress}
              className="bg-surface-container-lowest rounded-xl border-2 border-tertiary p-6 shadow-md grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <h3 className="sm:col-span-2 font-headline text-xl font-semibold text-primary">
                {editingAddrId ? "Edit Delivery Address" : "Add New Address"}
              </h3>
              {addrError && (
                <div
                  role="alert"
                  className="sm:col-span-2 p-3 rounded-lg bg-error-container text-on-error-container text-xs font-semibold"
                >
                  {addrError}
                </div>
              )}

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-primary">
                  Address Label
                </span>
                <input
                  type="text"
                  required
                  placeholder="e.g., Home · Indiranagar"
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  className="rounded-md border border-outline-variant bg-surface px-3 py-2 text-sm"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-primary">
                  Recipient Name
                </span>
                <input
                  type="text"
                  required
                  value={addrRecipient}
                  onChange={(e) => setAddrRecipient(e.target.value)}
                  className="rounded-md border border-outline-variant bg-surface px-3 py-2 text-sm"
                />
              </label>

              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-primary">
                  Street Address
                </span>
                <input
                  type="text"
                  required
                  placeholder="House/Flat No., Street, Locality"
                  value={addrStreet}
                  onChange={(e) => setAddrStreet(e.target.value)}
                  className="rounded-md border border-outline-variant bg-surface px-3 py-2 text-sm"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-primary">
                  City
                </span>
                <input
                  type="text"
                  required
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  className="rounded-md border border-outline-variant bg-surface px-3 py-2 text-sm"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-primary">
                    State
                  </span>
                  <input
                    type="text"
                    required
                    value={addrState}
                    onChange={(e) => setAddrState(e.target.value)}
                    className="rounded-md border border-outline-variant bg-surface px-3 py-2 text-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-xs font-semibold text-primary">
                    PIN Code
                  </span>
                  <input
                    type="text"
                    required
                    value={addrPin}
                    onChange={(e) => setAddrPin(e.target.value)}
                    className="rounded-md border border-outline-variant bg-surface px-3 py-2 text-sm"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-1">
                <span className="font-label text-xs font-semibold text-primary">
                  Contact Phone
                </span>
                <input
                  type="tel"
                  required
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  className="rounded-md border border-outline-variant bg-surface px-3 py-2 text-sm"
                />
              </label>

              <label className="flex items-center gap-2 pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={addrDefault}
                  onChange={(e) => setAddrDefault(e.target.checked)}
                  className="accent-primary"
                />
                <span className="font-label text-xs font-semibold text-primary">
                  Set as default delivery address
                </span>
              </label>

              <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setAddrFormOpen(false)}
                  className="px-5 py-2 rounded-full border border-outline-variant text-primary font-label text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-full bg-primary text-on-primary font-label text-xs font-semibold hover:bg-secondary cursor-pointer"
                >
                  {editingAddrId ? "Update Address" : "Save Address"}
                </button>
              </div>
            </form>
          )}

          {addresses.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant p-8 text-center">
              <MapPin
                className="w-8 h-8 text-secondary mx-auto mb-2"
                aria-hidden="true"
              />
              <p className="text-sm text-on-surface-variant">
                No saved addresses yet. Add your delivery address to speed up
                checkout.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {addresses.map((addr) => (
                <article
                  key={addr.id}
                  className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="font-headline text-xl font-semibold text-primary">
                        {addr.label}
                      </h3>
                      {addr.isDefault && (
                        <span className="px-2.5 py-0.5 rounded-full bg-primary-container text-primary font-label text-xs font-semibold">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-on-surface">
                      {addr.recipientName}
                    </p>
                    <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
                      {addr.street}, {addr.city} {addr.pincode}, {addr.state}
                    </p>
                    <p className="text-xs text-on-surface-variant mt-2">
                      Phone: {addr.phone}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-outline-variant">
                    <button
                      type="button"
                      onClick={() => openEditAddressForm(addr)}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-outline-variant text-primary font-label text-xs font-semibold hover:bg-primary-container cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    {!addr.isDefault && (
                      <button
                        type="button"
                        onClick={() => setDefaultAddress(addr.id)}
                        className="px-3.5 py-1.5 rounded-full border border-tertiary text-primary font-label text-xs font-semibold hover:bg-primary-container cursor-pointer"
                      >
                        Set Default
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setPendingDeleteAddrId(addr.id)}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-outline-variant text-error font-label text-xs font-semibold hover:bg-error-container/40 ml-auto cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      <ConfirmDialog
        open={Boolean(pendingDeleteAddrId)}
        title="Delete Saved Address?"
        message="This delivery address will be removed from your saved addresses list."
        confirmLabel="Delete Address"
        onConfirm={() => {
          if (pendingDeleteAddrId) deleteAddress(pendingDeleteAddrId);
          setPendingDeleteAddrId(null);
        }}
        onCancel={() => setPendingDeleteAddrId(null)}
      />

      <ConfirmDialog
        open={confirmLogoutOpen}
        title="Sign Out of Your Account?"
        message="You will be signed out of the demo customer session. Your cart, wishlist, and orders remain saved in this browser."
        confirmLabel="Logout"
        onConfirm={() => {
          setConfirmLogoutOpen(false);
          logout();
        }}
        onCancel={() => setConfirmLogoutOpen(false)}
      />
    </main>
  );
}

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-12 text-sm text-on-surface-variant">
          Loading customer profile...
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
