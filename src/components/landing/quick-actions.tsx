"use client";

import React from "react";
import Link from "next/link";
import {
  Disc,
  OctagonAlert,
  Zap,
  BatteryCharging,
  Armchair,
  Hammer,
  ShieldCheck,
  HelpCircle,
  Clock,
  ArrowRight,
} from "lucide-react";
import { PROBLEM_CATEGORIES } from "@/lib/data/providers";

const ICON_MAP: Record<string, React.ElementType> = {
  Disc,
  OctagonAlert,
  Zap,
  BatteryCharging,
  Armchair,
  Hammer,
  ShieldCheck,
  HelpCircle,
};

const TILE_ACCENTS: Record<string, string> = {
  wheel_damage: "bg-emerald-50 text-emerald-800 border-emerald-200",
  brake_malfunction: "bg-amber-50 text-amber-800 border-amber-200",
  motor_electrical: "bg-sky-50 text-sky-800 border-sky-200",
  battery_issue: "bg-purple-50 text-purple-800 border-purple-200",
  seat_cushion: "bg-teal-50 text-teal-800 border-teal-200",
  frame_damage: "bg-rose-50 text-rose-800 border-rose-200",
  general_servicing: "bg-blue-50 text-blue-800 border-blue-200",
  other: "bg-slate-100 text-slate-800 border-slate-200",
};

export function QuickActions() {
  return (
    <section className="py-8 sm:py-10 bg-background border-b border-slate-200">
      <div className="container mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-secondary tracking-tight">
              What&apos;s Wrong With Your Wheelchair?
            </h2>
            <p className="text-sm sm:text-base text-slate-700 mt-0.5">
              Tap a problem below to immediately see technicians who can fix it.
            </p>
          </div>

          <Link
            href="/find-repairs"
            className="inline-flex items-center gap-1.5 text-sm font-extrabold text-primary hover:underline shrink-0"
          >
            <span>View All Technicians</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Blinkit-style 8-Tile Category Grid (Big, High-Contrast, Easy to Tap) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3.5 sm:gap-4">
          {PROBLEM_CATEGORIES.map((cat) => {
            const Icon = ICON_MAP[cat.iconName] || HelpCircle;
            const iconStyle = TILE_ACCENTS[cat.id] || TILE_ACCENTS.other;

            return (
              <Link
                key={cat.id}
                href={`/find-repairs?category=${encodeURIComponent(cat.name)}`}
                className="group rounded-2xl bg-white border-2 border-slate-200 hover:border-primary p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-subtle hover:shadow-card transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${iconStyle}`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 text-secondary text-xs font-bold">
                    <Clock className="w-3 h-3 text-primary" />
                    {cat.estimatedTriage}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-extrabold text-secondary group-hover:text-primary transition-colors">
                    {cat.shortName}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-snug">
                    {cat.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs sm:text-sm font-extrabold text-primary">
                  <span>Find Technician</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
