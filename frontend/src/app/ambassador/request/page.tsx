"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Camera, CheckCircle2, Instagram, Send, ShieldCheck, Users } from "lucide-react";
import { useStore } from "@/context/StoreContext";

const APPLICATIONS_KEY = "mp_ambassador_applications_v1";

export default function AmbassadorRequestPage() {
  const { showToast } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [social, setSocial] = useState("");
  const [about, setAbout] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const existing = JSON.parse(window.localStorage.getItem(APPLICATIONS_KEY) || "[]");
      const normalizedEmail = email.trim().toLowerCase();
      const duplicate = existing.some(
        (application: { email?: string; status?: string }) =>
          application.email?.toLowerCase() === normalizedEmail &&
          application.status === "Pending"
      );
      if (duplicate) {
        showToast("You already have a pending application with this email.", "info");
        return;
      }
      const application = {
        id: `AMB-${Date.now()}`,
        name: name.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        social: social.trim(),
        about: about.trim(),
        submittedAt: new Date().toISOString(),
        status: "Pending",
      };
      window.localStorage.setItem(APPLICATIONS_KEY, JSON.stringify([application, ...existing]));
      setSubmitted(true);
      showToast("Your Ambassador application has been sent to the Manufacturer Portal.");
    } catch {
      showToast("Unable to save your application. Please try again.", "error");
    }
  }

  return (
    <main className="min-h-screen bg-surface text-on-surface">
      <section className="relative overflow-hidden bg-gradient-to-br from-primary via-secondary to-primary text-on-primary border-b-4 border-tertiary border-gold-frame">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-5 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-full bg-gold-shimmer text-on-tertiary inline-flex items-center justify-center shadow-sm">
              <Camera className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-headline text-xl font-semibold">Mindful Photography</span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-tertiary text-on-primary font-label text-sm font-semibold hover:bg-white/10">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Store
          </Link>
        </div>
        <div className="max-w-7xl mx-auto px-4 md:px-8 pt-10 pb-14 md:pt-14 md:pb-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-tertiary bg-white/10 px-3 py-1.5 text-xs font-semibold">
            <Users className="w-4 h-4" aria-hidden="true" /> Partner with our studio
          </span>
          <h1 className="mt-5 max-w-3xl font-headline text-4xl md:text-5xl lg:text-6xl font-semibold leading-tight">
            Become a Mindful Photography Ambassador.
          </h1>
          <p className="mt-5 max-w-2xl text-base md:text-lg leading-relaxed text-on-primary/85">
            Share meaningful photo albums, frames and keepsakes with your community.
            Tell us a little about yourself and our team will review your application.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        <aside className="lg:col-span-5 flex flex-col gap-5">
          <div className="bg-surface-container-lowest rounded-xl border-4 border-tertiary border-gold-frame p-6 md:p-7 shadow-sm">
            <h2 className="font-headline text-2xl font-semibold text-primary">Your journey starts here</h2>
            <p className="mt-2 text-sm leading-relaxed text-on-surface-variant">
              We welcome people who enjoy connecting others with thoughtful ways to preserve memories.
            </p>
            <ol className="mt-6 flex flex-col gap-5">
              {[
                ["01", "Submit your details", "Tell us about yourself and the community you can reach."],
                ["02", "Application review", "The manufacturer team reviews your request."],
                ["03", "Approval and next steps", "If approved, you can proceed to Ambassador Portal access."],
              ].map(([number, title, description]) => (
                <li key={number} className="flex gap-4">
                  <span className="w-10 h-10 shrink-0 rounded-full bg-primary-container text-primary font-headline font-semibold inline-flex items-center justify-center">{number}</span>
                  <div>
                    <h3 className="font-semibold text-primary">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-on-surface-variant">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-xl border border-outline-variant bg-primary-container/50 p-5 flex gap-3">
            <ShieldCheck className="w-5 h-5 shrink-0 text-primary mt-0.5" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-on-surface-variant">
              Your application is shared with the Manufacturer Portal on this browser for review. This is a frontend demonstration and does not yet use a live server.
            </p>
          </div>
        </aside>

        <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
          <div className="px-6 py-5 md:px-8 border-b border-outline-variant bg-surface-container-low">
            <p className="font-label text-xs font-semibold uppercase tracking-wider text-secondary">Ambassador Program</p>
            <h2 className="mt-1 font-headline text-2xl md:text-3xl font-semibold text-primary">Application Form</h2>
            <p className="mt-1 text-sm text-on-surface-variant">Fields marked with * are required.</p>
          </div>

          <div className="p-6 md:p-8">
            {submitted ? (
              <div role="status" className="py-8 flex flex-col items-center text-center">
                <span className="w-16 h-16 rounded-full bg-primary-container text-primary inline-flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-headline text-2xl font-semibold text-primary">Application submitted</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-on-surface-variant">
                  Thank you, {name}. Your request is now listed in the Manufacturer Portal under Ambassador Applications with a Pending status.
                </p>
                <Link href="/" className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-on-primary hover:bg-secondary">
                  Return to Store <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <label className="flex flex-col gap-2">
                    <span className="font-label text-sm font-semibold text-primary">Full name *</span>
                    <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter your full name" className="w-full rounded-md border border-outline-variant bg-surface px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/70 outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
                  </label>
                  <label className="flex flex-col gap-2">
                    <span className="font-label text-sm font-semibold text-primary">Phone number *</span>
                    <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className="w-full rounded-md border border-outline-variant bg-surface px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/70 outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
                  </label>
                </div>
                <label className="flex flex-col gap-2">
                  <span className="font-label text-sm font-semibold text-primary">Email address *</span>
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-md border border-outline-variant bg-surface px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/70 outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
                </label>
                <label className="flex flex-col gap-2">
                  <span className="font-label text-sm font-semibold text-primary flex items-center gap-2"><Instagram className="w-4 h-4" aria-hidden="true" /> Instagram / Portfolio URL *</span>
                  <input required value={social} onChange={(e) => setSocial(e.target.value)} placeholder="@yourprofile or https://..." className="w-full rounded-md border border-outline-variant bg-surface px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/70 outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
                </label>
                <label className="flex flex-col gap-2">
                  <span className="font-label text-sm font-semibold text-primary">Tell us about your community *</span>
                  <textarea required minLength={20} rows={5} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="Share your interests, audience or community, and why you would like to become an ambassador..." className="w-full resize-y rounded-md border border-outline-variant bg-surface px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/70 outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
                  <span className="text-xs text-on-surface-variant">Please write at least 20 characters.</span>
                </label>
                <button type="submit" className="mt-1 inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-secondary">
                  <Send className="w-4 h-4" aria-hidden="true" /> Submit Application
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
