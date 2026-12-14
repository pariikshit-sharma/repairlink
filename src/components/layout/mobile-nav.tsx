"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Home,
  Wrench,
  Clock,
  HeartHandshake,
  User,
  FileCheck,
  Building2,
  ShieldAlert,
  LayoutDashboard,
  PlusCircle,
} from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { cn } from "@/lib/utils";

function MobileNavInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams?.get("tab") || "";
  const { user } = useAuth();
  const role = user?.role || "user";

  const navItemsByRole = {
    user: [
      { name: "Home", href: "/", icon: Home, isActive: pathname === "/" },
      {
        name: "Find Tech",
        href: "/find-repairs",
        icon: Wrench,
        isActive: pathname === "/find-repairs" || pathname.startsWith("/providers"),
      },
      {
        name: "Book Now",
        href: "/book-repair",
        icon: PlusCircle,
        isActive: pathname === "/book-repair",
      },
      {
        name: "Loaners",
        href: "/temporary-support",
        icon: HeartHandshake,
        isActive: pathname === "/temporary-support",
      },
      {
        name: "My Account",
        href: "/dashboard/user",
        icon: User,
        isActive: pathname.startsWith("/dashboard/user") || pathname.startsWith("/repairs"),
      },
    ],
    provider: [
      { name: "Home", href: "/", icon: Home, isActive: pathname === "/" },
      {
        name: "Incoming",
        href: "/dashboard/provider?tab=incoming",
        icon: Clock,
        isActive: pathname === "/dashboard/provider" && (!currentTab || currentTab === "incoming"),
      },
      {
        name: "Quotes",
        href: "/dashboard/provider?tab=quotations",
        icon: FileCheck,
        isActive: pathname === "/dashboard/provider" && currentTab === "quotations",
      },
      {
        name: "Active",
        href: "/dashboard/provider?tab=active",
        icon: Wrench,
        isActive: pathname === "/dashboard/provider" && currentTab === "active",
      },
      {
        name: "Profile",
        href: "/dashboard/provider?tab=profile",
        icon: User,
        isActive: pathname === "/dashboard/provider" && currentTab === "profile",
      },
    ],
    institution: [
      { name: "Home", href: "/", icon: Home, isActive: pathname === "/" },
      {
        name: "Requests",
        href: "/dashboard/institution?tab=requests",
        icon: Clock,
        isActive:
          pathname === "/dashboard/institution" && (!currentTab || currentTab === "requests"),
      },
      {
        name: "Inventory",
        href: "/dashboard/institution?tab=inventory",
        icon: Building2,
        isActive: pathname === "/dashboard/institution" && currentTab === "inventory",
      },
      {
        name: "Returns",
        href: "/dashboard/institution?tab=returns",
        icon: HeartHandshake,
        isActive: pathname === "/dashboard/institution" && currentTab === "returns",
      },
      {
        name: "Catalog",
        href: "/temporary-support",
        icon: LayoutDashboard,
        isActive: pathname === "/temporary-support",
      },
    ],
    admin: [
      { name: "Home", href: "/", icon: Home, isActive: pathname === "/" },
      {
        name: "Verify",
        href: "/dashboard/admin?tab=verifications",
        icon: ShieldAlert,
        isActive:
          pathname === "/dashboard/admin" && (!currentTab || currentTab === "verifications"),
      },
      {
        name: "Users",
        href: "/dashboard/admin?tab=users",
        icon: User,
        isActive: pathname === "/dashboard/admin" && currentTab === "users",
      },
      {
        name: "Repairs",
        href: "/dashboard/admin?tab=repairs",
        icon: Wrench,
        isActive: pathname === "/dashboard/admin" && currentTab === "repairs",
      },
      {
        name: "Categories",
        href: "/dashboard/admin?tab=categories",
        icon: LayoutDashboard,
        isActive: pathname === "/dashboard/admin" && currentTab === "categories",
      },
    ],
  };

  const navItems = navItemsByRole[role] || navItemsByRole.user;

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t-2 border-slate-200 px-1.5 py-1.5 shadow-[0_-6px_16px_rgba(0,0,0,0.08)]"
      aria-label="Mobile Bottom Navigation"
    >
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              aria-current={item.isActive ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center py-1.5 px-2 rounded-xl text-[11px] font-bold transition-colors touch-manipulation min-w-[60px] min-h-[48px]",
                item.isActive
                  ? "text-primary bg-primary-light"
                  : "text-slate-700 hover:text-secondary"
              )}
            >
              <Icon className="w-5 h-5" strokeWidth={item.isActive ? 2.5 : 2} />
              <span className="mt-0.5 tracking-tight line-clamp-1">{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function MobileNav() {
  return (
    <Suspense fallback={null}>
      <MobileNavInner />
    </Suspense>
  );
}
