"use client";

import React, { useState, useEffect, Suspense } from "react";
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
  Menu,
  X,
  ChevronRight,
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
  const { textScale, setTextScale, largeText, toggleLargeText, locality, setLocality } =
    useAccessibility();

  const [searchQuery, setSearchQuery] = useState("");
  const [locationDialogOpen, setLocationDialogOpen] = useState(false);
  const [customLocality, setCustomLocality] = useState(locality);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Close mobile sidebar on route change or Escape key
  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [pathname, currentTab]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileSidebarOpen(false);
      }
    };
    if (mobileSidebarOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileSidebarOpen]);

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

  const isNavLinkActive = (href: string) => {
    const [baseHref, queryPart] = href.split("?");
    const itemTab = queryPart ? new URLSearchParams(queryPart).get("tab") : null;
    if (baseHref === "/") return pathname === "/";
    if (itemTab) return pathname === baseHref && currentTab === itemTab;
    return (
      (pathname === baseHref && !currentTab) ||
      (!queryPart && pathname.startsWith(`${baseHref}/`))
    );
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200 shadow-subtle">
      {/* Row 1: Blinkit / Zepto Style Quick-Commerce Top Bar */}
      <div className="container mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-2.5 sm:gap-3 py-2.5 lg:min-h-20">
          {/* Left: Mobile Hamburger + Brand Logo + Service Location */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {/* Hamburger Button (Mobile & Small Tablets) */}
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open menu sidebar"
              aria-expanded={mobileSidebarOpen}
              aria-controls="mobile-sidebar-drawer"
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border-2 border-slate-300 bg-white hover:bg-slate-50 text-secondary transition-colors"
            >
              <Menu className="w-5 h-5 shrink-0" />
            </button>

            <Logo size="md" showTagline={false} />

            <button
              type="button"
              onClick={() => {
                setCustomLocality(locality);
                setLocationDialogOpen(true);
              }}
              className="hidden sm:flex items-center gap-2 text-left px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100/90 border border-amber-300/80 transition-colors min-h-[44px]"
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
            className="order-3 xl:order-2 w-full xl:flex-1 xl:max-w-lg"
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

          {/* Right: Senior Helpers + Helpline + Account */}
          <div className="order-2 xl:order-3 flex items-center gap-2 shrink-0">
            {/* Large & Larger Text Toggle for Seniors */}
            <button
              type="button"
              onClick={toggleLargeText}
              aria-pressed={largeText}
              aria-label={
                textScale === "normal"
                  ? "Text size: Normal. Click for Large text."
                  : textScale === "large"
                    ? "Text size: Large. Click for Larger text."
                    : "Text size: Larger. Click to return to Normal text."
              }
              title={
                textScale === "normal"
                  ? "Click for Large text (click twice for Larger)"
                  : textScale === "large"
                    ? "Large text active — click for Larger text"
                    : "Larger text active — click to reset to Normal"
              }
              className={cn(
                "hidden sm:flex items-center gap-1.5 h-11 px-3 rounded-xl border text-xs font-bold transition-colors shrink-0",
                textScale === "larger"
                  ? "bg-primary text-white border-primary"
                  : textScale === "large"
                    ? "bg-secondary text-white border-secondary"
                    : "bg-white text-secondary border-slate-300 hover:bg-slate-50"
              )}
            >
              <Type className="w-4 h-4 shrink-0" />
              <span className="md:hidden">
                {textScale === "larger" ? "Larger" : textScale === "large" ? "Large" : "A+"}
              </span>
              <span className="hidden md:inline">
                {textScale === "larger"
                  ? "Text: Larger"
                  : textScale === "large"
                    ? "Text: Large"
                    : "A+ Larger Text"}
              </span>
            </button>

            {/* Helpline Call Button */}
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
              <div className="hidden md:flex items-center gap-2">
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
                  className="h-11 px-3 text-xs sm:text-sm font-bold border-slate-300 text-secondary"
                >
                  <Link href="/login">
                    <User className="w-4 h-4 sm:mr-1.5" />
                    <span className="hidden sm:inline">Sign In</span>
                  </Link>
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  asChild
                  className="hidden md:inline-flex h-11 px-4 text-sm font-bold bg-primary hover:bg-primary-hover text-white"
                >
                  <Link href="/register">Register</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Always-Visible Desktop Navigation Strip (Mobile uses Sidebar Drawer) */}
      <div className="hidden md:block bg-slate-50 border-t border-slate-200">
        <nav
          className="container mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar"
          aria-label="Primary Page Navigation"
        >
          {roleNavLinks
            ? roleNavLinks.map((item) => {
                const isActive = isNavLinkActive(item.href);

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
                const isActive = isNavLinkActive(item.href);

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

      {/* Responsive Mobile Slide-Out Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          {/* Dark Backdrop Overlay */}
          <div
            className="fixed inset-0 bg-secondary/60 backdrop-blur-xs"
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden="true"
          />

          {/* Sidebar Panel */}
          <aside
            id="mobile-sidebar-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Sidebar"
            className="relative z-10 w-[86%] max-w-sm h-full bg-white shadow-elevated border-r border-slate-200 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-left duration-200"
          >
            <div className="p-4 space-y-5">
              {/* Sidebar Header */}
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <Logo size="sm" showTagline={false} />
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  aria-label="Close menu sidebar"
                  className="inline-flex items-center gap-1.5 h-10 px-3 rounded-xl border border-slate-300 bg-slate-50 text-secondary text-xs font-extrabold hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                  <span>Close</span>
                </button>
              </div>

              {/* Location Selector inside Sidebar */}
              <button
                type="button"
                onClick={() => {
                  setMobileSidebarOpen(false);
                  setCustomLocality(locality);
                  setLocationDialogOpen(true);
                }}
                className="w-full flex items-center justify-between gap-2 p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-left"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <MapPin className="w-5 h-5 text-amber-800 shrink-0" />
                  <div className="min-w-0">
                    <span className="block text-[11px] font-extrabold uppercase text-amber-900">
                      Your Service Area
                    </span>
                    <span className="block text-sm font-bold text-secondary truncate">
                      {locality}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-primary shrink-0">Change</span>
              </button>

              {/* Senior Large & Larger Text Helper inside Sidebar */}
              <div className="p-3.5 rounded-2xl border-2 border-slate-200 bg-slate-50 space-y-2.5">
                <div className="flex items-center justify-between text-sm font-extrabold text-secondary">
                  <span className="flex items-center gap-2">
                    <Type className="w-4 h-4 text-primary" />
                    <span>Text Size</span>
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-lg bg-white border border-slate-200 text-secondary font-extrabold uppercase">
                    {textScale}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2" role="group" aria-label="Choose text size">
                  {(
                    [
                      { value: "normal", label: "Normal" },
                      { value: "large", label: "Large" },
                      { value: "larger", label: "Larger" },
                    ] as const
                  ).map((opt) => {
                    const active = textScale === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setTextScale(opt.value)}
                        aria-pressed={active}
                        className={cn(
                          "h-10 rounded-xl border text-xs font-extrabold transition-colors",
                          active
                            ? "bg-secondary text-white border-secondary"
                            : "bg-white text-secondary border-slate-300 hover:bg-slate-100"
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Main Navigation Links */}
              <div className="space-y-1.5">
                <p className="px-1 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Menu
                </p>
                {roleNavLinks
                  ? roleNavLinks.map((item) => {
                      const isActive = isNavLinkActive(item.href);
                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={() => setMobileSidebarOpen(false)}
                          className={cn(
                            "flex items-center justify-between px-4 py-3.5 rounded-xl text-base font-bold transition-colors border",
                            isActive
                              ? "bg-primary text-white border-primary"
                              : "bg-white text-secondary border-slate-200 hover:bg-slate-50"
                          )}
                        >
                          <span>{item.name}</span>
                          <ChevronRight className="w-4 h-4 shrink-0" />
                        </Link>
                      );
                    })
                  : PUBLIC_NAV_LINKS.map((item) => {
                      const Icon = item.icon;
                      const isActive = isNavLinkActive(item.href);
                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={() => setMobileSidebarOpen(false)}
                          className={cn(
                            "flex items-center justify-between px-4 py-3.5 rounded-xl text-base font-bold transition-colors border",
                            isActive
                              ? "bg-primary text-white border-primary"
                              : "bg-white text-secondary border-slate-200 hover:bg-slate-50"
                          )}
                        >
                          <span className="flex items-center gap-3">
                            <Icon className="w-5 h-5 shrink-0" />
                            <span>{item.name}</span>
                          </span>
                          <ChevronRight className="w-4 h-4 shrink-0" />
                        </Link>
                      );
                    })}

                {isAuthenticated && user && (
                  <Link
                    href="/book-repair"
                    onClick={() => setMobileSidebarOpen(false)}
                    className="flex items-center justify-between px-4 py-3.5 rounded-xl text-base font-extrabold bg-amber-100 text-amber-950 border border-amber-300"
                  >
                    <span className="flex items-center gap-3">
                      <PlusCircle className="w-5 h-5 shrink-0" />
                      <span>Book a Repair</span>
                    </span>
                    <ChevronRight className="w-4 h-4 shrink-0" />
                  </Link>
                )}
              </div>
            </div>

            {/* Sidebar Footer: Helpline + Account */}
            <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-3">
              <a
                href={`tel:${APP_CONFIG.supportPhone.replace(/[^+\d]/g, "")}`}
                className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950"
              >
                <div className="flex items-center gap-2.5">
                  <PhoneCall className="w-5 h-5 text-primary shrink-0" />
                  <div>
                    <span className="block text-[11px] font-extrabold uppercase text-emerald-800">
                      Call Helpline
                    </span>
                    <span className="text-sm font-black">{APP_CONFIG.supportPhone}</span>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-primary">Call</span>
              </a>

              {isAuthenticated && user ? (
                <div className="space-y-2">
                  <Link
                    href={`/dashboard/${user.role}`}
                    onClick={() => setMobileSidebarOpen(false)}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-300 text-sm font-extrabold text-secondary"
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary text-white flex items-center justify-center text-xs font-extrabold uppercase shrink-0">
                      {user.profile?.full_name?.charAt(0) || "U"}
                    </div>
                    <div className="min-w-0">
                      <span className="block truncate">{user.profile?.full_name || user.email}</span>
                      <span className="block text-xs text-primary uppercase">{user.role} Portal</span>
                    </div>
                  </Link>
                  <Button
                    variant="outline"
                    onClick={() => {
                      signOut();
                      setMobileSidebarOpen(false);
                    }}
                    className="w-full h-11 font-bold text-rose-700 border-rose-200 hover:bg-rose-50"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    <span>Sign Out</span>
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="outline" asChild className="h-11 font-bold">
                    <Link href="/login" onClick={() => setMobileSidebarOpen(false)}>
                      Sign In
                    </Link>
                  </Button>
                  <Button asChild className="h-11 font-bold bg-primary hover:bg-primary-hover text-white">
                    <Link href="/register" onClick={() => setMobileSidebarOpen(false)}>
                      Register
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}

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
