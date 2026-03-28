export type CalculationMode = "auto" | "manual";
export type SimulationStatus = "rascunho" | "concluída" | "arquivada";

export interface SimulationItem {
  id: string;
  simulationId: string;
  label: string;
  key: string;
  value: number;
  isManual: boolean;
  autoRule: string;
  createdAt: string;
}

export interface Simulation {
  id: string;
  userId: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  propertyValue: number;
  fgtsValue: number;
  ownResources: number;
  itbiMode: CalculationMode;
  itbiValue: number;
  cartorioMode: CalculationMode;
  cartorioValue: number;
  assessoriaMode: CalculationMode;
  assessoriaValue: number;
  reformaValue: number;
  condominioValue: number;
  iptuMode: CalculationMode;
  iptuValue: number;
  outrasDespesasMode: CalculationMode;
  outrasDespesasValue: number;
  saleValue: number;
  corretorMode: CalculationMode;
  corretorValue: number;
  totalCost: number;
  profitAfterTax: number;
  roi: number;
  status: SimulationStatus;
  items: SimulationItem[];
}

export interface SimulationCalculation {
  ownResources: number;
  itbi: number;
  cartorio: number;
  assessoria: number;
  reforma: number;
  condominio: number;
  iptu: number;
  outras: number;
  corretor: number;
  totalCosts: number;
  totalInvested: number;
  saleNet: number;
  grossProfit: number;
  tax: number;
  netProfit: number;
  taxableBalance: number;
  roi: number;
}

export type SimulationFormValues = Omit<
  Simulation,
  "id" | "userId" | "totalCost" | "profitAfterTax" | "roi" | "items"
>;
