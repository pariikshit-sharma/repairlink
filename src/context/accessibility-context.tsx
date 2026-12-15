"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

export type TextScale = "normal" | "large" | "larger";

interface AccessibilityContextType {
  textScale: TextScale;
  setTextScale: (scale: TextScale) => void;
  largeText: boolean;
  toggleLargeText: () => void;
  locality: string;
  setLocality: (loc: string) => void;
}

const STORAGE_TEXT_KEY = "repairlink_large_text_v1";
const STORAGE_LOCALITY_KEY = "repairlink_locality_v1";

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

function applyTextScaleClass(scale: TextScale) {
  const root = document.documentElement;
  root.classList.remove("text-scale-large", "text-scale-larger");
  if (scale === "large") {
    root.classList.add("text-scale-large");
  } else if (scale === "larger") {
    root.classList.add("text-scale-larger");
  }
}

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [textScale, setTextScaleState] = useState<TextScale>("normal");
  const [hasHydrated, setHasHydrated] = useState(false);
  const [locality, setLocalityState] = useState("South Extension, New Delhi");

  useEffect(() => {
    try {
      const savedText = localStorage.getItem(STORAGE_TEXT_KEY);
      if (savedText === "larger") {
        setTextScaleState("larger");
        applyTextScaleClass("larger");
      } else if (savedText === "large" || savedText === "true") {
        setTextScaleState("large");
        applyTextScaleClass("large");
      }
      const savedLoc = localStorage.getItem(STORAGE_LOCALITY_KEY);
      if (savedLoc && savedLoc.trim()) {
        setLocalityState(savedLoc);
      }
    } catch {
      // ignore storage errors
    } finally {
      setHasHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    applyTextScaleClass(textScale);
    try {
      localStorage.setItem(STORAGE_TEXT_KEY, textScale);
    } catch {
      // ignore storage errors
    }
  }, [textScale, hasHydrated]);

  const setTextScale = useCallback((scale: TextScale) => {
    setTextScaleState(scale);
  }, []);

  const toggleLargeText = useCallback(() => {
    setTextScaleState((prev) => {
      if (prev === "normal") return "large";
      if (prev === "large") return "larger";
      return "normal";
    });
  }, []);

  const setLocality = useCallback((loc: string) => {
    const clean = loc.trim() || "South Extension, New Delhi";
    setLocalityState(clean);
    try {
      localStorage.setItem(STORAGE_LOCALITY_KEY, clean);
    } catch {
      // ignore
    }
  }, []);

  return (
    <AccessibilityContext.Provider
      value={{
        textScale,
        setTextScale,
        largeText: textScale !== "normal",
        toggleLargeText,
        locality,
        setLocality,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error("useAccessibility must be used within an AccessibilityProvider");
  }
  return ctx;
}
