import React from "react";
import Link from "next/link";
import { PhoneCall, Mail, ShieldCheck, ExternalLink, HelpCircle } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { APP_CONFIG, ROLE_PORTALS } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t-2 border-slate-200 bg-secondary text-slate-200 pt-14 pb-32 md:pb-14">
      <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Senior Helpline Callout Strip */}
        <div className="mb-12 p-6 sm:p-7 rounded-2xl bg-white/10 border border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-sm font-extrabold text-amber-300 uppercase tracking-wide">
              Need Help Booking? Talk to a Real Person
            </p>
            <p className="text-base sm:text-lg font-bold text-white leading-relaxed">
              Call our Wheelchair Support Helpline: {APP_CONFIG.supportPhone}
            </p>
          </div>
          <div className="flex flex-wrap gap-3.5 shrink-0">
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

        {/* Expanded Navigation & Information Columns with Generous Breathing Space */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 pb-12 border-b border-slate-700/70">
          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
              Quick Links
            </h4>
            <ul className="space-y-3.5 text-sm sm:text-base font-medium text-slate-200 leading-relaxed">
              <li>
                <Link href="/" className="inline-block py-0.5 hover:text-white hover:underline">
                  Home Storefront
                </Link>
              </li>
              <li>
                <Link href="/find-repairs" className="inline-block py-0.5 hover:text-white hover:underline">
                  Find Repair Technicians
                </Link>
              </li>
              <li>
                <Link href="/book-repair" className="inline-block py-0.5 hover:text-white hover:underline">
                  Book a Repair Step-by-Step
                </Link>
              </li>
              <li>
                <Link href="/temporary-support" className="inline-block py-0.5 hover:text-white hover:underline">
                  Borrow a Temporary Wheelchair
                </Link>
              </li>
              <li>
                <Link href="/faq" className="inline-block py-0.5 hover:text-white hover:underline">
                  Help Center &amp; FAQs
                </Link>
              </li>
            </ul>
          </div>

          {/* All Account Portals */}
          <div className="space-y-4">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
              All Account Portals
            </h4>
            <ul className="space-y-3.5 text-sm sm:text-base font-medium text-slate-200 leading-relaxed">
              {ROLE_PORTALS.map((portal) => (
                <li key={portal.role}>
                  <Link href={portal.href} className="inline-block py-0.5 hover:text-white hover:underline">
                    {portal.title}
                  </Link>
                </li>
              ))}
              <li className="pt-1">
                <Link
                  href="/register"
                  className="font-bold text-amber-300 hover:underline inline-flex items-center gap-1.5 py-0.5"
                >
                  <span>Create New Account</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Accessibility */}
          <div className="space-y-4">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
              Policies &amp; Accessibility
            </h4>
            <ul className="space-y-3.5 text-sm sm:text-base font-medium text-slate-200 leading-relaxed">
              <li>
                <Link href="/accessibility" className="inline-block py-0.5 hover:text-white hover:underline">
                  Accessibility Statement
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="inline-block py-0.5 hover:text-white hover:underline">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="inline-block py-0.5 hover:text-white hover:underline">
                  Terms of Service
                </Link>
              </li>
            </ul>
            <div className="pt-2 flex items-start gap-2.5 text-sm text-slate-200 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-emerald-400 mt-1 shrink-0" />
              <div className="space-y-0.5">
                <p className="font-bold text-white">Senior &amp; Disability Friendly</p>
                <p className="text-slate-300">High contrast • Large &amp; Larger text</p>
              </div>
            </div>
          </div>

          {/* Contact & Support */}
          <div className="space-y-4">
            <h4 className="text-sm font-extrabold uppercase tracking-wider text-amber-300">
              Contact &amp; Support
            </h4>
            <div className="space-y-4 text-sm sm:text-base text-slate-200 leading-relaxed">
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-amber-300 mt-1 shrink-0" />
                <div className="space-y-0.5">
                  <p className="font-bold text-white">Support Email</p>
                  <a
                    href={`mailto:${APP_CONFIG.supportEmail}`}
                    className="inline-block text-slate-200 hover:text-white underline break-all"
                  >
                    {APP_CONFIG.supportEmail}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <PhoneCall className="w-4 h-4 text-amber-300 mt-1 shrink-0" />
                <div className="space-y-0.5">
                  <p className="font-bold text-white">Toll-Free Helpline</p>
                  <a
                    href={`tel:${APP_CONFIG.supportPhone.replace(/[^+\d]/g, "")}`}
                    className="inline-block text-slate-200 hover:text-white underline"
                  >
                    {APP_CONFIG.supportPhone}
                  </a>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed pt-1">
                Doorstep wheelchair repairs and temporary hospital loaner wheelchairs, built to be
                clear and easy for everyone.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Brand Logo & Legal Row */}
        <div className="pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="bg-white/10 inline-block p-3 rounded-2xl border border-white/10 shrink-0">
              <Logo size="md" href="/" inverted={true} showTagline={true} taglineVariant="possibilities" />
            </div>
            <p className="text-sm text-slate-200 font-semibold leading-relaxed">
              &ldquo;{APP_CONFIG.tagline}&rdquo;
            </p>
          </div>

          <div className="flex flex-col sm:items-end gap-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
            <p>© {new Date().getFullYear()} RepairLink. All rights reserved.</p>
            <p>Verified Wheelchair Repair &amp; Hospital Loaner Network</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
