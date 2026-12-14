"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { HeartHandshake, Building2, CheckCircle2, ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTemporarySupport } from "@/context/temporary-support-context";
import { RequestTemporarySupportModal } from "@/components/temporary-support/request-modal";
import { InventoryWheelchair } from "@/lib/supabase/types";

export function TemporaryMobilitySpotlight() {
  const { inventory } = useTemporarySupport();
  const [selectedWheelchair, setSelectedWheelchair] = useState<InventoryWheelchair | null>(null);

  const availablePreview = inventory
    .filter((w) => w.availability_status === "available")
    .slice(0, 4);

  return (
    <section id="temporary-support" className="py-8 sm:py-10 bg-background border-b border-slate-200">
      <div className="container mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-950 text-xs font-extrabold uppercase tracking-wide mb-1.5">
              <HeartHandshake className="w-3.5 h-3.5 text-primary" />
              Temporary Loaner Wheelchairs
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-secondary tracking-tight">
              Borrow a Wheelchair While Yours Is Under Repair
            </h2>
            <p className="text-sm sm:text-base text-slate-700 mt-0.5">
              Sanitized wheelchairs available right now from partner hospitals &amp; NGOs.
            </p>
          </div>

          <Link
            href="/temporary-support"
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-primary hover:underline shrink-0"
          >
            <span>Browse All {inventory.length} Chairs</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Zepto-style Inventory Shelf */}
        {availablePreview.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {availablePreview.map((wc) => (
              <div
                key={wc.id}
                className="rounded-2xl border-2 border-slate-200 hover:border-primary/60 bg-white overflow-hidden flex flex-col justify-between shadow-subtle hover:shadow-card transition-all"
              >
                <div>
                  <div className="relative h-40 w-full bg-slate-100">
                    <Image
                      src={wc.image_url}
                      alt={wc.model_name}
                      fill
                      unoptimized={wc.image_url.startsWith("data:")}
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-xs font-extrabold">
                      {wc.deposit_amount === 0 ? "FREE Deposit" : `₹${wc.deposit_amount} Refundable`}
                    </span>
                  </div>

                  <div className="p-4 space-y-2">
                    <span className="inline-block text-xs font-bold text-primary bg-primary-light px-2 py-0.5 rounded-md">
                      {wc.wheelchair_type}
                    </span>
                    <h3 className="text-base font-extrabold text-secondary leading-snug line-clamp-2">
                      {wc.model_name}
                    </h3>
                    <div className="flex items-start gap-1.5 text-xs sm:text-sm text-slate-700 font-medium">
                      <Building2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{wc.institution_name}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-600">
                      Seat {wc.seat_width_cm} cm • Up to {wc.weight_capacity_kg} kg •{" "}
                      <span className="capitalize">{wc.manual_or_powered}</span>
                    </p>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <Button
                    size="sm"
                    onClick={() => setSelectedWheelchair(wc)}
                    className="w-full h-11 text-sm font-extrabold bg-primary hover:bg-primary-hover text-white"
                  >
                    <span>Request This Chair</span>
                    <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center rounded-2xl bg-white border-2 border-slate-200 space-y-3">
            <HeartHandshake className="w-10 h-10 text-primary mx-auto" />
            <h3 className="text-lg font-extrabold text-secondary">
              No Loaner Wheelchairs Listed Yet (0 Available)
            </h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Partner hospitals and NGOs can add wheelchairs to the loan pool from the Institution
              Portal.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              <Button asChild size="default" className="h-11 font-bold">
                <Link href="/temporary-support">Open Loaner Catalog</Link>
              </Button>
              <Button asChild variant="outline" size="default" className="h-11 font-bold">
                <Link href="/register?role=institution">Add Chairs as Hospital / NGO</Link>
              </Button>
            </div>
          </div>
        )}

        {/* Simple reassurance footer note */}
        <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 text-sm text-slate-700 font-medium">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5 sm:mt-0" />
            <span>
              <strong>Hospital Safety Check:</strong> Partner clinicians match seat size to your
              comfort before handover. Zero security deposit with an active repair ticket.
            </span>
          </div>
          <Button variant="outline" size="sm" asChild className="h-10 font-bold shrink-0">
            <Link href="/temporary-support">See Partner Hospitals</Link>
          </Button>
        </div>
      </div>

      <RequestTemporarySupportModal
        isOpen={!!selectedWheelchair}
        onClose={() => setSelectedWheelchair(null)}
        wheelchair={selectedWheelchair}
      />
    </section>
  );
}
