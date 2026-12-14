"use client";

import React from "react";
import { Users, Wrench, Building2, Shield, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/auth-context";
import { UserRole } from "@/lib/supabase/types";

const PORTAL_CARDS: {
  role: UserRole;
  title: string;
  desc: string;
  cta: string;
  icon: React.ElementType;
}[] = [
  {
    role: "user",
    title: "Wheelchair User / Family",
    desc: "Book repairs, view price quotes, check your wheelchair details, and borrow loaner chairs.",
    cta: "Open User Account",
    icon: Users,
  },
  {
    role: "provider",
    title: "Repair Technician",
    desc: "Accept nearby repair tickets, send itemized price quotes, and update repair progress.",
    cta: "Open Technician Desk",
    icon: Wrench,
  },
  {
    role: "institution",
    title: "Hospital / Rehab / NGO",
    desc: "Manage loaner wheelchair stock, approve patient requests, and track returns.",
    cta: "Open Hospital Desk",
    icon: Building2,
  },
  {
    role: "admin",
    title: "Platform Admin",
    desc: "Verify new technicians and hospitals, monitor repairs, and manage repair categories.",
    cta: "Open Admin Center",
    icon: Shield,
  },
];

export function WhoWeServe() {
  const { switchDemoRole } = useAuth();

  return (
    <section id="who-we-serve" className="py-8 sm:py-10 bg-background border-b border-slate-200">
      <div className="container mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 space-y-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-secondary tracking-tight">
            All Account Portals — Open Any Role in 1 Tap
          </h2>
          <p className="text-sm sm:text-base text-slate-700 mt-0.5">
            Nothing is hidden. Choose your role below to go straight to that dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PORTAL_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.role}
                className="rounded-2xl border-2 border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 shadow-subtle"
              >
                <div className="space-y-2.5">
                  <div className="w-11 h-11 rounded-xl bg-primary-light text-primary flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-base font-extrabold text-secondary">{card.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{card.desc}</p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => switchDemoRole(card.role)}
                  className="w-full h-11 text-sm font-extrabold border-2 border-secondary/25 text-secondary hover:border-primary hover:text-primary justify-between"
                >
                  <span>{card.cta}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
