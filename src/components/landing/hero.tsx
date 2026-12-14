"use client";

import React from "react";
import Link from "next/link";
import {
  Wrench,
  HeartHandshake,
  PhoneCall,
  Clock,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  MapPin,
  FileSearch,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { APP_CONFIG } from "@/lib/constants";
import { useAccessibility } from "@/context/accessibility-context";
import { useRepairs, STATUS_CONFIG } from "@/context/repair-context";

export function Hero() {
  const { locality } = useAccessibility();
  const { activeRequest } = useRepairs();

  return (
    <section className="bg-white border-b border-slate-200 py-6 sm:py-8">
      <div className="container mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 space-y-5">
        {/* Blinkit-style Bright Top Delivery/Service Strip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-amber-50 border border-amber-300">
          <div className="flex items-center gap-2.5 text-secondary">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-300 text-amber-950 text-xs font-extrabold uppercase tracking-wide shrink-0">
              <Clock className="w-3.5 h-3.5" />
              Fast Response
            </span>
            <p className="text-sm sm:text-base font-bold">
              Doorstep wheelchair technicians &amp; hospital loaners in{" "}
              <span className="underline decoration-amber-500 decoration-2">{locality}</span>
            </p>
          </div>

          <a
            href={`tel:${APP_CONFIG.supportPhone.replace(/[^+\d]/g, "")}`}
            className="inline-flex items-center gap-2 text-sm font-extrabold text-primary hover:underline shrink-0"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Need help? Call {APP_CONFIG.supportPhone}</span>
          </a>
        </div>

        {/* Live Active Ticket Shortcut Banner (Never hidden in sub-menus!) */}
        {activeRequest && (
          <div className="p-4 rounded-2xl bg-primary-light border border-primary/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
                <FileSearch className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wide text-primary">
                  Your Ongoing Repair • Ticket #{activeRequest.ticket_number}
                </p>
                <p className="text-sm sm:text-base font-bold text-secondary">
                  {activeRequest.issue_category} ({activeRequest.wheelchair_summary.model}) —{" "}
                  <span className="text-primary">
                    {STATUS_CONFIG[activeRequest.status]?.label || "Active"}
                  </span>
                </p>
              </div>
            </div>

            <Button asChild size="default" className="font-bold h-11 px-5 shrink-0">
              <Link href={`/repairs/${activeRequest.ticket_number}`}>
                <span>Track Repair Live</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Link>
            </Button>
          </div>
        )}

        {/* Two Big Unmistakable Quick-Commerce Hero Banners */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Primary Banner: Fix Wheelchair Fast */}
          <div className="lg:col-span-7 rounded-2xl bg-amber-100/70 border-2 border-amber-300 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-amber-300 text-xs font-extrabold text-secondary">
                <Wrench className="w-3.5 h-3.5 text-primary" />
                <span>Manual &amp; Electric Wheelchairs</span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black text-secondary tracking-tight leading-tight">
                Wheelchair Broken?
                <br />
                Get a Verified Technician at Your Door.
              </h1>

              <p className="text-base text-slate-800 leading-relaxed max-w-xl">
                Pick what&apos;s wrong, see the exact price quote before work starts, and get fixed
                at home or at a nearby workshop.
              </p>

              <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm font-bold text-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  Upfront digital quote
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  Price approved by you first
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  No hidden charges
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                asChild
                size="lg"
                className="h-14 px-6 text-base font-extrabold bg-primary hover:bg-primary-hover text-white rounded-xl shadow-card"
              >
                <Link href="/book-repair">
                  <Wrench className="w-5 h-5 mr-2" />
                  <span>Book a Repair Now</span>
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-14 px-6 text-base font-extrabold bg-white border-2 border-secondary/30 text-secondary hover:bg-slate-50 rounded-xl"
              >
                <Link href="/find-repairs">
                  <MapPin className="w-5 h-5 mr-2 text-primary" />
                  <span>See Nearby Technicians</span>
                </Link>
              </Button>
            </div>
          </div>

          {/* Secondary Banner: Borrow a Loaner Wheelchair */}
          <div className="lg:col-span-5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-emerald-300 text-xs font-extrabold text-emerald-900">
                <HeartHandshake className="w-3.5 h-3.5 text-primary" />
                <span>Zero-Downtime Loaner Pool</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-black text-secondary tracking-tight leading-tight">
                Need a Wheelchair While Yours Is Being Fixed?
              </h2>

              <p className="text-base text-slate-800 leading-relaxed">
                Borrow a clean, hospital-checked manual or electric wheelchair from AIIMS, ISIC, and
                trusted NGOs near you.
              </p>

              <div className="space-y-1.5 pt-1 text-sm font-bold text-emerald-950">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  <span>Free deposit with an active repair ticket</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
                  <span>Hospital pickup or doorstep delivery</span>
                </div>
              </div>
            </div>

            <Button
              asChild
              size="lg"
              className="h-14 px-6 text-base font-extrabold bg-secondary hover:bg-secondary-600 text-white rounded-xl shadow-card w-full"
            >
              <Link href="/temporary-support">
                <HeartHandshake className="w-5 h-5 mr-2 text-amber-300" />
                <span>Borrow a Loaner Chair</span>
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
