"use client";

import React from "react";
import Link from "next/link";
import { Star, Clock, MapPin, ShieldCheck, ArrowRight, Wrench } from "lucide-react";
import { MOCK_PROVIDERS } from "@/lib/data/providers";
import { Button } from "@/components/ui/button";

export function NearbyTechniciansShelf() {
  return (
    <section className="py-8 sm:py-10 bg-white border-b border-slate-200">
      <div className="container mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="inline-block px-2.5 py-1 rounded-lg bg-primary-light text-primary text-xs font-extrabold uppercase tracking-wide mb-1.5">
              Fast Doorstep Dispatch
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-secondary tracking-tight">
              Nearest Verified Technicians Ready Now
            </h2>
            <p className="text-sm sm:text-base text-slate-700 mt-0.5">
              Compare prices and arrival times upfront. Tap &ldquo;Book Now&rdquo; to schedule.
            </p>
          </div>

          <Link
            href="/find-repairs"
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-primary hover:underline shrink-0"
          >
            <span>See All &amp; Filter</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Zepto / Blinkit Product Card Shelf */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MOCK_PROVIDERS.map((prov) => (
            <div
              key={prov.id}
              className="rounded-2xl border-2 border-slate-200 hover:border-primary/60 bg-white p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-subtle hover:shadow-card transition-all"
            >
              <div className="space-y-3">
                {/* Top Quick-Commerce ETA & Rating Strip */}
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-100 text-amber-950 text-xs font-extrabold">
                    <Clock className="w-3.5 h-3.5 text-amber-800" />
                    {prov.estimatedResponseTime}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-emerald-900">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    {prov.rating} ({prov.reviewCount})
                  </span>
                </div>

                {/* Title & Verified Badge */}
                <div>
                  <h3 className="text-base font-extrabold text-secondary leading-snug">
                    {prov.businessName}
                  </h3>
                  <p className="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">
                    Lead Tech: {prov.name}
                  </p>
                </div>

                {/* Location & Verified */}
                <div className="space-y-1 text-xs sm:text-sm text-slate-700">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <MapPin className="w-4 h-4 text-primary shrink-0" />
                    <span className="truncate">
                      {prov.location.neighborhood} • {prov.distanceKm} km away
                    </span>
                  </div>
                  {prov.isVerified && (
                    <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>ID &amp; Skill Verified</span>
                    </div>
                  )}
                </div>

                {/* Supported Chips */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {prov.servicesOffered.slice(0, 3).map((srv) => (
                    <span
                      key={srv}
                      className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 text-xs font-semibold"
                    >
                      {srv}
                    </span>
                  ))}
                </div>
              </div>

              {/* Price + Blinkit-style Action Buttons */}
              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold text-slate-600">Inspection from</span>
                  <span className="text-lg font-black text-secondary">
                    ₹{prov.startingPriceInr}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    asChild
                    className="h-10 text-xs font-bold border-slate-300 text-secondary"
                  >
                    <Link href={`/providers/${prov.id}`}>View Details</Link>
                  </Button>
                  <Button
                    size="sm"
                    asChild
                    className="h-10 text-xs font-extrabold bg-primary hover:bg-primary-hover text-white"
                  >
                    <Link href={`/book-repair?providerId=${prov.id}`}>
                      <Wrench className="w-3.5 h-3.5 mr-1" />
                      Book Now
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
