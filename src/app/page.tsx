import React from "react";
import { Hero } from "@/components/landing/hero";
import { QuickActions } from "@/components/landing/quick-actions";
import { NearbyTechniciansShelf } from "@/components/landing/nearby-technicians";
import { TemporaryMobilitySpotlight } from "@/components/landing/temporary-mobility-spotlight";
import { HowItWorks } from "@/components/landing/how-it-works";
import { WhoWeServe } from "@/components/landing/who-we-serve";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Hero />
      <QuickActions />
      <NearbyTechniciansShelf />
      <TemporaryMobilitySpotlight />
      <HowItWorks />
      <WhoWeServe />
    </div>
  );
}
