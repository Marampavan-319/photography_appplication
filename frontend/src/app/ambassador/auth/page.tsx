"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export default function AmbassadorAuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(
      "Ambassador authentication is not connected yet. Approved-account verification will be enabled when the backend is implemented."
    );
  }

  return (
    <main className="flex-1 w-full max-w-xl mx-auto px-4 py-12">
      <div className="mb-7 text-center">
        <p className="font-label text-xs font-semibold text-secondary uppercase tracking-wider">
          Ambassador Access
        </p>
        <h1 className="font-headline text-3xl md:text-4xl font-semibold text-primary mt-1">
          Welcome Back
        </h1>
        <p className="text-sm text-on-surface-variant mt-2">
          Sign in to manage your referrals, promotional activity and commissions.
        </p>
      </div>

      <section className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 sm:p-8">
        <div className="flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-2xl font-semibold text-primary">
              Ambassador Sign In
            </h2>
            <p className="text-sm text-on-surface-variant mt-1">
              Only approved and active ambassadors can access this portal.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-primary">
                Email Address
              </span>
              <input
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="rounded-md border border-outline-variant bg-surface px-3.5 py-3 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-xs font-semibold text-primary">
                Password
              </span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="rounded-md border border-outline-variant bg-surface px-3.5 py-3 text-sm text-on-surface focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <button
              type="submit"
              className="mt-1 py-3 px-6 rounded-full bg-primary text-on-primary font-label text-sm font-semibold hover:bg-secondary transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </form>

          {notice && (
            <div
              role="status"
              className="p-3 rounded-lg bg-primary-container/35 border border-outline-variant text-primary text-xs font-semibold"
            >
              {notice}
            </div>
          )}

          <p className="text-center text-sm text-on-surface-variant pt-1">
            Not an ambassador yet?{" "}
            <Link
              href="/ambassador/request"
              className="font-semibold text-secondary hover:text-primary underline underline-offset-2"
            >
              Apply here
            </Link>
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-outline-variant flex items-center justify-center gap-2 text-xs text-on-surface-variant">
          <ShieldCheck className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
          <span>Separate ambassador access. Authentication will be connected when the backend is implemented.</span>
        </div>
      </section>
    </main>
  );
}
