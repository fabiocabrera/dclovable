import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  createSimulation,
  deleteSimulationById,
  duplicateSimulationById,
  getSimulationById,
  listSimulations,
  updateSimulationById,
} from "@/services/simulation-service";
import { Simulation, SimulationFormValues } from "@/types/simulation";

interface SimulationContextType {
  simulations: Simulation[];
  addSimulation: (sim: SimulationFormValues) => string;
  updateSimulation: (id: string, sim: Partial<SimulationFormValues>) => void;
  deleteSimulation: (id: string) => void;
  duplicateSimulation: (id: string) => string;
  getSimulation: (id: string) => Simulation | undefined;
  refreshSimulations: () => void;
}

const SimulationContext = createContext<SimulationContextType | null>(null);

export function SimulationProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? "";
  const [simulations, setSimulations] = useState<Simulation[]>([]);

  const refreshSimulations = useCallback(() => {
    if (!userId) {
      setSimulations([]);
      return;
    }

    setSimulations(listSimulations(userId));
  }, [userId]);

  useEffect(() => {
    refreshSimulations();
  }, [refreshSimulations]);

  const value = useMemo<SimulationContextType>(
    () => ({
      simulations,
      addSimulation: (simulation) => {
        const newId = createSimulation(userId, simulation);
        refreshSimulations();
        return newId;
      },
      updateSimulation: (id, updates) => {
        updateSimulationById(userId, id, updates);
        refreshSimulations();
      },
      deleteSimulation: (id) => {
        deleteSimulationById(userId, id);
        refreshSimulations();
      },
      duplicateSimulation: (id) => {
        const newId = duplicateSimulationById(userId, id);
        refreshSimulations();
        return newId;
      },
      getSimulation: (id) => getSimulationById(userId, id),
      refreshSimulations,
    }),
    [refreshSimulations, simulations, userId],
  );

  return <SimulationContext.Provider value={value}>{children}</SimulationContext.Provider>;
}

export function useSimulations() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error("useSimulations must be used within SimulationProvider");
  return ctx;
}
