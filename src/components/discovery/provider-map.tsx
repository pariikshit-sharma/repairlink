"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  MapPin,
  Navigation,
  Star,
  Clock,
  Wrench,
  ArrowRight,
  PhoneCall,
} from "lucide-react";
import { ProviderItem } from "@/lib/data/providers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ProviderMapProps {
  providers: ProviderItem[];
  selectedProviderId: string | null;
  onSelectProvider: (id: string) => void;
  userCity?: string;
  onRequestService?: (provider: ProviderItem) => void;
}

const PIN_POSITIONS = [
  { top: "24%", left: "68%" },
  { top: "58%", left: "26%" },
  { top: "68%", left: "74%" },
  { top: "30%", left: "28%" },
  { top: "48%", left: "55%" },
];

export function ProviderMap({
  providers,
  selectedProviderId,
  onSelectProvider,
  userCity = "New Delhi",
  onRequestService,
}: ProviderMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [mapError, setMapError] = useState(false);

  const selectedProvider =
    providers.find((p) => p.id === selectedProviderId) || providers[0] || null;

  const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;

  useEffect(() => {
    if (!mapboxToken || mapboxToken.includes("example") || mapboxToken.length < 15) {
      setMapError(true);
      return;
    }

    let isMounted = true;
    async function initMapbox() {
      try {
        const mapboxgl = (await import("mapbox-gl")).default;
        // @ts-ignore
        mapboxgl.accessToken = mapboxToken;

        if (mapContainerRef.current && isMounted) {
          const map = new mapboxgl.Map({
            container: mapContainerRef.current,
            style: "mapbox://styles/mapbox/streets-v12",
            center: [77.22, 28.55],
            zoom: 11,
          });

          map.addControl(new mapboxgl.NavigationControl(), "top-right");

          providers.forEach((prov) => {
            const el = document.createElement("div");
            el.className = "cursor-pointer";
            el.innerHTML = `
              <div style="background-color: #0C831F; border: 2px solid white; border-radius: 9999px; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.2);">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
                </svg>
              </div>
            `;

            el.addEventListener("click", () => onSelectProvider(prov.id));

            new mapboxgl.Marker(el)
              .setLngLat([prov.location.lng, prov.location.lat])
              .setPopup(
                new mapboxgl.Popup({ offset: 25 }).setHTML(`
                  <div style="padding: 4px; font-family: sans-serif;">
                    <strong style="color: #17253D; font-size: 13px;">${prov.businessName}</strong>
                    <p style="font-size: 12px; color: #475569; margin: 2px 0;">${prov.location.neighborhood} • ${prov.distanceKm} km</p>
                    <span style="color: #0C831F; font-weight: bold; font-size: 12px;">★ ${prov.rating} (${prov.reviewCount})</span>
                  </div>
                `)
              )
              .addTo(map);
          });
        }
      } catch {
        setMapError(true);
      }
    }

    initMapbox();

    return () => {
      isMounted = false;
    };
  }, [mapboxToken, providers, onSelectProvider]);

  return (
    <div className="rounded-2xl overflow-hidden border-2 border-slate-200 bg-white shadow-subtle flex flex-col">
      {/* Top Map Header */}
      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-extrabold text-secondary">
          <Navigation className="w-4 h-4 text-primary shrink-0" />
          <span className="truncate">Technicians near {userCity}</span>
        </div>
        <Badge variant="success" className="text-xs font-bold shrink-0">
          {providers.length} Available
        </Badge>
      </div>

      {/* Daylight High-Contrast Map Canvas */}
      {!mapError && mapboxToken ? (
        <div ref={mapContainerRef} className="w-full h-[360px] sm:h-[440px]" />
      ) : (
        <div className="relative w-full h-[340px] sm:h-[400px] bg-[#EEF4F0] overflow-hidden select-none">
          {/* Clean Daylight Street Grid */}
          <svg
            className="absolute inset-0 w-full h-full opacity-60 pointer-events-none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <pattern id="daylight-grid" width="48" height="48" patternUnits="userSpaceOnUse">
                <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#CBD5E1" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#daylight-grid)" />
            <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#FFFFFF" strokeWidth="10" />
            <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#FFFFFF" strokeWidth="10" />
            <line x1="15%" y1="0" x2="85%" y2="100%" stroke="#FFFFFF" strokeWidth="6" />
          </svg>

          {/* Center User Location Pin */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-secondary text-white border-4 border-white shadow-card flex items-center justify-center">
              <MapPin className="w-5 h-5 text-amber-300" />
            </div>
            <span className="mt-1 px-2.5 py-0.5 rounded-full bg-secondary text-white text-xs font-extrabold shadow-sm whitespace-nowrap">
              You ({userCity.split(",")[0]})
            </span>
          </div>

          {/* Clickable Provider Pins */}
          {providers.map((prov, index) => {
            const pos = PIN_POSITIONS[index % PIN_POSITIONS.length];
            const isSelected = selectedProvider?.id === prov.id;

            return (
              <button
                key={prov.id}
                type="button"
                onClick={() => onSelectProvider(prov.id)}
                style={{ top: pos.top, left: pos.left }}
                className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center group focus:outline-none"
                aria-label={`Select ${prov.businessName}, ${prov.distanceKm} kilometers away`}
              >
                <span
                  className={`px-2.5 py-1 rounded-xl text-xs font-extrabold shadow-card border-2 transition-transform ${
                    isSelected
                      ? "bg-primary text-white border-white scale-110"
                      : "bg-white text-secondary border-primary hover:scale-105"
                  }`}
                >
                  {prov.distanceKm} km • ₹{prov.startingPriceInr}
                </span>
                <div
                  className={`w-3 h-3 rotate-45 -mt-1.5 border-r-2 border-b-2 ${
                    isSelected ? "bg-primary border-white" : "bg-white border-primary"
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}

      {/* Selected Provider Quick Action Card Underneath Map */}
      {selectedProvider && (
        <div className="p-4 bg-white border-t-2 border-slate-200 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h4 className="text-base font-extrabold text-secondary">
                {selectedProvider.businessName}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 font-medium">
                {selectedProvider.location.neighborhood} • {selectedProvider.distanceKm} km away
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-extrabold text-emerald-900 shrink-0">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              {selectedProvider.rating}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
            <span className="inline-flex items-center gap-1.5 font-bold text-amber-900">
              <Clock className="w-4 h-4 text-amber-700" />
              Arrives in {selectedProvider.estimatedResponseTime}
            </span>
            <a
              href={`tel:${selectedProvider.phone.replace(/[^+\d]/g, "")}`}
              className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              {selectedProvider.phone}
            </a>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="outline" size="sm" asChild className="h-11 font-bold text-xs sm:text-sm">
              <Link href={`/providers/${selectedProvider.id}`}>Full Details</Link>
            </Button>
            <Button
              size="sm"
              onClick={() => onRequestService && onRequestService(selectedProvider)}
              className="h-11 font-extrabold text-xs sm:text-sm bg-primary hover:bg-primary-hover text-white"
            >
              <Wrench className="w-4 h-4 mr-1.5" />
              <span>Book Now</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
