"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  MapPin,
  Search,
  PhoneCall,
  LogOut,
  User,
  Wrench,
  HeartHandshake,
  Home,
  HelpCircle,
  Clock,
  Type,
  ChevronDown,
  PlusCircle,
  LayoutDashboard,
  Check,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { APP_CONFIG, ROLE_NAVIGATION_LINKS } from "@/lib/constants";
import { useAuth } from "@/context/auth-context";
import { useAccessibility } from "@/context/accessibility-context";
import { NotificationBell } from "@/components/layout/notification-bell";
import { cn } from "@/lib/utils";

const QUICK_LOCALITIES = [
  "South Extension, New Delhi",
  "Greater Kailash I, New Delhi",
  "Lajpat Nagar, New Delhi",
  "Vasant Kunj, New Delhi",
  "Hauz Khas / Green Park, New Delhi",
  "Saket, New Delhi",
  "Tis Hazari, North Delhi",
  "Okhla Phase 3, New Delhi",
];

const PUBLIC_NAV_LINKS = [
  { name: "Home", href: "/", icon: Home },
  { name: "Find Technicians", href: "/find-repairs", icon: Wrench },
  { name: "Book a Repair", href: "/book-repair", icon: PlusCircle },
  { name: "Borrow Loaner Chair", href: "/temporary-support", icon: HeartHandshake },
  { name: "My Repairs & Account", href: "/dashboard/user", icon: Clock },
  { name: "Help & FAQ", href: "/faq", icon: HelpCircle },
];

function NavbarInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentTab = searchParams?.get("tab") || "";

  const { user, isAuthenticated, signOut } = useAuth();
  const { largeText, toggleLargeText, locality, setLocality } = useAccessibility();

  const [searchQuery, setSearchQuery] = useState("");
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [customLocality, setCustomLocality] = useState(locality);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      router.push("/find-repairs");
      return;
    }
    const lower = q.toLowerCase();
    if (
      lower.includes("loan") ||
      lower.includes("borrow") ||
      lower.includes("temp") ||
      lower.includes("hospital") ||
      lower.includes("aiims") ||
      lower.includes("isic")
    ) {
      router.push(`/temporary-support?q=${encodeURIComponent(q)}`);
    } else {
      router.push(`/find-repairs?q=${encodeURIComponent(q)}`);
    }
  };

  const handleSaveLocality = (loc: string) => {
    setLocality(loc);
    setCustomLocality(loc);
    setLocationDialogOpen(false);
  };

  const roleNavLinks =
    isAuthenticated && user
      ? ROLE_NAVIGATION_LINKS[user.role]
      : null;

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-subtle">
      {/* Row 1: Blinkit / Zepto Style Quick-Commerce Top Bar */}
      <div className="container mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap lg:flex-nowrap items-center justify-between gap-3 py-2.5 lg:h-20">
          {/* Left: Brand Logo + Blinkit-style Service ETA & Location */}
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            <Logo size="md" showTagline={false} />

            <button
              type="button"
              onClick={() => {
                setCustomLocality(locality);
                setLocationDialogOpen(true);
              }}
              className="flex items-center gap-2 text-left px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100/90 border border-amber-300/80 transition-colors min-h-[44px]"
              aria-label={`Service area: ${locality}. Click to change location.`}
            >
              <MapPin className="w-4 h-4 text-amber-800 shrink-0" />
              <div className="leading-tight">
                <span className="block text-[11px] font-extrabold uppercase tracking-wide text-amber-900">
                  Your Service Area
                </span>
                <span className="flex items-center gap-1 text-xs sm:text-sm font-bold text-secondary max-w-[140px] sm:max-w-[200px] truncate">
                  <span className="truncate">{locality}</span>
                  <ChevronDown className="w-3.5 h-3.5 shrink-0 text-slate-600" />
                </span>
              </div>
            </button>
          </div>

          {/* Center: Big Clear Search Bar (Visible on all screens) */}
          <form
            onSubmit={handleSearchSubmit}
            className="order-3 lg:order-2 w-full lg:flex-1 lg:max-w-lg"
            role="search"
            aria-label="Search wheelchair repairs or loaner chairs"
          >
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-slate-500 absolute left-3.5 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder='Search "brake", "flat tire", "battery", or "loaner"...'
                aria-label="Search repair problem or loaner wheelchair"
                className="w-full h-11 pl-10 pr-24 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-sm font-medium text-foreground placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="submit"
                className="absolute right-1.5 h-8 px-3 rounded-lg bg-primary hover:bg-primary-hover text-white text-xs font-bold transition-colors"
              >
                Search
              </button>
            </div>
          </form>

          {/* Right: Senior Helpers + Helpline + Account (Always Visible, Nothing Hidden) */}
          <div className="order-2 lg:order-3 flex items-center gap-2 shrink-0">
            {/* Large Text Toggle for Seniors */}
            <button
              type="button"
              onClick={toggleLargeText}
              aria-pressed={largeText}
              title="Make text larger and easier to read"
              className={cn(
                "flex items-center gap-1.5 h-11 px-3 rounded-xl border text-xs font-bold transition-colors",
                largeText
                  ? "bg-secondary text-white border-secondary"
                  : "bg-white text-secondary border-slate-300 hover:bg-slate-50"
              )}
            >
              <Type className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{largeText ? "Text: Large" : "A+ Larger Text"}</span>
            </button>

            {/* Toll-Free Call Button */}
            <a
              href={`tel:${APP_CONFIG.supportPhone.replace(/[^+\d]/g, "")}`}
              className="hidden xl:flex items-center gap-2 h-11 px-3.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-950 text-xs font-bold transition-colors"
            >
              <PhoneCall className="w-4 h-4 text-primary shrink-0" />
              <div className="leading-tight text-left">
                <span className="block text-[10px] uppercase tracking-wide text-emerald-800">
                  Call for Help
                </span>
                <span className="font-extrabold">{APP_CONFIG.supportPhone}</span>
              </div>
            </a>

            <NotificationBell />

            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <Link
                  href={`/dashboard/${user.role}`}
                  className="flex items-center gap-2 h-11 px-3 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-300 text-xs font-bold text-secondary transition-colors"
                >
                  <div className="w-7 h-7 rounded-lg bg-primary text-white flex items-center justify-center text-xs font-extrabold uppercase shrink-0">
                    {user.profile?.full_name?.charAt(0) || "U"}
                  </div>
                  <div className="hidden sm:block text-left leading-tight">
                    <span className="block max-w-[110px] truncate font-extrabold text-secondary">
                      {user.profile?.full_name || user.email}
                    </span>
                    <span className="block text-[10px] uppercase text-primary font-bold">
                      {user.role} Portal
                    </span>
                  </div>
                </Link>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => signOut()}
                  className="h-11 px-3 text-xs font-bold text-rose-700 border-rose-200 hover:bg-rose-50"
                >
                  <LogOut className="w-4 h-4 sm:mr-1" />
                  <span className="hidden sm:inline">Sign Out</span>
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="h-11 px-3.5 text-xs sm:text-sm font-bold border-slate-300 text-secondary"
                >
                  <Link href="/login">
                    <User className="w-4 h-4 mr-1.5" />
                    <span>Sign In</span>
                  </Link>
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  asChild
                  className="hidden sm:inline-flex h-11 px-4 text-sm font-bold bg-primary hover:bg-primary-hover text-white"
                >
                  <Link href="/register">Register</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Always-Visible Clear Navigation Strip (No hidden hamburger!) */}
      <div className="bg-slate-50 border-t border-slate-200">
        <nav
          className="container mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar"
          aria-label="Primary Page Navigation"
        >
          {roleNavLinks
            ? roleNavLinks.map((item) => {
                const [baseHref, queryPart] = item.href.split("?");
                const itemTab = queryPart ? new URLSearchParams(queryPart).get("tab") : null;
                const isActive =
                  baseHref === "/"
                    ? pathname === "/"
                    : itemTab
                    ? pathname === baseHref && currentTab === itemTab
                    : pathname === baseHref && !currentTab;

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors border",
                      isActive
                        ? "bg-primary text-white border-primary shadow-subtle"
                        : "bg-white text-secondary border-slate-200 hover:border-primary/50 hover:bg-primary-light/50"
                    )}
                  >
                    <span>{item.name}</span>
                  </Link>
                );
              })
            : PUBLIC_NAV_LINKS.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);

                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors border",
                      isActive
                        ? "bg-primary text-white border-primary shadow-subtle"
                        : "bg-white text-secondary border-slate-200 hover:border-primary/50 hover:bg-primary-light/50"
                    )}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.name}</span>
                  </Link>
                );
              })}

          {/* Always-visible quick switcher / portal shortcuts for easy discovery */}
          {isAuthenticated && user && (
            <Link
              href="/book-repair"
              className="shrink-0 ml-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-amber-100 text-amber-950 border border-amber-300 hover:bg-amber-200 transition-colors"
            >
              <PlusCircle className="w-4 h-4 shrink-0" />
              <span>Book Repair</span>
            </Link>
          )}
          {!isAuthenticated && (
            <Link
              href="/login"
              className="shrink-0 ml-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white text-secondary border border-slate-200 hover:border-primary/50 transition-colors"
            >
              <LayoutDashboard className="w-4 h-4 shrink-0 text-primary" />
              <span>Switch Portal (User / Tech / Hospital)</span>
            </Link>
          )}
        </nav>
      </div>

      {/* Location Picker Modal */}
      <Dialog open={locationDialogOpen} onOpenChange={setLocationDialogOpen}>
        <DialogContent className="max-w-md bg-white rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold text-secondary">
              Choose Your Service Location
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-600">
              We show repair technicians and hospital loaner chairs closest to your area.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <label className="block text-sm font-bold text-secondary">
                Type your area or landmark:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customLocality}
                  onChange={(e) => setCustomLocality(e.target.value)}
                  placeholder="e.g. South Extension, New Delhi"
                  className="flex-1 h-12 px-3.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <Button
                  type="button"
                  onClick={() => handleSaveLocality(customLocality)}
                  className="h-12 px-5 font-bold"
                >
                  Save
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Or tap a popular area:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {QUICK_LOCALITIES.map((loc) => {
                  const selected = locality === loc;
                  return (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => handleSaveLocality(loc)}
                      className={cn(
                        "p-3 rounded-xl border text-left text-xs font-bold flex items-center justify-between gap-2 transition-colors",
                        selected
                          ? "bg-primary-light border-primary text-primary"
                          : "bg-slate-50 border-slate-200 text-secondary hover:bg-slate-100"
                      )}
                    >
                      <span className="truncate">{loc}</span>
                      {selected && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </header>
  );
}

export function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 h-20" />
      }
    >
      <NavbarInner />
    </Suspense>
  );
}
