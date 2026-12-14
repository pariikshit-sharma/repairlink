"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Wrench,
  ShieldCheck,
  Star,
  MapPin,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  AlertCircle,
  PhoneCall,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { MOCK_PROVIDERS, withLiveProviderStats } from "@/lib/data/providers";
import { useAuth } from "@/context/auth-context";
import { useRepairs } from "@/context/repair-context";
import { useAccessibility } from "@/context/accessibility-context";
import { ServicePreference } from "@/lib/supabase/types";
import { toast } from "sonner";

export default function ProviderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const providerId = (params?.id as string) || "";

  const { user } = useAuth();
  const { repairRequests, createRepairRequest } = useRepairs();
  const { locality } = useAccessibility();

  const rawProvider = MOCK_PROVIDERS.find((p) => p.id === providerId);
  const provider = rawProvider ? withLiveProviderStats(rawProvider, repairRequests) : undefined;

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [servicePreference, setServicePreference] = useState<ServicePreference>("at_home");
  const [selectedIssue, setSelectedIssue] = useState<string>(
    provider?.servicesOffered[0] || "General servicing"
  );
  const [issueNotes, setIssueNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!provider) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-600 mx-auto" />
        <h1 className="text-2xl font-black text-secondary">Technician Not Found</h1>
        <p className="text-base text-slate-600">
          We couldn&apos;t find that repair workshop. Browse all verified technicians near you.
        </p>
        <Button asChild size="lg" className="font-bold">
          <Link href="/find-repairs">See All Technicians</Link>
        </Button>
      </div>
    );
  }

  const handleConfirmBooking = async () => {
    setIsSubmitting(true);
    try {
      const userDetails =
        user?.details && "wheelchair_type" in user.details ? user.details : null;

      const ticketNumber = await createRepairRequest({
        userId: user?.id,
        userName: user?.profile?.full_name || "Wheelchair User",
        userPhone: user?.profile?.phone || "",
        wheelchair: {
          type: userDetails?.wheelchair_type || "Manual Active",
          brand: userDetails?.wheelchair_brand || "Active Care",
          model: userDetails?.wheelchair_model || "Standard Wheelchair",
        },
        issueCategory: selectedIssue || provider.servicesOffered[0] || "General servicing",
        description:
          issueNotes.trim() ||
          `Booked ${selectedIssue} service with ${provider.businessName}.`,
        images: [],
        providerId: provider.id,
        providerName: provider.businessName,
        servicePreference,
        serviceAddress: user?.profile?.address || locality,
        urgency: "urgent",
      });

      setBookingModalOpen(false);
      router.push(`/repairs/${ticketNumber}`);
    } catch {
      toast.error("Booking failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <Button
          variant="outline"
          size="sm"
          asChild
          className="h-10 text-sm font-bold text-secondary"
        >
          <Link href="/find-repairs" className="flex items-center gap-1.5">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Technicians</span>
          </Link>
        </Button>
      </div>

      {/* Header Card */}
      <Card className="border-2 border-slate-200 bg-white shadow-subtle p-6 rounded-2xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary-light text-primary flex items-center justify-center shrink-0 border border-primary/20">
              <Wrench className="w-8 h-8" />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-black text-secondary tracking-tight">
                  {provider.businessName}
                </h1>
                {provider.isVerified && (
                  <Badge variant="success" className="text-xs font-bold py-1 px-2.5 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{provider.verificationBadge}</span>
                  </Badge>
                )}
              </div>

              <p className="text-sm sm:text-base font-semibold text-primary">{provider.tagline}</p>

              <div className="flex items-center gap-4 text-sm text-slate-700 pt-1 flex-wrap font-medium">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
                  <span>{provider.address}</span>
                </span>
                <span className="font-bold text-secondary">
                  ({provider.distanceKm} km away)
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-3 w-full md:w-auto pt-4 md:pt-0 border-t md:border-t-0 border-slate-100">
            <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-300 px-3.5 py-1.5 rounded-xl text-sm font-extrabold text-amber-950">
              <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
              <span>{provider.rating.toFixed(1)} / 5.0</span>
              <span className="text-xs font-semibold text-slate-600">({provider.reviewCount})</span>
            </div>

            <div className="text-right">
              <span className="text-xs font-semibold text-slate-600">Inspection starts at</span>
              <p className="text-2xl font-black text-primary">₹{provider.startingPriceInr}</p>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          <Card className="p-6 bg-white border-2 border-slate-200 rounded-2xl space-y-4">
            <h2 className="text-lg font-extrabold text-secondary">About This Repair Workshop</h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{provider.bio}</p>

            <div className="pt-4 border-t border-slate-100 space-y-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                Verified Certifications:
              </span>
              <div className="space-y-2">
                {provider.certifications.map((cert, cIdx) => (
                  <div key={cIdx} className="flex items-center gap-2 text-sm text-secondary font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    <span>{cert}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-white border-2 border-slate-200 rounded-2xl space-y-3">
            <h2 className="text-lg font-extrabold text-secondary">Repairs They Can Do</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {provider.servicesOffered.map((service, sIdx) => (
                <div
                  key={sIdx}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-primary" />
                    <span className="font-bold text-secondary">{service}</span>
                  </div>
                  <Badge variant="success" className="text-xs">
                    Available
                  </Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6 bg-white border-2 border-slate-200 rounded-2xl space-y-3">
            <h2 className="text-lg font-extrabold text-secondary">Supported Wheelchair Types</h2>
            <div className="flex flex-wrap gap-2">
              {provider.supportedWheelchairTypes.map((type, tIdx) => (
                <span
                  key={tIdx}
                  className="px-3.5 py-2 rounded-xl border border-primary/30 bg-primary-light text-primary text-sm font-bold flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{type}</span>
                </span>
              ))}
            </div>
          </Card>

          <Card className="p-6 bg-white border-2 border-slate-200 rounded-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-extrabold text-secondary">Customer Reviews</h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  From verified wheelchair repair bookings
                </p>
              </div>
              <Badge variant="accent" className="font-bold text-sm px-3 py-1">
                {provider.rating.toFixed(1)} ★ ({provider.reviewCount})
              </Badge>
            </div>

            <div className="divide-y divide-slate-100">
              {provider.reviews.length > 0 ? (
                provider.reviews.map((rev) => (
                  <div key={rev.id} className="py-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-secondary">{rev.userName}</span>
                        <Badge variant="outline" className="text-xs">
                          {rev.userRole}
                        </Badge>
                      </div>
                      <span className="text-xs text-slate-600">{rev.date}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center text-amber-500">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-amber-500" />
                        ))}
                      </div>
                      <span className="text-xs font-semibold text-slate-600">
                        • {rev.wheelchairType} ({rev.serviceCategory})
                      </span>
                    </div>

                    <p className="text-sm text-slate-800 leading-relaxed">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-600 py-4">
                  Verified repair partner. Customer reviews will appear here after completed tickets.
                </p>
              )}
            </div>
          </Card>
        </div>

        {/* Sticky Booking Box */}
        <div className="lg:col-span-4 lg:sticky lg:top-36 space-y-4">
          <Card className="border-2 border-primary/30 bg-white shadow-card p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                Expected Arrival
              </span>
              <span className="text-xs font-extrabold text-amber-950 bg-amber-100 px-3 py-1 rounded-lg">
                {provider.estimatedResponseTime}
              </span>
            </div>

            <div>
              <span className="text-xs font-semibold text-slate-600">Inspection starts at</span>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-3xl font-black text-secondary">
                  ₹{provider.startingPriceInr}
                </span>
                <span className="text-xs font-semibold text-slate-600">/ full checkup</span>
              </div>
            </div>

            <div className="space-y-2.5 text-sm text-slate-700 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2">
                <span>Area:</span>
                <strong className="text-secondary text-right">{provider.location.neighborhood}</strong>
              </div>
              <div className="space-y-0.5">
                <span className="text-slate-600 block">Working Hours:</span>
                <strong className="text-secondary text-xs sm:text-sm block">
                  {provider.workingHours}
                </strong>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>Phone:</span>
                <a
                  href={`tel:${provider.phone.replace(/[^+\d]/g, "")}`}
                  className="font-extrabold text-primary hover:underline inline-flex items-center gap-1"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  {provider.phone}
                </a>
              </div>
            </div>

            <Button
              size="lg"
              onClick={() => setBookingModalOpen(true)}
              className="w-full font-extrabold bg-primary hover:bg-primary-hover text-white h-12 text-base"
            >
              <span>Book This Technician</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>

            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-start gap-2.5">
              <HeartHandshake className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-xs leading-relaxed">
                <strong>Need a temporary wheelchair?</strong> You can borrow a loaner chair from
                AIIMS or ISIC while your chair is being fixed.
              </p>
            </div>
          </Card>
        </div>
      </div>

      {/* Booking Modal */}
      <Dialog open={bookingModalOpen} onOpenChange={setBookingModalOpen}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-black text-secondary">
              Book {provider.businessName}
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-600">
              Select the problem and where you want the technician to meet you.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-sm">
            <div className="space-y-1.5">
              <label className="font-bold text-secondary block">What needs fixing?</label>
              <select
                value={selectedIssue}
                onChange={(e) => setSelectedIssue(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-secondary"
              >
                {provider.servicesOffered.map((srv) => (
                  <option key={srv} value={srv}>
                    {srv}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-secondary block">Short Note (Optional)</label>
              <textarea
                rows={2}
                value={issueNotes}
                onChange={(e) => setIssueNotes(e.target.value)}
                placeholder="e.g. Left brake is loose"
                className="w-full rounded-xl border border-slate-300 p-3 text-sm text-foreground"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-bold text-secondary block">Where should we repair?</label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setServicePreference("at_home")}
                  className={`p-3 rounded-xl border-2 text-left transition-colors ${
                    servicePreference === "at_home"
                      ? "border-primary bg-primary-light text-primary font-bold"
                      : "border-slate-200 bg-white text-secondary"
                  }`}
                >
                  <p className="font-extrabold">At My Home</p>
                  <p className="text-xs text-slate-600 mt-0.5">Technician visits you</p>
                </button>
                <button
                  type="button"
                  onClick={() => setServicePreference("workshop")}
                  className={`p-3 rounded-xl border-2 text-left transition-colors ${
                    servicePreference === "workshop"
                      ? "border-primary bg-primary-light text-primary font-bold"
                      : "border-slate-200 bg-white text-secondary"
                  }`}
                >
                  <p className="font-extrabold">At Workshop</p>
                  <p className="text-xs text-slate-600 mt-0.5">Drop off at shop</p>
                </button>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              size="default"
              onClick={() => setBookingModalOpen(false)}
              disabled={isSubmitting}
              className="h-11 font-bold"
            >
              Cancel
            </Button>
            <Button
              size="default"
              onClick={handleConfirmBooking}
              isLoading={isSubmitting}
              className="h-11 bg-primary hover:bg-primary-hover font-extrabold text-white"
            >
              <span>Confirm Booking</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
