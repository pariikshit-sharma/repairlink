"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Wrench,
  Clock,
  AlertCircle,
  Phone,
  MapPin,
  ArrowLeft,
  HeartHandshake,
  Star,
  Check,
  X,
} from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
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
import { useRepairs, STATUS_CONFIG } from "@/context/repair-context";
import { MOCK_PROVIDERS } from "@/lib/data/providers";
import { RepairLifecycleStatus } from "@/lib/supabase/types";
import { APP_CONFIG } from "@/lib/constants";
import { toast } from "sonner";

export default function RepairTrackingPage() {
  const params = useParams();
  const ticketId = (params?.id as string) || "";

  const {
    getRepairById,
    userAcceptQuotation,
    userDeclineQuotation,
    updateRepairStatus,
    cancelRepairRequest,
    submitReview,
  } = useRepairs();

  const repair = getRepairById(ticketId);

  const [declineModalOpen, setDeclineModalOpen] = useState(false);
  const [declineReason, setDeclineReason] = useState("");
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  if (!repair) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-600 mx-auto" />
        <h1 className="text-2xl font-black text-secondary">Repair Ticket Not Found</h1>
        <p className="text-base text-slate-600">
          We couldn&apos;t find ticket <strong>#{ticketId}</strong>. Check your dashboard or book
          a new repair.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button asChild size="lg" className="font-bold">
            <Link href="/dashboard/user?tab=requests">See My Repairs</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="font-bold">
            <Link href="/book-repair">Book New Repair</Link>
          </Button>
        </div>
      </div>
    );
  }

  const matchedProvider =
    MOCK_PROVIDERS.find(
      (p) =>
        p.id === repair.provider_id ||
        p.businessName.toLowerCase() === (repair.provider_name || "").toLowerCase()
    ) || null;

  const techName = matchedProvider?.name || "Assigned Wheelchair Technician";
  const techPhone = matchedProvider?.phone || APP_CONFIG.supportPhone;

  const currentStatusConfig = STATUS_CONFIG[repair.status] || STATUS_CONFIG.request_submitted;

  const LIFECYCLE_STEPS: { key: RepairLifecycleStatus; label: string; stepNum: number }[] = [
    { key: "request_submitted", label: "1. Sent", stepNum: 1 },
    { key: "provider_reviewing", label: "2. Reviewing", stepNum: 2 },
    { key: "quotation_received", label: "3. Price Quote", stepNum: 3 },
    { key: "service_scheduled", label: "4. Visit Booked", stepNum: 4 },
    { key: "repair_in_progress", label: "5. Fixing Now", stepNum: 5 },
    { key: "repair_completed", label: "6. Fixed", stepNum: 6 },
    { key: "request_closed", label: "7. Closed", stepNum: 7 },
  ];

  const currentStepNumber = currentStatusConfig.step;

  const handleConfirmDeclineQuote = () => {
    if (!declineReason.trim()) {
      toast.error("Please enter a short reason for declining the quote.");
      return;
    }
    userDeclineQuotation(repair.id, declineReason);
    setDeclineModalOpen(false);
  };

  const handleConfirmCancel = () => {
    if (!cancelReason.trim()) {
      toast.error("Please enter a short reason for cancelling.");
      return;
    }
    cancelRepairRequest(repair.id, cancelReason);
    setCancelModalOpen(false);
  };

  const handleConfirmReview = () => {
    submitReview(repair.id, reviewRating, reviewComment);
    setReviewModalOpen(false);
  };

  const canApproveQuote =
    repair.quotation?.status === "pending" &&
    (repair.status === "quotation_received" || repair.status === "awaiting_user_approval");

  const canCancel =
    repair.status === "request_submitted" ||
    repair.status === "provider_reviewing" ||
    repair.status === "quotation_received" ||
    repair.status === "awaiting_user_approval";

  return (
    <div className="container mx-auto max-w-5xl px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border-2 border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <Button variant="outline" size="sm" asChild className="h-9 text-xs font-bold mb-1">
            <Link href="/dashboard/user?tab=requests" className="inline-flex items-center gap-1.5">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to My Repairs</span>
            </Link>
          </Button>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black text-secondary tracking-tight">
              Repair #{repair.ticket_number}
            </h1>
            <Badge
              variant={
                repair.status === "cancelled"
                  ? "destructive"
                  : repair.status === "request_closed" || repair.status === "repair_completed"
                  ? "success"
                  : "default"
              }
              className="text-xs sm:text-sm font-extrabold py-1 px-3"
            >
              {currentStatusConfig.label}
            </Badge>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 font-medium">
            Booked on{" "}
            {new Date(repair.created_at).toLocaleDateString("en-IN", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}{" "}
            • Mode: <strong>{repair.service_preference.replace("_", " ").toUpperCase()}</strong>
          </p>
        </div>

        {/* Plain-English Next Step Actions */}
        {(repair.status === "service_scheduled" ||
          repair.status === "repair_in_progress" ||
          repair.status === "repair_completed") && (
          <div className="flex flex-wrap items-center gap-2">
            {repair.status === "service_scheduled" && (
              <Button
                size="default"
                onClick={() => updateRepairStatus(repair.id, "repair_in_progress")}
                className="h-11 bg-primary text-white font-bold"
              >
                Mark Technician Arrived &amp; Fixing
              </Button>
            )}
            {repair.status === "repair_in_progress" && (
              <Button
                size="default"
                onClick={() => updateRepairStatus(repair.id, "repair_completed")}
                className="h-11 bg-primary text-white font-bold"
              >
                Mark Wheelchair Fixed ✓
              </Button>
            )}
            {repair.status === "repair_completed" && (
              <Button
                size="default"
                onClick={() => setReviewModalOpen(true)}
                className="h-11 bg-primary text-white font-bold"
              >
                Rate Service &amp; Close Ticket ★
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Progress Timeline */}
      <Card className="p-5 sm:p-6 bg-white border-2 border-slate-200 rounded-2xl">
        <h2 className="text-sm sm:text-base font-extrabold text-secondary mb-5">
          Where Is Your Repair Right Now?
        </h2>

        {repair.status === "cancelled" ? (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-sm flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-extrabold">This repair request was cancelled.</p>
              <p className="text-xs sm:text-sm mt-0.5">
                Reason: {repair.cancellation_reason || "Cancelled by user"}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {LIFECYCLE_STEPS.map((step) => {
              const isPassed = step.stepNum <= currentStepNumber;
              const isCurrent = step.stepNum === currentStepNumber;

              return (
                <div
                  key={step.key}
                  className={`p-3 rounded-xl border-2 text-center flex flex-col items-center justify-center gap-1.5 ${
                    isCurrent
                      ? "border-primary bg-primary-light text-primary"
                      : isPassed
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : "border-slate-200 bg-slate-50 text-slate-500"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center font-extrabold text-xs ${
                      isCurrent
                        ? "bg-primary text-white"
                        : isPassed
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {isPassed && !isCurrent ? <Check className="w-4 h-4 stroke-[3]" /> : step.stepNum}
                  </div>
                  <span className="text-xs font-extrabold leading-tight">{step.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Repair Summary */}
          <Card className="p-5 sm:p-6 bg-white border-2 border-slate-200 rounded-2xl space-y-4">
            <h3 className="text-lg font-extrabold text-secondary">Wheelchair &amp; Problem Details</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm">
              <div>
                <span className="text-xs font-semibold text-slate-600">Wheelchair:</span>
                <p className="font-extrabold text-secondary">
                  {repair.wheelchair_summary.brand} {repair.wheelchair_summary.model}
                </p>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-600">Problem:</span>
                <p className="font-extrabold text-primary">{repair.issue_category}</p>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-600">Where:</span>
                <p className="font-extrabold text-secondary uppercase">
                  {repair.service_preference.replace("_", " ")}
                </p>
              </div>
              <div>
                <span className="text-xs font-semibold text-slate-600">Workshop:</span>
                <p className="font-extrabold text-secondary">
                  {repair.provider_name || "Matching Nearest Technician"}
                </p>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-600">What You Reported:</span>
              <p className="text-sm text-secondary bg-slate-50 p-3.5 rounded-xl border border-slate-200 leading-relaxed">
                {repair.description}
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-700 font-medium">
              <MapPin className="w-4 h-4 text-primary shrink-0" />
              <span>
                Address: <strong className="text-secondary">{repair.service_address}</strong>
              </span>
            </div>
          </Card>

          {/* Temporary Loaner Banner */}
          <div className="p-5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary text-white flex items-center justify-center shrink-0">
                <HeartHandshake className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-extrabold">
                  Need a Temporary Loaner Wheelchair?
                </h4>
                <p className="text-xs sm:text-sm text-emerald-900 mt-0.5">
                  Borrow a free-deposit wheelchair from AIIMS or ISIC while your chair is being
                  repaired.
                </p>
              </div>
            </div>

            <Button size="default" asChild className="h-11 font-extrabold shrink-0">
              <Link href="/temporary-support">Borrow Loaner Chair</Link>
            </Button>
          </div>

          {/* History Log */}
          <Card className="p-5 sm:p-6 bg-white border-2 border-slate-200 rounded-2xl">
            <h3 className="text-lg font-extrabold text-secondary mb-3">Step-by-Step Updates</h3>
            <div className="divide-y divide-slate-100">
              {repair.status_history.map((hist) => (
                <div key={hist.id} className="py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-secondary">{hist.status_label}</span>
                    <span className="text-xs font-semibold text-slate-600">{hist.timestamp}</span>
                  </div>
                  <p className="text-sm text-slate-700">{hist.notes}</p>
                  <span className="text-xs text-slate-500">Updated by: {hist.changed_by_name}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column: Price Quote & Call Technician */}
        <div className="lg:col-span-5 space-y-6">
          {repair.quotation ? (
            <Card className="border-2 border-primary/30 bg-white shadow-card rounded-2xl p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Price Quote
                  </span>
                  <CardTitle className="text-xl font-black">Cost Breakdown</CardTitle>
                </div>
                <Badge
                  variant={
                    repair.quotation.status === "accepted"
                      ? "success"
                      : repair.quotation.status === "declined"
                      ? "destructive"
                      : "warning"
                  }
                  className="text-xs font-extrabold uppercase"
                >
                  {repair.quotation.status}
                </Badge>
              </div>

              <div className="space-y-2 divide-y divide-slate-100 text-sm">
                {repair.quotation.itemized_items.map((item) => (
                  <div key={item.id} className="flex justify-between pt-2 gap-2">
                    <span className="text-secondary font-medium">{item.title}</span>
                    <span className="font-extrabold text-secondary shrink-0">₹{item.cost}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-200 space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Parts Total:</span>
                  <span>₹{repair.quotation.parts_cost}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Labor &amp; Checkup:</span>
                  <span>₹{repair.quotation.labor_cost}</span>
                </div>
                <div className="flex justify-between text-base font-black text-secondary pt-2 border-t border-slate-200">
                  <span>Total Amount:</span>
                  <span className="text-primary text-xl">₹{repair.quotation.total_cost}</span>
                </div>
              </div>

              {repair.quotation.estimated_completion && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm flex items-center justify-between">
                  <span className="text-slate-600">Ready By:</span>
                  <strong className="text-secondary">{repair.quotation.estimated_completion}</strong>
                </div>
              )}

              {canApproveQuote && (
                <div className="pt-2 space-y-2.5">
                  <Button
                    size="lg"
                    onClick={() => userAcceptQuotation(repair.id)}
                    className="w-full bg-primary hover:bg-primary-hover text-white font-extrabold h-12 text-base"
                  >
                    <Check className="w-5 h-5 mr-1.5" />
                    <span>Approve Price (₹{repair.quotation.total_cost})</span>
                  </Button>

                  <Button
                    variant="outline"
                    size="default"
                    onClick={() => setDeclineModalOpen(true)}
                    className="w-full h-11 text-sm font-bold text-rose-700 hover:bg-rose-50 border-rose-200"
                  >
                    <X className="w-4 h-4 mr-1.5" />
                    <span>Decline Price Quote</span>
                  </Button>
                </div>
              )}
            </Card>
          ) : (
            <Card className="p-6 bg-white border-2 border-slate-200 rounded-2xl text-center space-y-3">
              <Clock className="w-10 h-10 text-amber-600 mx-auto" />
              <h3 className="text-lg font-extrabold text-secondary">Waiting for Price Quote</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                The technician is checking your request and will send an exact price list soon.
                Work will not start without your approval.
              </p>
            </Card>
          )}

          {/* Technician Contact Card (Now dynamically uses matched provider!) */}
          <Card className="p-5 bg-white border-2 border-slate-200 rounded-2xl space-y-4">
            <h4 className="font-extrabold text-secondary text-sm uppercase tracking-wider">
              Your Assigned Technician
            </h4>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0">
                <Wrench className="w-6 h-6" />
              </div>
              <div>
                <p className="font-extrabold text-base text-secondary">
                  {repair.provider_name || "Matching Nearest Technician"}
                </p>
                <p className="text-sm text-slate-600 font-medium">Technician: {techName}</p>
              </div>
            </div>

            <Button variant="outline" size="lg" asChild className="w-full h-12 text-sm font-extrabold">
              <a
                href={`tel:${techPhone.replace(/[^+\d]/g, "")}`}
                className="flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4 text-primary" />
                <span>Call Technician ({techPhone})</span>
              </a>
            </Button>
          </Card>

          {canCancel && (
            <div className="text-center pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCancelModalOpen(true)}
                className="text-sm font-bold text-rose-700 border-rose-200 hover:bg-rose-50 h-11"
              >
                Cancel This Repair Request
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Decline Quote Modal */}
      <Dialog open={declineModalOpen} onOpenChange={setDeclineModalOpen}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader>
            <DialogTitle>Decline Price Quote</DialogTitle>
            <DialogDescription>Please share why you are declining this quote:</DialogDescription>
          </DialogHeader>
          <textarea
            rows={3}
            className="w-full rounded-xl border border-slate-300 p-3 text-sm"
            placeholder="e.g. Price is higher than expected..."
            value={declineReason}
            onChange={(e) => setDeclineReason(e.target.value)}
          />
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeclineModalOpen(false)}>
              Back
            </Button>
            <Button variant="destructive" onClick={handleConfirmDeclineQuote}>
              Confirm Decline
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancel Request Modal */}
      <Dialog open={cancelModalOpen} onOpenChange={setCancelModalOpen}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader>
            <DialogTitle>Cancel Repair #{repair.ticket_number}</DialogTitle>
            <DialogDescription>Are you sure you want to cancel this repair?</DialogDescription>
          </DialogHeader>
          <textarea
            rows={3}
            className="w-full rounded-xl border border-slate-300 p-3 text-sm"
            placeholder="Reason for cancellation..."
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
          />
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setCancelModalOpen(false)}>
              Keep Repair
            </Button>
            <Button variant="destructive" onClick={handleConfirmCancel}>
              Yes, Cancel Repair
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Review Modal */}
      <Dialog open={reviewModalOpen} onOpenChange={setReviewModalOpen}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader>
            <DialogTitle>Rate Your Repair Service</DialogTitle>
            <DialogDescription>
              Tap the stars to rate how well your wheelchair was repaired.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-sm">
            <div className="flex items-center justify-center gap-2 pt-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-1.5"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= reviewRating ? "fill-amber-500 text-amber-500" : "text-slate-300"
                    }`}
                  />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm"
              placeholder="Write a short note about the technician..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
            />
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setReviewModalOpen(false)}>
              Close
            </Button>
            <Button onClick={handleConfirmReview} className="bg-primary font-bold text-white">
              Submit Rating &amp; Finish
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
