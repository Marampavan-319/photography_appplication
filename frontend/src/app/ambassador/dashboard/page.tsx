"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut, ShieldCheck, UserRound } from "lucide-react";

type AmbassadorSession = {
  email: string;
  name: string;
  signedInAt: string;
};

export default function AmbassadorDashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<AmbassadorSession | null>(null);
  const [ready, setReady] = useState(false);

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

  if (!ready || !session) {
    return (
      <main className="min-h-[60vh] flex items-center justify-center px-4">
        <p className="text-sm text-on-surface-variant">Opening your Ambassador workspace...</p>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] w-full max-w-5xl mx-auto px-4 py-10">
      <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-container px-3 py-1 text-xs font-semibold text-primary">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Demo Ambassador Session
            </span>
            <h1 className="mt-4 font-headline text-3xl sm:text-4xl font-semibold text-primary">
              Welcome, {session.name}
            </h1>
            <p className="mt-2 text-sm text-on-surface-variant">
              You are signed in to the Ambassador workspace.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant px-5 py-2.5 text-sm font-semibold text-primary hover:bg-primary-container"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign Out
          </button>
        </div>

        <div className="mt-8 rounded-xl border border-outline-variant bg-surface p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-container text-primary">
              <UserRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">Signed-in account</p>
              <p className="mt-1 text-sm font-semibold text-primary">{session.email}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-xl border border-dashed border-outline-variant p-6 text-center">
          <h2 className="font-headline text-xl font-semibold text-primary">
            Your workspace is ready
          </h2>
          <p className="mt-2 text-sm text-on-surface-variant max-w-xl mx-auto">
            Referral links, referred orders and commission information will appear here when those features are connected. No sample figures or customer records are displayed.
          </p>
        </div>

        <p className="mt-6 text-xs text-on-surface-variant text-center">
          Frontend demonstration only. This browser-side session is not secure and is not connected to the Manufacturer approval workflow.
        </p>
        <div className="mt-4 text-center">
          <Link href="/ambassador" className="text-sm font-semibold text-secondary underline underline-offset-4">
            Back to Ambassador Program
          </Link>
        </div>
      </section>
    </main>
  );
}
