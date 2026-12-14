"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  Mail,
  ShieldCheck,
  ArrowRight,
  AlertCircle,
  Loader2,
  Eye,
  EyeOff,
  User,
  Wrench,
  Building2,
  Shield,
} from "lucide-react";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Logo } from "@/components/brand/logo";
import { useAuth, DEMO_ACCOUNTS } from "@/context/auth-context";
import { UserRole } from "@/lib/supabase/types";
import { validateEmail } from "@/lib/auth/validation";

const ROLE_OPTIONS: {
  role: UserRole;
  label: string;
  icon: React.ElementType;
  description: string;
}[] = [
  {
    role: "user",
    label: "Wheelchair User",
    icon: User,
    description: "Book repairs, track status, and borrow loaner chairs",
  },
  {
    role: "provider",
    label: "Technician",
    icon: Wrench,
    description: "Accept repair jobs and send price quotes",
  },
  {
    role: "institution",
    label: "Hospital / NGO",
    icon: Building2,
    description: "Manage loaner wheelchair pool and approvals",
  },
  {
    role: "admin",
    label: "Admin",
    icon: Shield,
    description: "Verify technicians and oversee platform",
  },
];

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams?.get("redirect");
  const roleParam = searchParams?.get("role") as UserRole | null;

  const { signIn, switchDemoRole } = useAuth();
  const [selectedRole, setSelectedRole] = useState<UserRole>(roleParam || "user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!email.trim() || !validateEmail(email)) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }

    if (!password || password.length < 6) {
      setErrorMessage("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);
    const success = await signIn(email, password, selectedRole);
    setIsLoading(false);

    if (success) {
      // Determine actual signed-in role if email matches a known demo account
      const matchedDemoRole = (Object.keys(DEMO_ACCOUNTS) as UserRole[]).find(
        (r) =>
          DEMO_ACCOUNTS[r].email.toLowerCase() === email.toLowerCase() ||
          (r === "institution" && email.toLowerCase() === "institution@repairlink.org")
      );
      const destination = redirectPath || `/dashboard/${matchedDemoRole || selectedRole}`;
      router.push(destination);
    } else {
      setErrorMessage("Sign in failed. Please check your email and password.");
    }
  };

  return (
    <div className="w-full max-w-2xl space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex justify-center mb-2">
          <Logo size="lg" showTagline={true} taglineVariant="possibilities" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-secondary tracking-tight">
          Sign In to RepairLink
        </h1>
        <p className="text-sm sm:text-base text-slate-700">
          Use 1-tap quick access below, or sign in with your email and password.
        </p>
      </div>

      {/* Always-Visible 1-Tap Quick Portal Access (Zero Hidden Credentials!) */}
      <Card className="border-2 border-primary/30 bg-emerald-50/60 p-5 rounded-2xl space-y-3">
        <div>
          <h2 className="text-base font-extrabold text-secondary">
            1-Tap Quick Sign In (No Typing Needed)
          </h2>
          <p className="text-xs sm:text-sm text-slate-700">
            Tap any role below to open that dashboard right away:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {ROLE_OPTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.role}
                type="button"
                onClick={() => switchDemoRole(item.role)}
                className="p-3.5 bg-white border-2 border-slate-200 hover:border-primary rounded-xl text-left transition-colors flex items-center justify-between gap-2 shadow-subtle"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="font-extrabold text-sm text-secondary block">
                      {item.label}
                    </span>
                    <span className="text-xs text-slate-600 block truncate">
                      {DEMO_ACCOUNTS[item.role].email}
                    </span>
                  </div>
                </div>
                <span className="text-xs font-extrabold text-primary shrink-0">Open →</span>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Email & Password Login Card */}
      <Card className="border-2 border-slate-200 shadow-card bg-white rounded-2xl">
        <CardHeader className="pb-3 border-b border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-extrabold text-secondary">
              Or Sign In With Email &amp; Password
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {ROLE_OPTIONS.map((item) => {
              const isSelected = selectedRole === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => setSelectedRole(item.role)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold border-2 transition-colors ${
                    isSelected
                      ? "bg-primary text-white border-primary"
                      : "bg-slate-50 text-secondary border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </CardHeader>

        <CardContent className="pt-5">
          {errorMessage && (
            <div
              role="alert"
              className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm font-semibold flex items-start gap-2"
            >
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              startIcon={<Mail className="w-4 h-4 text-slate-500" />}
              autoComplete="email"
              className="h-12 text-base"
            />

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold uppercase tracking-wider text-secondary"
                >
                  Password *
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
                >
                  {showPassword ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide Password</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Show Password</span>
                    </>
                  )}
                </button>
              </div>
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                startIcon={<Lock className="w-4 h-4 text-slate-500" />}
                autoComplete="current-password"
                className="h-12 text-base"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              isLoading={isLoading}
              className="w-full font-extrabold bg-primary hover:bg-primary-hover text-white h-12 text-base"
            >
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </form>
        </CardContent>

        <CardFooter className="pt-4 flex flex-col items-center justify-center border-t border-slate-100 text-sm text-slate-700 gap-2">
          <p>
            New to RepairLink?{" "}
            <Link
              href={`/register?role=${selectedRole}`}
              className="text-primary font-extrabold hover:underline"
            >
              Create a free account →
            </Link>
          </p>
        </CardFooter>
      </Card>

      <div className="flex items-center justify-center gap-2 text-xs sm:text-sm text-secondary font-semibold">
        <ShieldCheck className="w-4 h-4 text-primary" />
        <span>Safe, role-protected accounts</span>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-10 px-3 sm:px-6 lg:px-8 bg-background">
      <Suspense
        fallback={
          <div className="flex flex-col items-center justify-center min-h-[300px]">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        }
      >
        <LoginContent />
      </Suspense>
    </div>
  );
}
