"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Camera, ShieldCheck } from "lucide-react";

export default function AmbassadorAuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("Ambassador authentication is not connected yet. Approved-account verification will be enabled when the backend is implemented.");
  }

  return (
    <main className="flex-1 w-full max-w-xl mx-auto px-4 py-12">
      <Link href="/ambassador" className="inline-flex items-center gap-2 text-sm font-semibold text-secondary hover:text-primary">
        <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to Ambassador Portal
      </Link>
      <div className="mb-7 mt-8 text-center">
        <span className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary-container text-primary">
          <Camera className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="font-label text-xs font-semibold uppercase tracking-wider text-secondary">Ambassador Access</p>
        <h1 className="mt-1 font-headline text-3xl font-semibold text-primary sm:text-4xl">Welcome, Ambassador</h1>
        <p className="mt-2 text-sm text-on-surface-variant">Sign in to manage your referrals, orders and commissions.</p>
      </div>
      <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-6 shadow-sm sm:p-8">
        <h2 className="font-headline text-2xl font-semibold text-primary">Ambassador Sign In</h2>
        <p className="mt-1 text-sm text-on-surface-variant">Only approved ambassadors can access this portal.</p>
        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-semibold text-primary">Email Address</span>
            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" placeholder="you@example.com" className="rounded-md border border-outline-variant bg-surface px-3.5 py-3 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-xs font-semibold text-primary">Password</span>
            <input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder="Enter your password" className="rounded-md border border-outline-variant bg-surface px-3.5 py-3 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary" />
          </label>
          <button type="submit" className="mt-1 rounded-full bg-primary px-6 py-3 font-label text-sm font-semibold text-on-primary transition-colors hover:bg-secondary">Sign In</button>
        </form>
        {notice && <p role="status" className="mt-4 rounded-lg border border-outline-variant bg-primary-container/40 p-3 text-xs font-medium text-primary">{notice}</p>}
        <div className="mt-6 flex items-center justify-center gap-2 border-t border-outline-variant pt-4 text-xs text-on-surface-variant">
          <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span>Separate ambassador access. Authentication is a frontend placeholder for now.</span>
        </div>
        <p className="mt-5 text-center text-sm text-on-surface-variant">
          Not an ambassador yet?{" "}
          <Link href="/ambassador/request" className="font-semibold text-secondary underline underline-offset-2 hover:text-primary">Apply here</Link>
        </p>
      </section>
    </main>
  );
}
