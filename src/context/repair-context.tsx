"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "sonner";
import {
  RepairRequest,
  Quotation,
  StatusHistoryEntry,
  RepairLifecycleStatus,
  ServicePreference,
  ItemizedCostItem,
} from "@/lib/supabase/types";
import { isSupabaseConfigured, createClient } from "@/lib/supabase/client";

// Human-readable labels for the 8 repair lifecycle statuses
export const STATUS_CONFIG: Record<
  RepairLifecycleStatus,
  { label: string; step: number; color: "primary" | "warning" | "success" | "error" | "default" }
> = {
  request_submitted: { label: "Request Submitted", step: 1, color: "default" },
  provider_reviewing: { label: "Provider Reviewing", step: 2, color: "warning" },
  quotation_received: { label: "Quotation Received", step: 3, color: "warning" },
  awaiting_user_approval: { label: "Awaiting User Approval", step: 3, color: "warning" },
  service_scheduled: { label: "Service Scheduled", step: 4, color: "primary" },
  repair_in_progress: { label: "Repair In Progress", step: 5, color: "primary" },
  repair_completed: { label: "Repair Completed", step: 6, color: "success" },
  request_closed: { label: "Request Closed", step: 7, color: "success" },
  cancelled: { label: "Request Cancelled", step: 0, color: "error" },
};

// Clean empty initial repair state (counts and records grow from real user bookings)
const INITIAL_REPAIR_REQUESTS: RepairRequest[] = [];

interface CreateBookingPayload {
  userId?: string;
  userName?: string;
  userPhone?: string;
  wheelchair: {
    type: string;
    brand: string;
    model: string;
    serial?: string;
  };
  issueCategory: string;
  description: string;
  images: string[];
  providerId: string | null;
  providerName: string | null;
  servicePreference: ServicePreference;
  serviceAddress: string;
  urgency?: "standard" | "urgent" | "emergency";
}

interface RepairContextType {
  repairRequests: RepairRequest[];
  activeRequest: RepairRequest | null;
  getRepairById: (id: string) => RepairRequest | undefined;
  createRepairRequest: (payload: CreateBookingPayload) => Promise<string>;
  providerAcceptRequest: (requestId: string) => void;
  providerDeclineRequest: (requestId: string, reason: string) => void;
  submitQuotation: (
    requestId: string,
    quotation: {
      partsCost: number;
      laborCost: number;
      estimatedCompletion: string;
      notes: string;
      items: ItemizedCostItem[];
    }
  ) => void;
  userAcceptQuotation: (requestId: string) => void;
  userDeclineQuotation: (requestId: string, reason: string) => void;
  updateRepairStatus: (
    requestId: string,
    nextStatus: RepairLifecycleStatus,
    notes?: string
  ) => void;
  addServiceNote: (requestId: string, note: string) => void;
  cancelRepairRequest: (requestId: string, reason: string) => void;
  submitReview: (requestId: string, rating: number, comment: string) => void;
}

const RepairContext = createContext<RepairContextType | undefined>(undefined);

