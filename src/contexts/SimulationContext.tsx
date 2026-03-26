import React, { createContext, useContext, useState, useCallback } from 'react';
import { Simulation, mockSimulations, getDefaultSimulation } from '@/data/mockData';

interface SimulationContextType {
  simulations: Simulation[];
  addSimulation: (sim: Omit<Simulation, 'id'>) => string;
  updateSimulation: (id: string, sim: Partial<Simulation>) => void;
  deleteSimulation: (id: string) => void;
  duplicateSimulation: (id: string) => string;
  getSimulation: (id: string) => Simulation | undefined;
}

const SimulationContext = createContext<SimulationContextType | null>(null);

export function SimulationProvider({ children }: { children: React.ReactNode }) {
  const [simulations, setSimulations] = useState<Simulation[]>(mockSimulations);

  const addSimulation = useCallback((sim: Omit<Simulation, 'id'>) => {
    const id = Date.now().toString();
    setSimulations(prev => [{ ...sim, id }, ...prev]);
    return id;
  }, []);

  const updateSimulation = useCallback((id: string, updates: Partial<Simulation>) => {
    setSimulations(prev => prev.map(s => s.id === id ? { ...s, ...updates, updatedAt: new Date().toISOString().split('T')[0] } : s));
  }, []);

  const deleteSimulation = useCallback((id: string) => {
    setSimulations(prev => prev.filter(s => s.id !== id));
  }, []);

  const duplicateSimulation = useCallback((id: string) => {
    const original = simulations.find(s => s.id === id);
    if (!original) return '';
    const newId = Date.now().toString();
    const copy: Simulation = {
      ...original,
      id: newId,
      name: `${original.name} (cópia)`,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      status: 'rascunho',
    };
    setSimulations(prev => [copy, ...prev]);
    return newId;
  }, [simulations]);

  const getSimulation = useCallback((id: string) => {
    return simulations.find(s => s.id === id);
  }, [simulations]);

  return (
    <SimulationContext.Provider value={{ simulations, addSimulation, updateSimulation, deleteSimulation, duplicateSimulation, getSimulation }}>
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulations() {
  const ctx = useContext(SimulationContext);
  if (!ctx) throw new Error('useSimulations must be used within SimulationProvider');
  return ctx;
}
