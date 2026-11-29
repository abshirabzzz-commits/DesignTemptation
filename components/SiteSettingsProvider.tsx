"use client";

import React, { createContext, useContext } from "react";
import { SiteSettingsData } from "@/types";
import { DEFAULT_SITE_SETTINGS } from "@/lib/site-settings";

const SiteSettingsContext = createContext<SiteSettingsData>(DEFAULT_SITE_SETTINGS);

export function SiteSettingsProvider({
  initialSettings,
  children,
}: {
  initialSettings: SiteSettingsData;
  children: React.ReactNode;
}) {
  return (
    <SiteSettingsContext.Provider value={initialSettings}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings(): SiteSettingsData {
  return useContext(SiteSettingsContext);
}
