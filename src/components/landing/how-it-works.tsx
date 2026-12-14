"use client";

import React from "react";
import Link from "next/link";
import { Wrench, FileText, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const SIMPLE_STEPS = [
  {
    num: "1",
    title: "Choose What Broke",
    desc: "Tap the issue (like wheel, brake, or battery) or call our toll-free helpline. No long forms.",
    icon: FileText,
  },
  {
    num: "2",
    title: "See Exact Price Before Work",
    desc: "A verified technician sends a clear price list. Work only starts after you tap Approve.",
    icon: Wrench,
  },
  {
    num: "3",
    title: "Get Fixed & Stay Mobile",
    desc: "Technician repairs at your door — or borrow a clean hospital wheelchair if it takes longer.",
    icon: CheckCircle2,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-8 sm:py-10 bg-white border-b border-slate-200">
      <div className="container mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-secondary tracking-tight">
              How RepairLink Works in 3 Easy Steps
            </h2>
            <p className="text-sm sm:text-base text-slate-700 mt-0.5">
              Clear steps, upfront pricing, and human support whenever you need it.
            </p>
          </div>
          <Button asChild size="default" className="font-extrabold h-11 px-5 shrink-0">
            <Link href="/book-repair">
              <span>Start Step 1 Now</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SIMPLE_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-5 sm:p-6 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-full bg-primary text-white text-lg font-black flex items-center justify-center">
                    {step.num}
                  </span>
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-extrabold text-secondary">{step.title}</h3>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
