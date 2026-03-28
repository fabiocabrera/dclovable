import { seedSimulations } from "@/data/seed";
import { buildSimulationRecord } from "@/lib/simulation-calculations";
import { Simulation, SimulationFormValues } from "@/types/simulation";
import { readStorage, writeStorage } from "./storage";

const SIMULATIONS_KEY = "domus-capital:simulations";

export function bootstrapSimulations(): void {
  const simulations = readStorage<Simulation[]>(SIMULATIONS_KEY, []);
  if (simulations.length === 0) {
    writeStorage(SIMULATIONS_KEY, seedSimulations);
  }
}

export function listSimulations(userId: string): Simulation[] {
  return readStorage<Simulation[]>(SIMULATIONS_KEY, [])
    .filter((simulation) => simulation.userId === userId)
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

export function getSimulationById(userId: string, simulationId: string): Simulation | undefined {
  return listSimulations(userId).find((simulation) => simulation.id === simulationId);
}

export function createSimulation(userId: string, values: SimulationFormValues): string {
  const simulations = readStorage<Simulation[]>(SIMULATIONS_KEY, []);
  const simulationId = crypto.randomUUID();
  const today = new Date().toISOString().split("T")[0];
  const record = buildSimulationRecord(simulationId, userId, {
    ...values,
    createdAt: values.createdAt || today,
    updatedAt: today,
  });

  writeStorage(SIMULATIONS_KEY, [record, ...simulations]);
  return simulationId;
}

export function updateSimulationById(
  userId: string,
  simulationId: string,
  updates: Partial<SimulationFormValues>,
): void {
  const simulations = readStorage<Simulation[]>(SIMULATIONS_KEY, []);
  const existing = simulations.find(
    (simulation) => simulation.id === simulationId && simulation.userId === userId,
  );

  if (!existing) {
    return;
  }

  const today = new Date().toISOString().split("T")[0];
  const mergedValues: SimulationFormValues = {
    name: existing.name,
    createdAt: existing.createdAt,
    propertyValue: existing.propertyValue,
    fgtsValue: existing.fgtsValue,
    ownResources: existing.ownResources,
    itbiMode: existing.itbiMode,
    itbiValue: existing.itbiValue,
    cartorioMode: existing.cartorioMode,
    cartorioValue: existing.cartorioValue,
    assessoriaMode: existing.assessoriaMode,
    assessoriaValue: existing.assessoriaValue,
    reformaValue: existing.reformaValue,
    condominioValue: existing.condominioValue,
    iptuMode: existing.iptuMode,
    iptuValue: existing.iptuValue,
    outrasDespesasMode: existing.outrasDespesasMode,
    outrasDespesasValue: existing.outrasDespesasValue,
    saleValue: existing.saleValue,
    corretorMode: existing.corretorMode,
    corretorValue: existing.corretorValue,
    status: existing.status,
    ...updates,
    updatedAt: today,
  };

  const updatedRecord = buildSimulationRecord(simulationId, userId, mergedValues);
  writeStorage(
    SIMULATIONS_KEY,
    simulations.map((simulation) =>
      simulation.id === simulationId ? updatedRecord : simulation,
    ),
  );
}

export function deleteSimulationById(userId: string, simulationId: string): void {
  const simulations = readStorage<Simulation[]>(SIMULATIONS_KEY, []);
  writeStorage(
    SIMULATIONS_KEY,
    simulations.filter(
      (simulation) => !(simulation.id === simulationId && simulation.userId === userId),
    ),
  );
}

export function duplicateSimulationById(userId: string, simulationId: string): string {
  const simulation = getSimulationById(userId, simulationId);
  if (!simulation) {
    return "";
  }

  return createSimulation(userId, {
    name: `${simulation.name} (cópia)`,
    createdAt: new Date().toISOString().split("T")[0],
    updatedAt: new Date().toISOString().split("T")[0],
    propertyValue: simulation.propertyValue,
    fgtsValue: simulation.fgtsValue,
    ownResources: simulation.ownResources,
    itbiMode: simulation.itbiMode,
    itbiValue: simulation.itbiValue,
    cartorioMode: simulation.cartorioMode,
    cartorioValue: simulation.cartorioValue,
    assessoriaMode: simulation.assessoriaMode,
    assessoriaValue: simulation.assessoriaValue,
    reformaValue: simulation.reformaValue,
    condominioValue: simulation.condominioValue,
    iptuMode: simulation.iptuMode,
    iptuValue: simulation.iptuValue,
    outrasDespesasMode: simulation.outrasDespesasMode,
    outrasDespesasValue: simulation.outrasDespesasValue,
    saleValue: simulation.saleValue,
    corretorMode: simulation.corretorMode,
    corretorValue: simulation.corretorValue,
    status: "rascunho",
  });
}
