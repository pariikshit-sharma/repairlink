import React from "react";
import Link from "next/link";
import { PhoneCall, Mail, ShieldCheck, ExternalLink, HelpCircle } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { APP_CONFIG, ROLE_PORTALS } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t-2 border-slate-200 bg-secondary text-slate-200 pt-12 pb-28 md:pb-12">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Senior Helpline Callout Strip */}
        <div className="mb-10 p-5 sm:p-6 rounded-2xl bg-white/10 border border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-extrabold text-amber-300 uppercase tracking-wide">
              Need Help Booking? Talk to a Real Person
            </p>
            <p className="text-base sm:text-lg font-bold text-white">
              Call our Wheelchair Support Helpline: {APP_CONFIG.supportPhone}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href={`tel:${APP_CONFIG.supportPhone.replace(/[^+\d]/g, "")}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white font-bold text-sm transition-colors"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Call Helpline Now</span>
            </a>
            <Link
              href="/faq"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-secondary hover:bg-slate-100 font-bold text-sm transition-colors"
            >
              <HelpCircle className="w-4 h-4 text-primary" />
              <span>Read Simple Guide &amp; FAQs</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-slate-700/70">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="bg-white/10 inline-block p-3 rounded-2xl border border-white/10">
              <Logo size="md" href="/" inverted={true} showTagline={true} taglineVariant="possibilities" />
            </div>
            <p className="text-sm text-slate-200 font-semibold">
              &ldquo;{APP_CONFIG.tagline}&rdquo;
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              Doorstep wheelchair repairs and temporary hospital loaner wheelchairs, built to be clear
              and easy for everyone.
            </p>
          </div>

          {/* All Services */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
              Quick Links
            </h4>
            <ul className="space-y-2.5 text-sm font-medium text-slate-200">
              <li>
                <Link href="/" className="hover:text-white hover:underline">
                  Home Storefront
                </Link>
              </li>
              <li>
                <Link href="/find-repairs" className="hover:text-white hover:underline">
                  Find Repair Technicians
                </Link>
              </li>
              <li>
                <Link href="/book-repair" className="hover:text-white hover:underline">
                  Book a Repair Step-by-Step
                </Link>
              </li>
              <li>
                <Link href="/temporary-support" className="hover:text-white hover:underline">
                  Borrow a Temporary Wheelchair
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white hover:underline">
                  Help Center &amp; FAQs
                </Link>
              </li>
            </ul>
          </div>

          {/* Portals */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
              All Account Portals
            </h4>
            <ul className="space-y-2.5 text-sm font-medium text-slate-200">
              {ROLE_PORTALS.map((portal) => (
                <li key={portal.role}>
                  <Link href={portal.href} className="hover:text-white hover:underline">
                    {portal.title}
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link
                  href="/register"
                  className="font-bold text-amber-300 hover:underline inline-flex items-center gap-1"
                >
                  Create New Account <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Policies */}
          <div className="space-y-3">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
              Contact &amp; Policies
            </h4>
            <div className="space-y-3 text-sm text-slate-200">
              <div className="flex items-start gap-2">
                <Mail className="w-4 h-4 text-amber-300 mt-1 shrink-0" />
                <div>
                  <p className="font-bold text-white">Support Email</p>
                  <a
                    href={`mailto:${APP_CONFIG.supportEmail}`}
                    className="text-slate-200 hover:text-white underline"
                  >
                    {APP_CONFIG.supportEmail}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 mt-1 shrink-0" />
                <div>
                  <p className="font-bold text-white">Senior &amp; Disability Friendly</p>
                  <p className="text-slate-300">High contrast • Large text toggle</p>
                </div>
              </div>
              <div className="pt-2 flex flex-col gap-1.5 text-sm">
                <Link href="/accessibility" className="hover:text-white hover:underline">
                  Accessibility Statement
                </Link>
                <Link href="/privacy" className="hover:text-white hover:underline">
                  Privacy Policy
                </Link>
                <Link href="/terms" className="hover:text-white hover:underline">
                  Terms of Service
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-slate-300">
          <p>© {new Date().getFullYear()} RepairLink. All rights reserved.</p>
          <p>Verified Wheelchair Repair &amp; Hospital Loaner Network</p>
        </div>
      </div>
    </footer>
  );
}
