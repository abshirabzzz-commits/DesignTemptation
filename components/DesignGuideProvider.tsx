"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { EstimateRequestModal } from "./EstimateRequestModal";

interface DesignGuideContextType {
  isOpen: boolean;
  openDesignGuide: () => void;
  closeDesignGuide: () => void;
}

const DesignGuideContext = createContext<DesignGuideContextType | undefined>(undefined);

export function DesignGuideProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openDesignGuide = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeDesignGuide = useCallback(() => {
    setIsOpen(false);
  }, []);

  return (
    <DesignGuideContext.Provider value={{ isOpen, openDesignGuide, closeDesignGuide }}>
      {children}
      <EstimateRequestModal isOpen={isOpen} onClose={closeDesignGuide} />
    </DesignGuideContext.Provider>
  );
}

export function useDesignGuide() {
  const context = useContext(DesignGuideContext);
  if (!context) {
    throw new Error("useDesignGuide must be used within a DesignGuideProvider");
  }
  return context;
}
