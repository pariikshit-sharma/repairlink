"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Wrench,
  Search,
  MapPin,
  Map as MapIcon,
  List as ListIcon,
  Camera,
  X,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Loader2,
  PhoneCall,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  MOCK_PROVIDERS,
  PROBLEM_CATEGORIES,
  WHEELCHAIR_TYPES,
  ProviderItem,
  withLiveProviderStats,
} from "@/lib/data/providers";
import { ProviderCard } from "@/components/discovery/provider-card";
import { ProviderMap } from "@/components/discovery/provider-map";
import { useAuth } from "@/context/auth-context";
import { useRepairs } from "@/context/repair-context";
import { useAccessibility } from "@/context/accessibility-context";
import { APP_CONFIG } from "@/lib/constants";
import { ServicePreference } from "@/lib/supabase/types";
import { toast } from "sonner";

function normalizeProblemCategory(raw: string): string {
  if (!raw) return "";
  const lower = raw.toLowerCase();
  const exact = PROBLEM_CATEGORIES.find(
    (c) => c.name.toLowerCase() === lower || c.shortName.toLowerCase() === lower || c.id === lower
  );
  if (exact) return exact.name;
  if (lower.includes("wheel") || lower.includes("tire") || lower.includes("puncture")) {
    return "Wheel damage";
  }
  if (lower.includes("brake") || lower.includes("lock")) return "Brake malfunction";
  if (lower.includes("motor") || lower.includes("joystick") || lower.includes("wiring")) {
    return "Motor/electrical issue";
  }
  if (lower.includes("battery") || lower.includes("charg")) return "Battery issue";
  if (lower.includes("seat") || lower.includes("cushion")) return "Seat and cushion damage";
  if (lower.includes("frame") || lower.includes("weld")) return "Frame damage";
  if (lower.includes("service") || lower.includes("tune")) return "General servicing";
  return "";
}

function FindRepairsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCategory = searchParams?.get("category") || searchParams?.get("issue") || "";
  const initialQuery = searchParams?.get("q") || "";

  const { user } = useAuth();
  const { repairRequests, createRepairRequest } = useRepairs();
  const { locality, setLocality } = useAccessibility();

  const [selectedWheelchairType, setSelectedWheelchairType] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>(
    normalizeProblemCategory(rawCategory)
  );
  const [issueDescription, setIssueDescription] = useState<string>("");
  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>([]);
  const [userLocation, setUserLocation] = useState<string>(locality);

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedSort, setSelectedSort] = useState<"distance" | "rating" | "price">("distance");
  const [viewMode, setViewMode] = useState<"split" | "list">("split");
  const [selectedProviderId, setSelectedProviderId] = useState<string | null>("prov-01");

  // Booking Modal State
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedProviderForBooking, setSelectedProviderForBooking] = useState<ProviderItem | null>(
    null
  );
  const [servicePreference, setServicePreference] = useState<ServicePreference>("at_home");
  const [urgency, setUrgency] = useState<"standard" | "urgent" | "emergency">("urgent");
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);

  useEffect(() => {
    setUserLocation(locality);
  }, [locality]);

  useEffect(() => {
    if (rawCategory) {
      setSelectedCategory(normalizeProblemCategory(rawCategory));
    }
  }, [rawCategory]);

  useEffect(() => {
    if (initialQuery) {
      setSearchQuery(initialQuery);
    }
  }, [initialQuery]);

  const filteredProviders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MOCK_PROVIDERS.map((p) => withLiveProviderStats(p, repairRequests))
      .filter((provider) => {
      const matchesSearch =
        !q ||
        provider.businessName.toLowerCase().includes(q) ||
        provider.location.neighborhood.toLowerCase().includes(q) ||
        provider.name.toLowerCase().includes(q) ||
        provider.servicesOffered.some((s) => s.toLowerCase().includes(q)) ||
        provider.supportedWheelchairTypes.some((t) => t.toLowerCase().includes(q));

      const matchesType =
        !selectedWheelchairType ||
        provider.supportedWheelchairTypes.includes(selectedWheelchairType);

      const matchesCategory =
        !selectedCategory ||
        provider.servicesOffered.some(
          (s) => s.toLowerCase() === selectedCategory.toLowerCase()
        );

      return matchesSearch && matchesType && matchesCategory;
    }).sort((a, b) => {
      if (selectedSort === "distance") return a.distanceKm - b.distanceKm;
      if (selectedSort === "rating") return b.rating - a.rating;
      if (selectedSort === "price") return a.startingPriceInr - b.startingPriceInr;
      return a.distanceKm - b.distanceKm;
    });
  }, [repairRequests, searchQuery, selectedWheelchairType, selectedCategory, selectedSort]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const fileName = e.target.files[0].name;
      setUploadedPhotos((prev) => [...prev, fileName]);
      toast.success(`Photo "${fileName}" attached.`);
    }
  };

  const removePhoto = (index: number) => {
    setUploadedPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleOpenBooking = (provider: ProviderItem) => {
    setSelectedProviderForBooking(provider);
    setBookingModalOpen(true);
  };

  const handleConfirmBooking = async () => {
    if (!selectedProviderForBooking) return;
    setIsSubmittingBooking(true);
    try {
      const userDetails =
        user?.details && "wheelchair_type" in user.details ? user.details : null;

      const ticketNumber = await createRepairRequest({
        userId: user?.id,
        userName: user?.profile?.full_name || "Wheelchair User",
        userPhone: user?.profile?.phone || "",
        wheelchair: {
          type: selectedWheelchairType || userDetails?.wheelchair_type || "Manual Active",
          brand: userDetails?.wheelchair_brand || "Active Care",
          model: userDetails?.wheelchair_model || "Standard Wheelchair",
        },
        issueCategory: selectedCategory || "General servicing",
        description:
          issueDescription.trim() ||
          `Requested ${selectedCategory || "general checkup"} with ${selectedProviderForBooking.businessName}.`,
        images: uploadedPhotos,
        providerId: selectedProviderForBooking.id,
        providerName: selectedProviderForBooking.businessName,
        servicePreference,
        serviceAddress: userLocation.trim() || locality,
        urgency,
      });

      setBookingModalOpen(false);
      router.push(`/repairs/${ticketNumber}`);
    } catch {
      toast.error("Could not create repair booking. Please try again.");
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  return (
    <div className="container mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Page Header */}
      <div className="bg-white rounded-2xl border-2 border-slate-200 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-secondary tracking-tight">
            Find Verified Repair Technicians Near You
          </h1>
          <p className="text-sm sm:text-base text-slate-700">
            Select your wheelchair type and problem below, then tap{" "}
            <strong>Book Technician</strong> on any card.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={`tel:${APP_CONFIG.supportPhone.replace(/[^+\d]/g, "")}`}
            className="inline-flex items-center gap-2 h-11 px-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs sm:text-sm font-extrabold"
          >
            <PhoneCall className="w-4 h-4 text-primary" />
            <span>Help: {APP_CONFIG.supportPhone}</span>
          </a>

          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-300">
            <button
              type="button"
              onClick={() => setViewMode("split")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                viewMode === "split"
                  ? "bg-white text-primary shadow-sm"
                  : "text-slate-700 hover:text-secondary"
              }`}
            >
              <MapIcon className="w-4 h-4" />
              <span>Map &amp; List</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                viewMode === "list"
                  ? "bg-white text-primary shadow-sm"
                  : "text-slate-700 hover:text-secondary"
              }`}
            >
              <ListIcon className="w-4 h-4" />
              <span>List Only</span>
            </button>
          </div>
        </div>
      </div>

      {/* Always-Open Filter & Quick Intake Panel (Nothing Hidden!) */}
      <Card className="border-2 border-slate-200 shadow-subtle bg-white rounded-2xl">
        <CardContent className="p-5 sm:p-6 space-y-5">
          {/* 1. Wheelchair Type */}
          <div className="space-y-2">
            <label className="block text-sm font-extrabold text-secondary">
              1. What kind of wheelchair do you have?
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedWheelchairType("")}
                className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border-2 transition-colors ${
                  selectedWheelchairType === ""
                    ? "bg-secondary text-white border-secondary"
                    : "bg-slate-50 text-secondary border-slate-200 hover:bg-slate-100"
                }`}
              >
                All Wheelchairs
              </button>
              {WHEELCHAIR_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedWheelchairType(type)}
                  className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border-2 transition-colors ${
                    selectedWheelchairType === type
                      ? "bg-primary text-white border-primary"
                      : "bg-slate-50 text-secondary border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {selectedWheelchairType === type ? "✓ " : ""}
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Problem Category */}
          <div className="space-y-2">
            <label className="block text-sm font-extrabold text-secondary">
              2. What needs fixing?
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory("")}
                className={`p-3 rounded-xl border-2 text-left transition-colors ${
                  selectedCategory === ""
                    ? "border-secondary bg-secondary text-white font-extrabold"
                    : "border-slate-200 bg-slate-50 text-secondary hover:bg-slate-100 font-bold"
                }`}
              >
                <span className="text-xs sm:text-sm block">Show All Issues</span>
                <span
                  className={`text-[11px] ${
                    selectedCategory === "" ? "text-slate-200" : "text-slate-600"
                  }`}
                >
                  All technicians
                </span>
              </button>

              {PROBLEM_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.name;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`p-3 rounded-xl border-2 text-left transition-colors ${
                      active
                        ? "border-primary bg-primary-light text-primary font-extrabold"
                        : "border-slate-200 bg-white text-secondary hover:border-slate-300 font-bold"
                    }`}
                  >
                    <span className="text-xs sm:text-sm block">{cat.shortName}</span>
                    <span className="text-[11px] text-slate-600 font-semibold">
                      Select issue
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Optional Note, Photo, Location */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
            <div className="space-y-1.5">
              <label
                htmlFor="find-repairs-notes"
                className="block text-xs sm:text-sm font-extrabold text-secondary"
              >
                3. Short Note (Optional)
              </label>
              <input
                id="find-repairs-notes"
                type="text"
                className="w-full h-12 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="e.g. Right brake cable is loose"
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs sm:text-sm font-extrabold text-secondary">
                4. Photo of Problem (Optional)
              </span>
              <div className="relative h-12 border-2 border-dashed border-slate-300 rounded-xl px-3 flex items-center justify-center gap-2 hover:bg-slate-50 cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  aria-label="Upload photo of wheelchair problem"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <Camera className="w-4 h-4 text-primary" />
                <span className="text-xs sm:text-sm font-bold text-secondary">
                  {uploadedPhotos.length > 0
                    ? `${uploadedPhotos.length} photo attached (Add more)`
                    : "Tap to attach a photo"}
                </span>
              </div>
              {uploadedPhotos.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {uploadedPhotos.map((photo, pIdx) => (
                    <span
                      key={pIdx}
                      className="inline-flex items-center gap-1 text-xs bg-slate-100 text-secondary px-2 py-1 rounded-lg font-semibold"
                    >
                      <span>{photo}</span>
                      <button
                        type="button"
                        onClick={() => removePhoto(pIdx)}
                        aria-label={`Remove ${photo}`}
                        className="text-rose-700 hover:text-rose-900"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="find-repairs-location"
                className="block text-xs sm:text-sm font-extrabold text-secondary"
              >
                5. Your Locality / Address
              </label>
              <Input
                id="find-repairs-location"
                value={userLocation}
                onChange={(e) => {
                  setUserLocation(e.target.value);
                  setLocality(e.target.value);
                }}
                placeholder="Enter your area"
                startIcon={<MapPin className="w-4 h-4 text-primary" />}
                className="h-12 text-sm"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search & Sort Strip */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex-1 max-w-lg">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search technician name, area (e.g. Okhla), or repair..."
            startIcon={<Search className="w-4 h-4" />}
            className="h-12 text-sm bg-white"
          />
        </div>

        <div className="flex items-center gap-3 justify-between sm:justify-end">
          <span className="text-sm font-extrabold text-secondary">
            {filteredProviders.length} Technicians Found
          </span>

          <select
            value={selectedSort}
            onChange={(e) => setSelectedSort(e.target.value as "distance" | "rating" | "price")}
            aria-label="Sort technicians"
            className="h-12 rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-secondary font-bold focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="distance">Nearest First</option>
            <option value="rating">Highest Rated</option>
            <option value="price">Lowest Price</option>
          </select>
        </div>
      </div>

      {/* Results: Daylight Map + Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {viewMode === "split" && (
          <div className="lg:col-span-5 lg:sticky lg:top-36 order-2 lg:order-1">
            <ProviderMap
              providers={filteredProviders}
              selectedProviderId={selectedProviderId}
              onSelectProvider={(id) => setSelectedProviderId(id)}
              onRequestService={handleOpenBooking}
              userCity={userLocation}
            />
          </div>
        )}

        <div
          className={`${
            viewMode === "split" ? "lg:col-span-7 order-1 lg:order-2" : "lg:col-span-12"
          } space-y-4`}
        >
          {filteredProviders.length > 0 ? (
            filteredProviders.map((provider) => (
              <ProviderCard
                key={provider.id}
                provider={provider}
                isSelected={provider.id === selectedProviderId}
                onSelect={() => setSelectedProviderId(provider.id)}
                onRequestService={handleOpenBooking}
              />
            ))
          ) : (
            <Card className="p-8 text-center bg-white border-2 border-slate-200 space-y-3 rounded-2xl">
              <AlertCircle className="w-10 h-10 text-amber-600 mx-auto" />
              <h3 className="text-lg font-extrabold text-secondary">
                No Technicians Match Those Filters
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Click below to clear filters and view all available wheelchair technicians in your
                city.
              </p>
              <Button
                variant="default"
                size="default"
                onClick={() => {
                  setSelectedCategory("");
                  setSelectedWheelchairType("");
                  setSearchQuery("");
                }}
                className="font-bold h-11 px-6"
              >
                Show All Technicians
              </Button>
            </Card>
          )}
        </div>
      </div>

      {/* Confirm Booking Modal (Now creates a real ticket in RepairContext!) */}
      {selectedProviderForBooking && (
        <Dialog open={bookingModalOpen} onOpenChange={setBookingModalOpen}>
          <DialogContent className="max-w-lg p-6">
            <DialogHeader>
              <DialogTitle className="text-xl font-black text-secondary">
                Book {selectedProviderForBooking.businessName}
              </DialogTitle>
              <DialogDescription className="text-sm text-slate-600">
                Confirm where you want the repair done. You will approve the exact price before
                work begins.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2 text-sm">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-600">Wheelchair Type:</span>
                  <span className="font-bold text-secondary">
                    {selectedWheelchairType || "Manual Active"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Problem:</span>
                  <span className="font-bold text-primary">
                    {selectedCategory || "General servicing"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Arrival Time:</span>
                  <span className="font-bold text-emerald-800">
                    {selectedProviderForBooking.estimatedResponseTime}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Inspection Starts At:</span>
                  <span className="font-extrabold text-secondary">
                    ₹{selectedProviderForBooking.startingPriceInr}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="font-extrabold text-secondary block">
                  Where should the repair happen?
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setServicePreference("at_home")}
                    className={`p-3.5 rounded-xl border-2 text-left transition-colors ${
                      servicePreference === "at_home"
                        ? "border-primary bg-primary-light text-primary font-bold"
                        : "border-slate-200 bg-white text-secondary"
                    }`}
                  >
                    <p className="font-extrabold text-sm">At My Home</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Technician comes to your address
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setServicePreference("workshop")}
                    className={`p-3.5 rounded-xl border-2 text-left transition-colors ${
                      servicePreference === "workshop"
                        ? "border-primary bg-primary-light text-primary font-bold"
                        : "border-slate-200 bg-white text-secondary"
                    }`}
                  >
                    <p className="font-extrabold text-sm">At Workshop</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Drop off at repair shop
                    </p>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="font-extrabold text-secondary block">How urgent is this?</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "emergency", label: "Emergency" },
                    { id: "urgent", label: "Today (Fast)" },
                    { id: "standard", label: "Normal" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setUrgency(opt.id as "standard" | "urgent" | "emergency")}
                      className={`py-2.5 px-2 rounded-xl border-2 text-xs sm:text-sm font-bold transition-colors ${
                        urgency === opt.id
                          ? "border-primary bg-primary-light text-primary"
                          : "border-slate-200 bg-white text-secondary"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex items-start gap-2.5 text-xs sm:text-sm">
                <Sparkles className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <p>
                  Need a temporary wheelchair while waiting? You can request a loaner chair from
                  AIIMS or ISIC right after booking.
                </p>
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button
                variant="outline"
                size="default"
                onClick={() => setBookingModalOpen(false)}
                disabled={isSubmittingBooking}
                className="h-11 font-bold"
              >
                Cancel
              </Button>
              <Button
                size="default"
                onClick={handleConfirmBooking}
                isLoading={isSubmittingBooking}
                className="h-11 bg-primary hover:bg-primary-hover font-extrabold text-white"
              >
                <span>Confirm &amp; Send Request</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

export default function FindRepairsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      }
    >
      <FindRepairsContent />
    </Suspense>
  );
}