export function RepairProvider({ children }: { children: React.ReactNode }) {
  const [repairRequests, setRepairRequests] = useState<RepairRequest[]>(INITIAL_REPAIR_REQUESTS);

  // Initialize from localStorage if present
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("repairlink_tickets_v2");
      if (saved) {
        try {
          setRepairRequests(JSON.parse(saved));
        } catch {
          // fallback to initial
        }
      }
    }
  }, []);

  // Save to localStorage whenever tickets change
  const syncStorage = (updated: RepairRequest[]) => {
    setRepairRequests(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("repairlink_tickets_v2", JSON.stringify(updated));
    }
  };

  const getRepairById = (id: string): RepairRequest | undefined => {
    return repairRequests.find((r) => r.id === id || r.ticket_number === id);
  };

  // 1. Create Repair Request (Step 7 submission)
  const createRepairRequest = async (payload: CreateBookingPayload): Promise<string> => {
    const randomTicketNum = `RL-2024-${Math.floor(1000 + Math.random() * 9000)}`;
    const newId = `req-${Date.now()}`;

    const newRequest: RepairRequest = {
      id: newId,
      ticket_number: randomTicketNum,
      user_id: payload.userId || "user-default-01",
      user_name: payload.userName || "Wheelchair User",
      user_phone: payload.userPhone || "",
      provider_id: payload.providerId,
      provider_name: payload.providerName || "Pending Auto-Match",
      wheelchair_summary: payload.wheelchair,
      issue_category: payload.issueCategory,
      description: payload.description,
      images: payload.images,
      service_preference: payload.servicePreference,
      service_address: payload.serviceAddress,
      status: "request_submitted",
      urgency: payload.urgency || "standard",
      quotation: null,
      status_history: [
        {
          id: `hist-${Date.now()}`,
          repair_request_id: newId,
          status: "request_submitted",
          status_label: "Request Submitted",
          changed_by_name: payload.userName ? `${payload.userName} (User)` : "Wheelchair User",
          notes: `Repair ticket generated for ${payload.wheelchair.model}. Issue: ${payload.issueCategory}.`,
          timestamp: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const updatedList = [newRequest, ...repairRequests];
    syncStorage(updatedList);
    toast.success(`Ticket #${randomTicketNum} created successfully!`);
    return randomTicketNum;
  };

  // 2. Provider Accepts Request
  const providerAcceptRequest = (requestId: string) => {
    const updated = repairRequests.map((req) => {
      if (req.id === requestId || req.ticket_number === requestId) {
        const newHist: StatusHistoryEntry = {
          id: `hist-${Date.now()}`,
          repair_request_id: req.id,
          status: "provider_reviewing",
          status_label: "Provider Reviewing",
          changed_by_name: req.provider_name || "Service Provider",
          notes: "Technician accepted job ticket and is evaluating diagnostic photos.",
          timestamp: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        };
        return {
          ...req,
          status: "provider_reviewing" as RepairLifecycleStatus,
          status_history: [...req.status_history, newHist],
          updated_at: new Date().toISOString(),
        };
      }
      return req;
    });

    syncStorage(updated);
    toast.success("Job request accepted. You can now build an itemized quotation.");
  };

  // 3. Provider Declines Request
  const providerDeclineRequest = (requestId: string, reason: string) => {
    const updated = repairRequests.map((req) => {
      if (req.id === requestId || req.ticket_number === requestId) {
        const newHist: StatusHistoryEntry = {
          id: `hist-${Date.now()}`,
          repair_request_id: req.id,
          status: "cancelled" as RepairLifecycleStatus,
          status_label: "Provider Declined",
          changed_by_name: req.provider_name || "Provider",
          notes: `Declined: ${reason}`,
          timestamp: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        };
        return {
          ...req,
          status: "cancelled" as RepairLifecycleStatus,
          cancellation_reason: reason,
          status_history: [...req.status_history, newHist],
          updated_at: new Date().toISOString(),
        };
      }
      return req;
    });

    syncStorage(updated);
    toast.info("Request declined.");
  };

  // 4. Provider Submits Quotation
  const submitQuotation = (
    requestId: string,
    quotationData: {
      partsCost: number;
      laborCost: number;
      estimatedCompletion: string;
      notes: string;
      items: ItemizedCostItem[];
    }
  ) => {
    const updated = repairRequests.map((req) => {
      if (req.id === requestId || req.ticket_number === requestId) {
        const total = quotationData.partsCost + quotationData.laborCost;
        const newQuote: Quotation = {
          id: `quote-${Date.now()}`,
          repair_request_id: req.id,
          provider_id: req.provider_id || "provider-default-02",
          provider_name: req.provider_name || "Rapid Mobility Solutions",
          parts_cost: quotationData.partsCost,
          labor_cost: quotationData.laborCost,
          total_cost: total,
          estimated_completion: quotationData.estimatedCompletion,
          notes: quotationData.notes,
          itemized_items: quotationData.items,
          status: "pending",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        const newHist: StatusHistoryEntry = {
          id: `hist-${Date.now()}`,
          repair_request_id: req.id,
          status: "quotation_received",
          status_label: `Quotation Received (₹${total})`,
          changed_by_name: req.provider_name || "Provider",
          notes: `Itemized quotation generated. Est completion: ${quotationData.estimatedCompletion}.`,
          timestamp: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        };

        return {
          ...req,
          status: "quotation_received" as RepairLifecycleStatus,
          quotation: newQuote,
          status_history: [...req.status_history, newHist],
          updated_at: new Date().toISOString(),
        };
      }
      return req;
    });

    syncStorage(updated);
    toast.success("Itemized quotation submitted to customer for approval!");
  };

  // 5. User Accepts Quotation
  const userAcceptQuotation = (requestId: string) => {
    const updated = repairRequests.map((req) => {
      if (req.id === requestId || req.ticket_number === requestId) {
        const newHist: StatusHistoryEntry = {
          id: `hist-${Date.now()}`,
          repair_request_id: req.id,
          status: "service_scheduled",
          status_label: "Quotation Approved & Service Scheduled",
          changed_by_name: req.user_name,
          notes: `User accepted quotation ₹${req.quotation?.total_cost || 0}. Doorstep technician dispatch scheduled.`,
          timestamp: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        };

        return {
          ...req,
          status: "service_scheduled" as RepairLifecycleStatus,
          quotation: req.quotation ? { ...req.quotation, status: "accepted" as const } : null,
          status_history: [...req.status_history, newHist],
          updated_at: new Date().toISOString(),
        };
      }
      return req;
    });

    syncStorage(updated);
    toast.success("Quotation approved! Technician service has been scheduled.");
  };

  // 6. User Declines Quotation
  const userDeclineQuotation = (requestId: string, reason: string) => {
    const updated = repairRequests.map((req) => {
      if (req.id === requestId || req.ticket_number === requestId) {
        const newHist: StatusHistoryEntry = {
          id: `hist-${Date.now()}`,
          repair_request_id: req.id,
          status: "cancelled" as RepairLifecycleStatus,
          status_label: "Quotation Declined by User",
          changed_by_name: req.user_name,
          notes: `Quotation rejected. Reason: ${reason}`,
          timestamp: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        };

        return {
          ...req,
          status: "cancelled" as RepairLifecycleStatus,
          cancellation_reason: reason,
          quotation: req.quotation ? { ...req.quotation, status: "declined" as const } : null,
          status_history: [...req.status_history, newHist],
          updated_at: new Date().toISOString(),
        };
      }
      return req;
    });

    syncStorage(updated);
    toast.info("Quotation declined.");
  };

  // 7. Update Repair Status Milestone
  const updateRepairStatus = (
    requestId: string,
    nextStatus: RepairLifecycleStatus,
    notes?: string
  ) => {
    const updated = repairRequests.map((req) => {
      if (req.id === requestId || req.ticket_number === requestId) {
        const config = STATUS_CONFIG[nextStatus];
        const newHist: StatusHistoryEntry = {
          id: `hist-${Date.now()}`,
          repair_request_id: req.id,
          status: nextStatus,
          status_label: config.label,
          changed_by_name: req.provider_name || "Technician",
          notes: notes || `Milestone reached: ${config.label}`,
          timestamp: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        };

        return {
          ...req,
          status: nextStatus,
          status_history: [...req.status_history, newHist],
          updated_at: new Date().toISOString(),
        };
      }
      return req;
    });

    syncStorage(updated);
    toast.success(`Milestone updated to "${STATUS_CONFIG[nextStatus].label}"`);
  };

  // 7b. Add Provider Diagnostic / Service Note without altering lifecycle stage
  const addServiceNote = (requestId: string, note: string) => {
    if (!note.trim()) return;
    const updated = repairRequests.map((req) => {
      if (req.id === requestId || req.ticket_number === requestId) {
        const config = STATUS_CONFIG[req.status];
        const newHist: StatusHistoryEntry = {
          id: `hist-${Date.now()}`,
          repair_request_id: req.id,
          status: req.status,
          status_label: `Technician Note (${config.label})`,
          changed_by_name: req.provider_name || "Technician",
          notes: note.trim(),
          timestamp: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        };

        return {
          ...req,
          status_history: [...req.status_history, newHist],
          updated_at: new Date().toISOString(),
        };
      }
      return req;
    });

    syncStorage(updated);
    toast.success("Service progress note recorded");
  };

  // 8. Cancel Request (Where permitted)
  const cancelRepairRequest = (requestId: string, reason: string) => {
    const updated = repairRequests.map((req) => {
      if (req.id === requestId || req.ticket_number === requestId) {
        const newHist: StatusHistoryEntry = {
          id: `hist-${Date.now()}`,
          repair_request_id: req.id,
          status: "cancelled" as RepairLifecycleStatus,
          status_label: "Request Cancelled",
          changed_by_name: "Customer",
          notes: `Cancelled by user. Reason: ${reason}`,
          timestamp: new Date().toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        };

        return {
          ...req,
          status: "cancelled" as RepairLifecycleStatus,
          cancellation_reason: reason,
          status_history: [...req.status_history, newHist],
          updated_at: new Date().toISOString(),
        };
      }
      return req;
    });

    syncStorage(updated);
    toast.info("Repair request has been cancelled.");
  };

  // 9. Submit Review for Completed Repair
  const submitReview = (requestId: string, rating: number, comment: string) => {
    const updated = repairRequests.map((req) => {
      if (req.id === requestId || req.ticket_number === requestId) {
        return {
          ...req,
          rating,
          review_comment: comment,
          status: "request_closed" as RepairLifecycleStatus,
          updated_at: new Date().toISOString(),
        };
      }
      return req;
    });

    syncStorage(updated);
    toast.success("Thank you for reviewing the completed service!");
  };

  const activeRequest =
    repairRequests.find((r) => r.status !== "request_closed" && r.status !== "cancelled") || null;

  return (
    <RepairContext.Provider
      value={{
        repairRequests,
        activeRequest,
        getRepairById,
        createRepairRequest,
        providerAcceptRequest,
        providerDeclineRequest,
        submitQuotation,
        userAcceptQuotation,
        userDeclineQuotation,
        updateRepairStatus,
        addServiceNote,
        cancelRepairRequest,
        submitReview,
      }}
    >
      {children}
    </RepairContext.Provider>
  );
}

export function useRepairs() {
  const context = useContext(RepairContext);
  if (!context) {
    throw new Error("useRepairs must be used within a RepairProvider");
  }
  return context;
}
