"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Camera, ClipboardCheck, PackageCheck, ShieldCheck } from "lucide-react";

export default function ManufacturerLandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface/95 backdrop-blur">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-4 md:px-8 py-3">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-gold-shimmer text-on-tertiary inline-flex items-center justify-center">
              <Camera className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-headline text-lg sm:text-xl font-semibold text-primary">Mindful Photography</span>
          </Link>
          <Link href="/manufacturer/login" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-label text-sm font-semibold text-on-primary shadow-sm transition-colors hover:bg-secondary">
            Manufacturer Login <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden bg-gradient-to-br from-primary via-secondary to-primary text-on-primary border-b-4 border-tertiary border-gold-frame">
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 flex flex-col gap-5">
              <span className="self-start px-3 py-1 rounded-full bg-primary/80 border border-tertiary font-label text-xs font-semibold text-on-primary">
                Manufacturer Operations
              </span>
              <h1 className="font-headline text-4xl md:text-5xl font-semibold text-on-primary leading-tight text-balance">
                One Workspace to Manage Every Order.
              </h1>
              <p className="text-base md:text-lg text-on-primary/90 max-w-prose leading-relaxed">
                Coordinate customer orders, production stages, quality checks, dispatch, catalogue availability and Ambassador access from the Manufacturer workspace.
              </p>
              <div className="pt-2">
                <Link href="/manufacturer/login" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gold-shimmer text-on-tertiary font-label text-sm font-semibold shadow-lg hover:opacity-95">
                  Login to Manufacturer Portal <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-md rounded-t-full rounded-b-xl overflow-hidden border border-outline-variant shadow-lg bg-primary p-2">
                <img src="/images/portal_manufacturer.jpg" alt="Mindful Photography Manufacturer workspace" className="w-full h-80 object-cover rounded-t-full rounded-b-lg" />
              </div>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 md:px-8 py-14">
          <div className="max-w-3xl mx-auto text-center mb-10">
            <h2 className="font-headline text-3xl md:text-4xl font-semibold text-primary">Manufacturer Workspace</h2>
            <p className="mt-3 text-base text-on-surface-variant leading-relaxed">
              A centralized workspace for the operational activities that keep every customer order moving.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 flex flex-col gap-3 shadow-sm">
              <span className="w-11 h-11 rounded-full bg-primary-container text-primary inline-flex items-center justify-center"><PackageCheck className="w-5 h-5" aria-hidden="true" /></span>
              <h3 className="font-title text-lg font-semibold text-primary">Orders & Production</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">Review incoming orders and manage their progress through production stages.</p>
            </article>
            <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 flex flex-col gap-3 shadow-sm">
              <span className="w-11 h-11 rounded-full bg-primary-container text-primary inline-flex items-center justify-center"><ClipboardCheck className="w-5 h-5" aria-hidden="true" /></span>
              <h3 className="font-title text-lg font-semibold text-primary">Quality & Dispatch</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">Coordinate quality checks, packaging and dispatch readiness for customer orders.</p>
            </article>
            <article className="bg-surface-container-lowest rounded-xl border border-outline-variant p-6 flex flex-col gap-3 shadow-sm">
              <span className="w-11 h-11 rounded-full bg-primary-container text-primary inline-flex items-center justify-center"><ShieldCheck className="w-5 h-5" aria-hidden="true" /></span>
              <h3 className="font-title text-lg font-semibold text-primary">Partner Access</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">Review Ambassador applications and manage approved Ambassador portal access.</p>
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}
