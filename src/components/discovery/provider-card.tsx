import React from "react";
import Link from "next/link";
import {
  Wrench,
  ShieldCheck,
  Star,
  MapPin,
  Clock,
  ArrowRight,
  PhoneCall,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProviderItem } from "@/lib/data/providers";
import { cn } from "@/lib/utils";

interface ProviderCardProps {
  provider: ProviderItem;
  isSelected?: boolean;
  onSelect?: () => void;
  onRequestService?: (provider: ProviderItem) => void;
}

export function ProviderCard({
  provider,
  isSelected = false,
  onSelect,
  onRequestService,
}: ProviderCardProps) {
  return (
    <Card
      onClick={onSelect}
      className={cn(
        "p-5 rounded-2xl border-2 transition-all duration-150 bg-white cursor-pointer relative",
        isSelected
          ? "border-primary ring-2 ring-primary/20 shadow-card bg-primary-light/20"
          : "border-slate-200 shadow-subtle hover:border-slate-300"
      )}
    >
      {/* Top Row: Quick-Commerce ETA + Rating */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-100 text-amber-950 text-xs font-extrabold">
            <Clock className="w-3.5 h-3.5 text-amber-800" />
            Arrives in {provider.estimatedResponseTime}
          </span>
          {provider.isVerified && (
            <Badge variant="success" className="text-xs py-1 px-2.5 font-bold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified
            </Badge>
          )}
        </div>

        <div className="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg text-xs font-extrabold text-emerald-950">
          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
          <span>{provider.rating.toFixed(1)}</span>
          <span className="text-slate-600 font-semibold">({provider.reviewCount})</span>
        </div>
      </div>

      {/* Business Name & Lead Tech */}
      <div className="flex items-start gap-3 mb-3">
        <div className="w-12 h-12 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0 border border-primary/20">
          <Wrench className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <h3 className="text-lg font-extrabold text-secondary leading-snug">
            {provider.businessName}
          </h3>
          <p className="text-sm text-slate-700 font-medium mt-0.5">
            Technician: <strong className="text-secondary">{provider.name}</strong> •{" "}
            {provider.experienceYears} experience
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-slate-700 mt-1.5 font-semibold">
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4 text-primary shrink-0" />
              <span>
                {provider.location.neighborhood} ({provider.distanceKm} km away)
              </span>
            </span>
            <a
              href={`tel:${provider.phone.replace(/[^+\d]/g, "")}`}
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 text-primary hover:underline"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>{provider.phone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Services Offered */}
      <div className="space-y-2 py-3 border-t border-slate-100">
        <div className="flex items-center justify-between text-sm">
          <span className="font-bold text-slate-700">Repairs Covered:</span>
          <span className="font-black text-secondary text-base">
            Starts ₹{provider.startingPriceInr}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {provider.servicesOffered.map((service, idx) => (
            <span
              key={idx}
              className="text-xs bg-slate-100 text-secondary px-2.5 py-1 rounded-lg font-semibold"
            >
              {service}
            </span>
          ))}
        </div>
      </div>

      {/* Action Buttons Row */}
      <div className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <Button
          variant="outline"
          size="default"
          asChild
          className="h-11 text-sm font-bold text-secondary border-2 border-slate-300 hover:bg-slate-50"
        >
          <Link href={`/providers/${provider.id}`} onClick={(e) => e.stopPropagation()}>
            View Profile &amp; Reviews
          </Link>
        </Button>

        <Button
          size="default"
          onClick={(e) => {
            e.stopPropagation();
            if (onRequestService) onRequestService(provider);
          }}
          className="h-11 text-sm font-extrabold bg-primary hover:bg-primary-hover text-white"
        >
          <span>Book Technician</span>
          <ArrowRight className="w-4 h-4 ml-1.5" />
        </Button>
      </div>
    </Card>
  );
}
