"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  HeartHandshake,
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ArrowRight,
  Info,
  RefreshCw,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { InventoryWheelchairCard } from "@/components/temporary-support/wheelchair-card";
import { RequestTemporarySupportModal } from "@/components/temporary-support/request-modal";
import { TemporaryRequestTracker } from "@/components/temporary-support/request-tracker";
import { useTemporarySupport } from "@/context/temporary-support-context";
import { useAuth } from "@/context/auth-context";
import { InventoryWheelchair } from "@/lib/supabase/types";

function TemporarySupportContent() {
  const searchParams = useSearchParams();
  const initialQ = searchParams?.get("q") || "";

  const { inventory, requests, institutions, cancelRequest, resetToDefaults } =
    useTemporarySupport();
  const { user } = useAuth();

  const [searchQuery, setSearchQuery] = useState(initialQ);
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedDrive, setSelectedDrive] = useState<string>("all");
  const [selectedInstitution, setSelectedInstitution] = useState<string>("all");
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<"catalog" | "my_requests" | "institutions">(
    "catalog"
  );

  const [selectedWheelchairForLoan, setSelectedWheelchairForLoan] =
    useState<InventoryWheelchair | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [specsModalWheelchair, setSpecsModalWheelchair] =
    useState<InventoryWheelchair | null>(null);

  useEffect(() => {
    if (initialQ) setSearchQuery(initialQ);
  }, [initialQ]);

  const filteredInventory = useMemo(() => {
    return inventory.filter((wc) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesName = wc.model_name.toLowerCase().includes(q);
        const matchesTag = wc.serial_tag.toLowerCase().includes(q);
        const matchesInst = wc.institution_name.toLowerCase().includes(q);
        const matchesType = wc.wheelchair_type.toLowerCase().includes(q);
        if (!matchesName && !matchesTag && !matchesInst && !matchesType) return false;
      }

      if (selectedDrive !== "all" && wc.manual_or_powered !== selectedDrive) {
        return false;
      }

      if (selectedType !== "all" && wc.wheelchair_type !== selectedType) {
        return false;
      }

      if (selectedInstitution !== "all" && wc.institution_id !== selectedInstitution) {
        return false;
      }

      if (onlyAvailable && wc.availability_status !== "available") {
        return false;
      }

      return true;
    });
  }, [inventory, searchQuery, selectedDrive, selectedType, selectedInstitution, onlyAvailable]);

  const wheelchairTypes = useMemo(() => {
    const set = new Set<string>();
    inventory.forEach((i) => set.add(i.wheelchair_type));
    return Array.from(set);
  }, [inventory]);

  const userRequests = useMemo(() => {
    if (!user) return [];
    return requests.filter(
      (r) =>
        r.user_id === user.id ||
        (user.email && r.user_email === user.email) ||
        (user.profile?.full_name &&
          r.user_name?.toLowerCase() === user.profile.full_name.toLowerCase()) ||
        (user.id === "user-default-01" &&
          (r.user_id === "user-default-01" || r.user_id === "usr-demo-01"))
    );
  }, [requests, user]);

  const handleRequestClick = (wc: InventoryWheelchair) => {
    setSelectedWheelchairForLoan(wc);
    setModalOpen(true);
  };

  const availableCount = inventory.filter((w) => w.availability_status === "available").length;
  const lentCount = inventory.filter((w) => w.availability_status === "currently_lent").length;

  return (
    <div className="bg-background min-h-screen">
      {/* Bright, High-Contrast Quick-Commerce Banner */}
      <section className="bg-emerald-50 border-b-2 border-emerald-200 py-8 sm:py-10">
        <div className="container mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="max-w-3xl space-y-2.5">
              <Badge variant="success" className="text-xs font-extrabold py-1 px-3">
                <HeartHandshake className="w-4 h-4 mr-1.5" />
                Temporary Loaner Wheelchairs
              </Badge>
              <h1 className="text-2xl sm:text-4xl font-black text-secondary tracking-tight">
                Borrow a Clean Wheelchair While Yours Is Being Repaired
              </h1>
              <p className="text-sm sm:text-base text-slate-800 leading-relaxed">
                Supplied directly by AIIMS, ISIC, and trusted NGOs. Free deposit when linked to your
                RepairLink repair ticket.
              </p>
            </div>

            <Button
              variant="outline"
              size="default"
              onClick={resetToDefaults}
              className="h-11 bg-white font-bold text-xs sm:text-sm self-start lg:self-auto shrink-0"
            >
              <RefreshCw className="w-4 h-4 mr-1.5" />
              Reset to 0
            </Button>
          </div>

          {/* 4 Clear Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-white border border-slate-200">
              <span className="text-xs font-bold text-slate-600 block">Total Chairs</span>
              <span className="text-2xl font-black text-secondary">{inventory.length}</span>
            </div>
            <div className="p-4 rounded-2xl bg-white border-2 border-primary">
              <span className="text-xs font-bold text-primary block">Available Right Now</span>
              <span className="text-2xl font-black text-primary">{availableCount} Ready</span>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200">
              <span className="text-xs font-bold text-slate-600 block">Currently Lent Out</span>
              <span className="text-2xl font-black text-secondary">{lentCount}</span>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-slate-200">
              <span className="text-xs font-bold text-slate-600 block">Partner Hospitals</span>
              <span className="text-2xl font-black text-secondary">{institutions.length}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
            <Info className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Safety Note:</strong> Hospital rehab staff check seat size and posture comfort
              before approving so the loaner chair fits you safely.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Big Clear Pill Tabs */}
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setActiveTab("catalog")}
            className={`px-4 py-3 rounded-xl text-sm font-extrabold border-2 transition-colors ${
              activeTab === "catalog"
                ? "bg-primary text-white border-primary"
                : "bg-white text-secondary border-slate-300 hover:bg-slate-50"
            }`}
          >
            Available Wheelchairs ({filteredInventory.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("my_requests")}
            className={`px-4 py-3 rounded-xl text-sm font-extrabold border-2 transition-colors flex items-center gap-2 ${
              activeTab === "my_requests"
                ? "bg-primary text-white border-primary"
                : "bg-white text-secondary border-slate-300 hover:bg-slate-50"
            }`}
          >
            <span>My Loan Requests</span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs ${
                activeTab === "my_requests"
                  ? "bg-white text-primary"
                  : "bg-emerald-100 text-emerald-900"
              }`}
            >
              {userRequests.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("institutions")}
            className={`px-4 py-3 rounded-xl text-sm font-extrabold border-2 transition-colors ${
              activeTab === "institutions"
                ? "bg-primary text-white border-primary"
                : "bg-white text-secondary border-slate-300 hover:bg-slate-50"
            }`}
          >
            Partner Hospitals &amp; NGOs ({institutions.length})
          </button>
        </div>

        {/* Tab 1: Catalog */}
        {activeTab === "catalog" && (
          <div className="space-y-6">
            <Card className="p-4 sm:p-5 bg-white border-2 border-slate-200 rounded-2xl space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <div className="md:col-span-5">
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search model, hospital, or wheelchair type..."
                    startIcon={<Search className="w-4 h-4" />}
                    className="h-12 text-sm"
                  />
                </div>

                <div className="md:col-span-2">
                  <select
                    value={selectedDrive}
                    onChange={(e) => setSelectedDrive(e.target.value)}
                    aria-label="Filter by manual or electric"
                    className="w-full h-12 px-3 text-sm rounded-xl border border-slate-300 bg-white font-bold text-secondary"
                  >
                    <option value="all">Manual &amp; Electric</option>
                    <option value="manual">Manual Only</option>
                    <option value="powered">Electric Only</option>
                  </select>
                </div>

                <div className="md:col-span-3">
                  <select
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    aria-label="Filter by wheelchair type"
                    className="w-full h-12 px-3 text-sm rounded-xl border border-slate-300 bg-white font-bold text-secondary"
                  >
                    <option value="all">All Chair Types</option>
                    {wheelchairTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2 flex items-center md:justify-end">
                  <label className="flex items-center gap-2 text-sm font-bold text-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={onlyAvailable}
                      onChange={(e) => setOnlyAvailable(e.target.checked)}
                      className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary"
                    />
                    <span>Available Only</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold text-slate-600 uppercase">Hospital:</span>
                <button
                  type="button"
                  onClick={() => setSelectedInstitution("all")}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                    selectedInstitution === "all"
                      ? "bg-secondary text-white"
                      : "bg-slate-100 text-secondary hover:bg-slate-200"
                  }`}
                >
                  All Centres
                </button>
                {institutions.map((inst) => {
                  const liveAvail = inventory.filter(
                    (w) => w.institution_id === inst.id && w.availability_status === "available"
                  ).length;
                  return (
                    <button
                      key={inst.id}
                      type="button"
                      onClick={() => setSelectedInstitution(inst.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors ${
                        selectedInstitution === inst.id
                          ? "bg-primary text-white"
                          : "bg-slate-100 text-secondary hover:bg-slate-200"
                      }`}
                    >
                      {inst.name.split(" ")[0]} ({liveAvail} ready)
                    </button>
                  );
                })}
              </div>
            </Card>

            {filteredInventory.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredInventory.map((wheelchair) => (
                  <InventoryWheelchairCard
                    key={wheelchair.id}
                    wheelchair={wheelchair}
                    onRequestLoan={handleRequestClick}
                    onViewDetails={(wc) => setSpecsModalWheelchair(wc)}
                  />
                ))}
              </div>
            ) : inventory.length === 0 ? (
              <div className="p-12 text-center bg-white rounded-2xl border-2 border-slate-200 space-y-4">
                <HeartHandshake className="w-10 h-10 text-primary mx-auto" />
                <h3 className="text-lg font-extrabold text-secondary">
                  No Loaner Wheelchairs Listed Yet (0)
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Hospitals, rehabilitation centres, and NGOs can register and add loaner
                  wheelchairs from the Institution Portal.
                </p>
                <Button asChild size="default" className="font-bold h-11 px-6">
                  <Link href="/register?role=institution">Add Chairs as Hospital / NGO</Link>
                </Button>
              </div>
            ) : (
              <div className="p-12 text-center bg-white rounded-2xl border-2 border-slate-200 space-y-4">
                <Search className="w-10 h-10 text-slate-400 mx-auto" />
                <h3 className="text-lg font-extrabold text-secondary">
                  No Wheelchairs Match Those Filters
                </h3>
                <p className="text-sm text-slate-600 max-w-sm mx-auto">
                  Tap below to see all wheelchairs in our partner hospital pool.
                </p>
                <Button
                  size="default"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedType("all");
                    setSelectedDrive("all");
                    setSelectedInstitution("all");
                    setOnlyAvailable(false);
                  }}
                  className="font-bold h-11 px-6"
                >
                  Show All Wheelchairs
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: My Requests */}
        {activeTab === "my_requests" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-secondary">Your Loaner Requests</h2>
                <p className="text-sm text-slate-600">
                  Track hospital approval, pickup instructions, and return dates.
                </p>
              </div>
              <Button onClick={() => setActiveTab("catalog")} className="h-11 font-bold">
                Browse Available Chairs
              </Button>
            </div>

            {userRequests.length > 0 ? (
              <div className="space-y-4">
                {userRequests.map((req) => (
                  <TemporaryRequestTracker key={req.id} request={req} onCancel={cancelRequest} />
                ))}
              </div>
            ) : (
              <div className="p-12 text-center bg-white rounded-2xl border-2 border-slate-200 space-y-3">
                <HeartHandshake className="w-10 h-10 text-primary mx-auto" />
                <h3 className="text-lg font-extrabold text-secondary">No Loan Requests Yet</h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Sign in or browse the available hospital wheelchairs to request one while yours is
                  being repaired.
                </p>
                <Button onClick={() => setActiveTab("catalog")} className="h-11 font-bold">
                  See Available Wheelchairs
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Partner Institutions */}
        {activeTab === "institutions" && (
          institutions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {institutions.map((inst) => {
              const instUnits = inventory.filter((w) => w.institution_id === inst.id);
              const instAvail = instUnits.filter((w) => w.availability_status === "available").length;
              return (
                <Card key={inst.id} className="p-6 bg-white border-2 border-slate-200 rounded-2xl space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Badge variant="accent" className="text-xs mb-1.5 font-bold">
                        {inst.badgeText}
                      </Badge>
                      <h3 className="text-lg font-extrabold text-secondary">{inst.name}</h3>
                      <p className="text-sm text-slate-600 mt-0.5">{inst.area}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xl font-black text-primary">
                        {instAvail} / {instUnits.length}
                      </span>
                      <span className="block text-xs font-semibold text-slate-600">Available</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm space-y-2">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span className="text-secondary">{inst.address}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary shrink-0" />
                      <span className="text-secondary">{inst.counterHours}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-primary shrink-0" />
                      <a
                        href={`tel:${inst.phone.replace(/[^+\d]/g, "")}`}
                        className="text-primary font-bold hover:underline"
                      >
                        {inst.phone}
                      </a>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-emerald-950 bg-emerald-50 p-3 rounded-xl border border-emerald-200">
                    <strong>Guidelines: </strong>
                    {inst.guidelinesSummary}
                  </p>

                  <Button
                    size="default"
                    onClick={() => {
                      setSelectedInstitution(inst.id);
                      setOnlyAvailable(false);
                      setActiveTab("catalog");
                    }}
                    className="w-full h-11 font-bold"
                  >
                    <span>See Wheelchairs at This Hospital</span>
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </Card>
              );
            })}
          </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-2xl border-2 border-slate-200 space-y-3">
              <HeartHandshake className="w-10 h-10 text-primary mx-auto" />
              <h3 className="text-lg font-extrabold text-secondary">
                No Partner Hospitals Registered Yet (0)
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Hospitals, rehab centres, and NGOs can register via the Institution Portal to list
                available loaner wheelchairs.
              </p>
            </div>
          )
        )}
      </div>

      {/* Specs Modal */}
      {specsModalWheelchair && (
        <Dialog open={true} onOpenChange={() => setSpecsModalWheelchair(null)}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto p-6 bg-white rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-xl font-black text-secondary">
                {specsModalWheelchair.model_name}
              </DialogTitle>
              <DialogDescription className="text-sm text-slate-600">
                {specsModalWheelchair.institution_name} • {specsModalWheelchair.serial_tag}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 text-sm pt-2">
              <div className="grid grid-cols-3 gap-2">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                  <span className="text-xs text-slate-600 block">Type</span>
                  <strong className="text-secondary capitalize">
                    {specsModalWheelchair.manual_or_powered}
                  </strong>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                  <span className="text-xs text-slate-600 block">Seat Width</span>
                  <strong className="text-secondary">{specsModalWheelchair.seat_width_cm} cm</strong>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-center">
                  <span className="text-xs text-slate-600 block">Max Weight</span>
                  <strong className="text-secondary">
                    {specsModalWheelchair.weight_capacity_kg} kg
                  </strong>
                </div>
              </div>

              {specsModalWheelchair.features && specsModalWheelchair.features.length > 0 && (
                <ul className="space-y-1.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  {specsModalWheelchair.features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-slate-800">
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950">
                <strong className="block text-xs uppercase mb-0.5">Lending Rules:</strong>
                <p>{specsModalWheelchair.lending_conditions}</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100 gap-2">
                <span className="font-extrabold text-secondary">
                  {specsModalWheelchair.deposit_amount === 0
                    ? "Zero Deposit"
                    : `₹${specsModalWheelchair.deposit_amount} Deposit`}
                </span>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setSpecsModalWheelchair(null)}>
                    Close
                  </Button>
                  {specsModalWheelchair.availability_status === "available" && (
                    <Button
                      className="font-bold"
                      onClick={() => {
                        const target = specsModalWheelchair;
                        setSpecsModalWheelchair(null);
                        handleRequestClick(target);
                      }}
                    >
                      Request Chair
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      <RequestTemporarySupportModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        wheelchair={selectedWheelchairForLoan}
        onSuccess={() => setActiveTab("my_requests")}
      />
    </div>
  );
}

export default function TemporarySupportPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
        </div>
      }
    >
      <TemporarySupportContent />
    </Suspense>
  );
}
