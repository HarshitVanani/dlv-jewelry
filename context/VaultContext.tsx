'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface DiamondLot {
  lotId: string;
  shape: string;
  carat: number;
  color: string;
  clarity: string;
  cut: string;
}

interface VaultContextType {
  savedLots: DiamondLot[];
  toggleLotAllocation: (lot: DiamondLot) => void;
  isAllocated: (lotId: string) => boolean;
}

const VaultContext = createContext<VaultContextType | undefined>(undefined);

export function VaultProvider({ children }: { children: ReactNode }) {
  const [savedLots, setSavedLots] = useState<DiamondLot[]>([]);

  const toggleLotAllocation = (lot: DiamondLot) => {
    setSavedLots((prev) => {
      const exists = prev.some((item) => item.lotId === lot.lotId);
      if (exists) {
        return prev.filter((item) => item.lotId !== lot.lotId);
      } else {
        return [...prev, lot];
      }
    });
  };

  const isAllocated = (lotId: string) => {
    return savedLots.some((item) => item.lotId === lotId);
  };

  return (
    <VaultContext.Provider value={{ savedLots, toggleLotAllocation, isAllocated }}>
      {children}
    </VaultContext.Provider>
  );
}

export function useVault() {
  const context = useContext(VaultContext);
  if (!context) {
    throw new Error('useVault must be used within a VaultProvider framework');
  }
  return context;
}