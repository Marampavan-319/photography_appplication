"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Camera, CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export default function AmbassadorRequestPage() {
  const { showToast } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [social, setSocial] = useState("");
  const [about, setAbout] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    showToast("Ambassador application submitted for review.");
  }

  return (
    <main className="min-h-screen bg-surface text-on-surface">
      <header className="border-b border-outline-variant bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-on-primary">
              <Camera className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-headline text-lg font-semibold text-primary">
              Mindful Photography
            </span>
          </Link>
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-secondary">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Store
          </Link>
        </div>
      </header>

      <section className="mx-auto grid max-w-5xl grid-cols-1 gap-10 px-5 py-12 lg:grid-cols-2 lg:items-start lg:py-16">
        <div className="pt-2">
          <span className="inline-flex rounded-full border border-tertiary bg-primary-container px-3 py-1 text-xs font-semibold text-primary">
            Partner with our studio
          </span>
          <h1 className="mt-5 font-headline text-4xl font-semibold leading-tight text-primary md:text-5xl">
            Apply to become a Mindful Photography Ambassador.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-on-surface-variant">
            Share our albums, frames and photo keepsakes with your community.
            Submit your details and our partner team can review your application.
          </p>
          <div className="mt-8 rounded-2xl border border-outline-variant bg-white p-5">
            <p className="font-title text-lg font-semibold text-primary">What happens next?</p>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-on-surface-variant">
              <li>Send us your application details.</li>
              <li>Our team reviews your profile and community presence.</li>
              <li>Approved partners receive access to the Ambassador Portal.</li>
            </ol>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5 rounded-2xl border border-outline-variant bg-white p-6 shadow-[0_16px_40px_rgba(0,0,0,0.08)] sm:p-8">
          <div>
            <h2 className="font-headline text-2xl font-semibold text-primary">Ambassador application</h2>
            <p className="mt-1 text-sm text-on-surface-variant">Complete the details below to submit your request.</p>
          </div>

          {submitted && (
            <div role="status" className="flex items-start gap-2 rounded-lg border border-tertiary bg-primary-container p-3.5 text-sm font-medium text-primary">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Your request has been received in this demo. The application is not yet saved to a live server.</span>
            </div>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-primary">Full name</span>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="rounded-lg border border-outline-variant bg-surface px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-primary">Email address</span>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="rounded-lg border border-outline-variant bg-surface px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-primary">Instagram / Portfolio URL</span>
            <input required value={social} onChange={(e) => setSocial(e.target.value)} placeholder="@yourprofile or portfolio link" className="rounded-lg border border-outline-variant bg-surface px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold text-primary">Tell us about your community</span>
            <textarea required rows={4} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="Tell us about your photography, creative or customer community..." className="resize-y rounded-lg border border-outline-variant bg-surface px-4 py-3 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary" />
          </label>

          <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-on-primary transition-colors hover:bg-secondary">
            Submit application
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      </section>
    </main>
  );
}
