"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

interface AccessibilityContextType {
  largeText: boolean;
  toggleLargeText: () => void;
  locality: string;
  setLocality: (loc: string) => void;
}

const STORAGE_TEXT_KEY = "repairlink_large_text_v1";
const STORAGE_LOCALITY_KEY = "repairlink_locality_v1";

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [largeText, setLargeText] = useState(false);
  const [locality, setLocalityState] = useState("South Extension, New Delhi");

  useEffect(() => {
    try {
      const savedText = localStorage.getItem(STORAGE_TEXT_KEY);
      if (savedText === "true") {
        setLargeText(true);
        document.documentElement.classList.add("text-scale-large");
      }
      const savedLoc = localStorage.getItem(STORAGE_LOCALITY_KEY);
      if (savedLoc && savedLoc.trim()) {
        setLocalityState(savedLoc);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleLargeText = () => {
    setLargeText((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(STORAGE_TEXT_KEY, String(next));
      } catch {
        // ignore
      }
      if (next) {
        document.documentElement.classList.add("text-scale-large");
      } else {
        document.documentElement.classList.remove("text-scale-large");
      }
      return next;
    });
  };

  const setLocality = (loc: string) => {
    const clean = loc.trim() || "South Extension, New Delhi";
    setLocalityState(clean);
    try {
      localStorage.setItem(STORAGE_LOCALITY_KEY, clean);
    } catch {
      // ignore
    }
  };

  return (
    <AccessibilityContext.Provider
      value={{
        largeText,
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
