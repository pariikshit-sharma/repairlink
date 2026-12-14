"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Camera,
  CheckCircle2,
  X,
  ArrowRight,
  ArrowLeft,
  MapPin,
  Home,
  Building,
  Sparkles,
  Loader2,
  Disc,
  Wrench,
  PhoneCall,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PROBLEM_CATEGORIES, MOCK_PROVIDERS } from "@/lib/data/providers";
import { ServicePreference, WheelchairUserDetails } from "@/lib/supabase/types";
import { useRepairs } from "@/context/repair-context";
import { useAuth } from "@/context/auth-context";
import { useAccessibility } from "@/context/accessibility-context";
import { APP_CONFIG } from "@/lib/constants";
import { toast } from "sonner";

const FALLBACK_WHEELCHAIRS = [
  {
    id: "wc-1",
    type: "Manual Active",
    brand: "Ottobock",
    model: "Zenit R (Rigid Frame)",
    serial: "#OB-2024-8841",
    specs: "40 cm seat • 24-inch rear wheels",
    isPrimary: true,
  },
  {
    id: "wc-2",
    type: "Motorized / Electric",
    brand: "Karma",
    model: "Ergo Stand 100",
    serial: "#KM-2023-4102",
    specs: "24V Lithium battery • Joystick control",
    isPrimary: false,
  },
];

const QUICK_SYMPTOMS = [
  "Wheel is wobbling or tire is flat",
  "Brakes are loose or not holding",
  "Battery drains quickly or won't charge",
  "Joystick / motor not responding",
  "Seat cushion or footrest is broken",
];

function BookRepairWizardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedCategory = searchParams?.get("category") || searchParams?.get("issue") || "";
  const preselectedProviderId = searchParams?.get("providerId") || "";

  const { createRepairRequest } = useRepairs();
  const { user } = useAuth();
  const { locality } = useAccessibility();

  const userDetails = (user?.details as WheelchairUserDetails | undefined) || undefined;

  // Include user's registered wheelchair from profile if present
  const wheelchairOptions = useMemo(() => {
    if (userDetails?.wheelchair_type) {
      const userChair = {
        id: userDetails.id || "wc-user",
        type: userDetails.wheelchair_type,
        brand: userDetails.wheelchair_brand || "My Registered",
        model: userDetails.wheelchair_model || "Wheelchair",
        serial: "#REGISTERED",
        specs: userDetails.device_description || "From your RepairLink profile",
        isPrimary: true,
      };
      return [userChair, ...FALLBACK_WHEELCHAIRS.map((w) => ({ ...w, isPrimary: false }))];
    }
    return FALLBACK_WHEELCHAIRS;
  }, [userDetails]);

  // Clear 3-Step Flow (All steps directly clickable!)
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedWheelchairId, setSelectedWheelchairId] = useState(wheelchairOptions[0].id);
  const [selectedCategory, setSelectedCategory] = useState(
    preselectedCategory || "Wheel damage"
  );
  const [description, setDescription] = useState("");
  const [images, setImages] = useState<string[]>([]);

  const [providerSelectionMode, setProviderSelectionMode] = useState<"auto" | "specific">(
    preselectedProviderId ? "specific" : "auto"
  );
  const [selectedProviderId, setSelectedProviderId] = useState(
    preselectedProviderId || MOCK_PROVIDERS[0].id
  );

  const [servicePreference, setServicePreference] = useState<ServicePreference>("at_home");
  const [serviceAddress, setServiceAddress] = useState(user?.profile?.address || locality);
  const [urgency, setUrgency] = useState<"standard" | "urgent" | "emergency">("urgent");

  // Sync user's wheelchair & address once AuthContext hydrates
  useEffect(() => {
    setSelectedWheelchairId(wheelchairOptions[0].id);
  }, [wheelchairOptions]);

  useEffect(() => {
    if (user?.profile?.address) {
      setServiceAddress(user.profile.address);
    } else if (locality) {
      setServiceAddress(locality);
    }
  }, [user?.profile?.address, locality]);

  const selectedWheelchair =
    wheelchairOptions.find((w) => w.id === selectedWheelchairId) || wheelchairOptions[0];

  const selectedProvider =
    providerSelectionMode === "specific"
      ? MOCK_PROVIDERS.find((p) => p.id === selectedProviderId) || MOCK_PROVIDERS[0]
      : null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const fileName = e.target.files[0].name;
      setImages((prev) => [...prev, fileName]);
      toast.success(`Photo "${fileName}" attached.`);
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const addSymptomPhrase = (phrase: string) => {
    setDescription((prev) => {
      if (!prev.trim()) return phrase;
      if (prev.includes(phrase)) return prev;
      return `${prev.trim()}. ${phrase}`;
    });
  };

  const canProceedStep1 = !!selectedWheelchairId && !!selectedCategory;
  const canProceedStep2 = description.trim().length >= 5;
  const canSubmit = serviceAddress.trim().length >= 4;

  const handleSubmitBooking = async () => {
    if (!canSubmit) {
      toast.error("Please enter your address or area so the technician can reach you.");
      return;
    }

    setIsSubmitting(true);
    try {
      const ticketNumber = await createRepairRequest({
        wheelchair: {
          type: selectedWheelchair.type,
          brand: selectedWheelchair.brand,
          model: selectedWheelchair.model,
          serial: selectedWheelchair.serial,
        },
        issueCategory: selectedCategory,
        description: description.trim() || `${selectedCategory} repair requested`,
        images,
        userId: user?.id,
        userName: user?.profile?.full_name || (user?.email ? user.email.split("@")[0] : undefined),
        userPhone: user?.profile?.phone || undefined,
        providerId: selectedProvider ? selectedProvider.id : null,
        providerName: selectedProvider
          ? selectedProvider.businessName
          : "Auto-Match (Nearest Verified Technician)",
        servicePreference,
        serviceAddress: serviceAddress.trim(),
        urgency,
      });

      router.push(`/repairs/${ticketNumber}`);
    } catch {
      toast.error("Could not submit booking. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const stepTabs = [
    { num: 1, title: "1. Chair & Problem" },
    { num: 2, title: "2. Details & Photo" },
    { num: 3, title: "3. Address & Confirm" },
  ];

  return (
    <div className="container mx-auto max-w-4xl px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header + Phone Help */}
      <div className="bg-white rounded-2xl border-2 border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-secondary tracking-tight">
            Book a Wheelchair Repair
          </h1>
          <p className="text-sm sm:text-base text-slate-700 mt-0.5">
            3 quick steps. You will approve the price before any work starts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`tel:${APP_CONFIG.supportPhone.replace(/[^+\d]/g, "")}`}
            className="inline-flex items-center gap-1.5 h-11 px-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs sm:text-sm font-extrabold"
          >
            <PhoneCall className="w-4 h-4 text-primary" />
            <span>Call for Help</span>
          </a>
          <Button variant="outline" size="sm" asChild className="h-11 font-bold text-xs sm:text-sm">
            <Link href="/find-repairs">Browse Technicians</Link>
          </Button>
        </div>
      </div>

      {/* Clickable Step Tabs (Nothing Hidden!) */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {stepTabs.map((tab) => {
          const isCurrent = currentStep === tab.num;
          const isPassed = currentStep > tab.num;
          return (
            <button
              key={tab.num}
              type="button"
              onClick={() => setCurrentStep(tab.num)}
              className={`p-3 sm:p-4 rounded-2xl border-2 text-left transition-colors ${
                isCurrent
                  ? "border-primary bg-primary text-white font-extrabold shadow-sm"
                  : isPassed
                  ? "border-emerald-300 bg-emerald-50 text-emerald-950 font-bold"
                  : "border-slate-200 bg-white text-secondary font-bold hover:border-slate-300"
              }`}
            >
              <span className="text-xs sm:text-sm block">{tab.title}</span>
            </button>
          );
        })}
      </div>

      {/* Main Card */}
      <Card className="border-2 border-slate-200 shadow-card bg-white rounded-2xl">
        <CardHeader className="border-b border-slate-100 pb-4">
          <CardTitle className="text-xl sm:text-2xl font-black text-secondary">
            {currentStep === 1 && "Step 1: Pick Your Wheelchair & What Broke"}
            {currentStep === 2 && "Step 2: Tell Us What Happened & Choose Technician"}
            {currentStep === 3 && "Step 3: Where Should We Come? Review & Book"}
          </CardTitle>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          {/* STEP 1 */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="block text-sm font-extrabold text-secondary">
                  Which wheelchair needs repair?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {wheelchairOptions.map((wc) => {
                    const selected = selectedWheelchairId === wc.id;
                    return (
                      <button
                        key={wc.id}
                        type="button"
                        onClick={() => setSelectedWheelchairId(wc.id)}
                        className={`p-4 rounded-2xl border-2 text-left transition-colors flex flex-col justify-between gap-2 ${
                          selected
                            ? "border-primary bg-primary-light/50 ring-2 ring-primary/20"
                            : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="w-10 h-10 rounded-xl bg-primary-light text-primary flex items-center justify-center">
                            <Disc className="w-5 h-5" />
                          </div>
                          <div className="flex items-center gap-1.5">
                            {wc.isPrimary && (
                              <Badge variant="accent" className="text-xs font-bold">
                                Your Chair
                              </Badge>
                            )}
                            {selected && <CheckCircle2 className="w-5 h-5 text-primary" />}
                          </div>
                        </div>
                        <div>
                          <h4 className="text-base font-extrabold text-secondary">
                            {wc.brand} {wc.model}
                          </h4>
                          <p className="text-xs sm:text-sm font-semibold text-primary mt-0.5">
                            {wc.type}
                          </p>
                          <p className="text-xs text-slate-600 mt-1">{wc.specs}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-100">
                <label className="block text-sm font-extrabold text-secondary">
                  What is the problem?
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {PROBLEM_CATEGORIES.map((cat) => {
                    const selected = selectedCategory === cat.name;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.name)}
                        className={`p-3.5 rounded-xl border-2 text-left transition-colors ${
                          selected
                            ? "border-primary bg-primary-light text-primary font-extrabold"
                            : "border-slate-200 bg-white text-secondary hover:border-slate-300 font-bold"
                        }`}
                      >
                        <span className="text-sm block">{cat.shortName}</span>
                        <span className="text-xs text-slate-600 font-medium line-clamp-1 mt-0.5">
                          {cat.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {currentStep === 2 && (
            <div className="space-y-6">
              {/* 1-tap symptom chips for seniors who don't want to type much */}
              <div className="space-y-2.5">
                <label className="block text-sm font-extrabold text-secondary">
                  Tap common problems (adds to your description automatically):
                </label>
                <div className="flex flex-wrap gap-2">
                  {QUICK_SYMPTOMS.map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => addSymptomPhrase(sym)}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-primary-light hover:text-primary border border-slate-300 text-xs sm:text-sm font-bold text-secondary transition-colors"
                    >
                      + {sym}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="repair-description-box"
                  className="block text-sm font-extrabold text-secondary"
                >
                  Describe what went wrong *
                </label>
                <textarea
                  id="repair-description-box"
                  rows={3}
                  className="w-full rounded-xl border border-slate-300 bg-white p-3.5 text-sm sm:text-base text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Tap one of the buttons above or type in simple words..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <span className="text-xs font-semibold text-slate-600">
                  {description.trim().length >= 5
                    ? "✓ Ready"
                    : "Please tap a quick option above or type at least 5 letters"}
                </span>
              </div>

              {/* Photo Attachment */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="block text-sm font-extrabold text-secondary">
                  Attach a Photo (Optional — helps technician bring right parts)
                </label>
                <div className="relative border-2 border-dashed border-slate-300 rounded-2xl p-5 text-center hover:bg-slate-50 cursor-pointer flex flex-col items-center justify-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    aria-label="Attach damage photo"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <Camera className="w-7 h-7 text-primary mb-1.5" />
                  <p className="text-sm font-bold text-secondary">Tap here to add a photo</p>
                </div>

                {images.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {images.map((img, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs sm:text-sm font-bold text-secondary"
                      >
                        <span>{img}</span>
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          aria-label={`Remove ${img}`}
                          className="text-rose-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Technician Choice */}
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <label className="block text-sm font-extrabold text-secondary">
                  Who should fix your wheelchair?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setProviderSelectionMode("auto")}
                    className={`p-4 rounded-xl border-2 text-left transition-colors ${
                      providerSelectionMode === "auto"
                        ? "border-primary bg-primary-light text-primary font-bold"
                        : "border-slate-200 bg-white text-secondary"
                    }`}
                  >
                    <p className="text-sm font-extrabold flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" />
                      Send Nearest Verified Technician
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      Fastest option — we pick the closest top-rated technician.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setProviderSelectionMode("specific")}
                    className={`p-4 rounded-xl border-2 text-left transition-colors ${
                      providerSelectionMode === "specific"
                        ? "border-primary bg-primary-light text-primary font-bold"
                        : "border-slate-200 bg-white text-secondary"
                    }`}
                  >
                    <p className="text-sm font-extrabold flex items-center gap-1.5">
                      <Wrench className="w-4 h-4" />
                      Let Me Choose a Technician
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      Pick a specific repair shop from the list below.
                    </p>
                  </button>
                </div>

                {providerSelectionMode === "specific" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                    {MOCK_PROVIDERS.map((prov) => (
                      <button
                        key={prov.id}
                        type="button"
                        onClick={() => setSelectedProviderId(prov.id)}
                        className={`p-3.5 rounded-xl border-2 text-left flex items-start justify-between gap-2 ${
                          selectedProviderId === prov.id
                            ? "border-primary bg-primary-light/40"
                            : "border-slate-200 bg-white"
                        }`}
                      >
                        <div>
                          <p className="text-sm font-extrabold text-secondary">
                            {prov.businessName}
                          </p>
                          <p className="text-xs text-slate-600">
                            {prov.distanceKm} km away • Starts ₹{prov.startingPriceInr}
                          </p>
                          <p className="text-xs font-bold text-primary">
                            ETA {prov.estimatedResponseTime} • ★ {prov.rating}
                          </p>
                        </div>
                        {selectedProviderId === prov.id && (
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="block text-sm font-extrabold text-secondary">
                  Where should the repair happen?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setServicePreference("at_home")}
                    className={`p-4 rounded-xl border-2 text-left transition-colors ${
                      servicePreference === "at_home"
                        ? "border-primary bg-primary-light text-primary font-bold"
                        : "border-slate-200 bg-white text-secondary"
                    }`}
                  >
                    <Home className="w-5 h-5 mb-1.5" />
                    <p className="text-sm font-extrabold">At My Home</p>
                    <p className="text-xs text-slate-600 mt-0.5">Technician comes to your door</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setServicePreference("workshop")}
                    className={`p-4 rounded-xl border-2 text-left transition-colors ${
                      servicePreference === "workshop"
                        ? "border-primary bg-primary-light text-primary font-bold"
                        : "border-slate-200 bg-white text-secondary"
                    }`}
                  >
                    <Wrench className="w-5 h-5 mb-1.5" />
                    <p className="text-sm font-extrabold">At Workshop</p>
                    <p className="text-xs text-slate-600 mt-0.5">Bring chair to shop</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setServicePreference("institutional")}
                    className={`p-4 rounded-xl border-2 text-left transition-colors ${
                      servicePreference === "institutional"
                        ? "border-primary bg-primary-light text-primary font-bold"
                        : "border-slate-200 bg-white text-secondary"
                    }`}
                  >
                    <Building className="w-5 h-5 mb-1.5" />
                    <p className="text-sm font-extrabold">Hospital Counter</p>
                    <p className="text-xs text-slate-600 mt-0.5">Rehab centre repair desk</p>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Your Address or Landmark *"
                  required
                  value={serviceAddress}
                  onChange={(e) => setServiceAddress(e.target.value)}
                  placeholder="House number, street, locality"
                  startIcon={<MapPin className="w-4 h-4 text-primary" />}
                  className="h-12 text-sm"
                />

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-secondary">
                    How Urgent Is This?
                  </label>
                  <select
                    className="h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-bold text-secondary"
                    value={urgency}
                    onChange={(e) =>
                      setUrgency(e.target.value as "standard" | "urgent" | "emergency")
                    }
                  >
                    <option value="urgent">Urgent (Within 2-4 Hours)</option>
                    <option value="emergency">Emergency (Wheelchair Unusable Now)</option>
                    <option value="standard">Normal (Within 24 Hours)</option>
                  </select>
                </div>
              </div>

              {/* Clear Final Summary */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-2.5 text-sm">
                <h3 className="font-extrabold text-secondary text-base pb-2 border-b border-slate-200">
                  Summary — Please Check Before Confirming
                </h3>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">Wheelchair:</span>
                  <strong className="text-secondary text-right">
                    {selectedWheelchair.brand} {selectedWheelchair.model}
                  </strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">Problem:</span>
                  <strong className="text-primary text-right">{selectedCategory}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">Technician:</span>
                  <strong className="text-secondary text-right">
                    {selectedProvider ? selectedProvider.businessName : "Nearest Verified Tech"}
                  </strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">Address:</span>
                  <strong className="text-secondary text-right">{serviceAddress}</strong>
                </div>
                <div className="pt-2 border-t border-slate-200 text-xs sm:text-sm text-emerald-900 font-semibold">
                  ✓ No money is charged now. You will review and approve the technician&apos;s
                  price quote first.
                </div>
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          {currentStep > 1 ? (
            <Button
              variant="outline"
              size="default"
              onClick={() => setCurrentStep((s) => s - 1)}
              className="h-12 px-5 font-bold text-sm"
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              <span>Back</span>
            </Button>
          ) : (
            <div />
          )}

          {currentStep < 3 ? (
            <Button
              size="default"
              onClick={() => setCurrentStep((s) => s + 1)}
              disabled={
                (currentStep === 1 && !canProceedStep1) ||
                (currentStep === 2 && !canProceedStep2)
              }
              className="h-12 px-6 font-extrabold text-sm bg-primary hover:bg-primary-hover text-white"
            >
              <span>Next Step</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          ) : (
            <Button
              size="lg"
              onClick={handleSubmitBooking}
              isLoading={isSubmitting}
              disabled={!canSubmit}
              className="h-12 px-6 font-extrabold text-base bg-primary hover:bg-primary-hover text-white shadow-card"
            >
              <span>Confirm &amp; Book Repair</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

export default function BookRepairWizardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      }
    >
      <BookRepairWizardContent />
    </Suspense>
  );
}
