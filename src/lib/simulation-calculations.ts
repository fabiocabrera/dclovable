import {
  Simulation,
  SimulationCalculation,
  SimulationFormValues,
  SimulationItem,
} from "@/types/simulation";

const ITBI_RATE = 0.03;
const CARTORIO_RATE = 0.03;
const ASSESSORIA_RATE = 0.1;
const ASSESSORIA_MIN = 10000;
const IPTU_RATE = 0.01;
const OUTRAS_DESPESAS_RATE = 0.1;
const CORRETOR_RATE = 0.06;
const CAPITAL_GAINS_TAX_RATE = 0.15;

function toCurrencyNumber(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  return Math.max(0, value);
}

export function calculateOwnResources(propertyValue: number, fgtsValue: number): number {
  return Math.max(0, toCurrencyNumber(propertyValue) - toCurrencyNumber(fgtsValue));
}

export function calculateSimulation(values: Pick<
  Simulation,
  | "propertyValue"
  | "fgtsValue"
  | "itbiMode"
  | "itbiValue"
  | "cartorioMode"
  | "cartorioValue"
  | "assessoriaMode"
  | "assessoriaValue"
  | "reformaValue"
  | "condominioValue"
  | "iptuMode"
  | "iptuValue"
  | "outrasDespesasMode"
  | "outrasDespesasValue"
  | "saleValue"
  | "corretorMode"
  | "corretorValue"
>): SimulationCalculation {
  const propertyValue = toCurrencyNumber(values.propertyValue);
  const fgtsValue = toCurrencyNumber(values.fgtsValue);
  const ownResources = calculateOwnResources(propertyValue, fgtsValue);
  const itbi =
    values.itbiMode === "auto" ? propertyValue * ITBI_RATE : toCurrencyNumber(values.itbiValue);
  const cartorio =
    values.cartorioMode === "auto"
      ? propertyValue * CARTORIO_RATE
      : toCurrencyNumber(values.cartorioValue);
  const assessoria =
    values.assessoriaMode === "auto"
      ? Math.max(propertyValue * ASSESSORIA_RATE, ASSESSORIA_MIN)
      : toCurrencyNumber(values.assessoriaValue);
  const iptu =
    values.iptuMode === "auto" ? propertyValue * IPTU_RATE : toCurrencyNumber(values.iptuValue);
  const outras =
    values.outrasDespesasMode === "auto"
      ? propertyValue * OUTRAS_DESPESAS_RATE
      : toCurrencyNumber(values.outrasDespesasValue);
  const corretor =
    values.corretorMode === "auto"
      ? toCurrencyNumber(values.saleValue) * CORRETOR_RATE
      : toCurrencyNumber(values.corretorValue);

  const reforma = toCurrencyNumber(values.reformaValue);
  const condominio = toCurrencyNumber(values.condominioValue);
  const saleValue = toCurrencyNumber(values.saleValue);
  const totalCosts = itbi + cartorio + assessoria + reforma + condominio + iptu + outras;
  const totalInvested = propertyValue + totalCosts;
  const saleNet = saleValue - corretor;
  const grossProfit = saleNet - totalInvested;
  const tax = grossProfit > 0 ? grossProfit * CAPITAL_GAINS_TAX_RATE : 0;
  const taxableBalance = grossProfit - tax;
  const netProfit = taxableBalance;
  const roi = totalInvested > 0 ? (netProfit / totalInvested) * 100 : 0;

  return {
    ownResources,
    itbi,
    cartorio,
    assessoria,
    reforma,
    condominio,
    iptu,
    outras,
    corretor,
    totalCosts,
    totalInvested,
    saleNet,
    grossProfit,
    tax,
    netProfit,
    taxableBalance,
    roi,
  };
}

export function getDefaultSimulationValues(): SimulationFormValues {
  const today = new Date().toISOString().split("T")[0];

  return {
    name: "",
    createdAt: today,
    updatedAt: today,
    propertyValue: 0,
    fgtsValue: 0,
    ownResources: 0,
    itbiMode: "auto",
    itbiValue: 0,
    cartorioMode: "auto",
    cartorioValue: 0,
    assessoriaMode: "auto",
    assessoriaValue: 0,
    reformaValue: 0,
    condominioValue: 0,
    iptuMode: "auto",
    iptuValue: 0,
    outrasDespesasMode: "auto",
    outrasDespesasValue: 0,
    saleValue: 0,
    corretorMode: "auto",
    corretorValue: 0,
    status: "rascunho",
  };
}

export function buildSimulationItems(
  simulationId: string,
  values: SimulationFormValues,
  calculation: SimulationCalculation,
): SimulationItem[] {
  const createdAt = values.updatedAt;

  return [
    {
      id: `${simulationId}:itbi`,
      simulationId,
      label: "ITBI",
      key: "itbi",
      value: calculation.itbi,
      isManual: values.itbiMode === "manual",
      autoRule: "3% do valor do imóvel",
      createdAt,
    },
    {
      id: `${simulationId}:cartorio`,
      simulationId,
      label: "Cartório",
      key: "cartorio",
      value: calculation.cartorio,
      isManual: values.cartorioMode === "manual",
      autoRule: "3% do valor do imóvel",
      createdAt,
    },
    {
      id: `${simulationId}:assessoria`,
      simulationId,
      label: "Assessoria",
      key: "assessoria",
      value: calculation.assessoria,
      isManual: values.assessoriaMode === "manual",
      autoRule: "Maior entre 10% do imóvel e R$ 10.000,00",
      createdAt,
    },
    {
      id: `${simulationId}:reforma`,
      simulationId,
      label: "Reforma",
      key: "reforma",
      value: calculation.reforma,
      isManual: true,
      autoRule: "Valor informado manualmente",
      createdAt,
    },
    {
      id: `${simulationId}:condominio`,
      simulationId,
      label: "Condomínio 1 ano",
      key: "condominio",
      value: calculation.condominio,
      isManual: true,
      autoRule: "Valor informado manualmente",
      createdAt,
    },
    {
      id: `${simulationId}:iptu`,
      simulationId,
      label: "IPTU 1 ano",
      key: "iptu",
      value: calculation.iptu,
      isManual: values.iptuMode === "manual",
      autoRule: "1% do valor do imóvel",
      createdAt,
    },
    {
      id: `${simulationId}:outras-despesas`,
      simulationId,
      label: "Outras despesas",
      key: "outrasDespesas",
      value: calculation.outras,
      isManual: values.outrasDespesasMode === "manual",
      autoRule: "10% do valor do imóvel",
      createdAt,
    },
    {
      id: `${simulationId}:corretor`,
      simulationId,
      label: "Corretor",
      key: "corretor",
      value: calculation.corretor,
      isManual: values.corretorMode === "manual",
      autoRule: "6% do valor de venda",
      createdAt,
    },
  ];
}

export function buildSimulationRecord(
  simulationId: string,
  userId: string,
  values: SimulationFormValues,
): Simulation {
  const calculation = calculateSimulation(values);

  return {
    ...values,
    id: simulationId,
    userId,
    ownResources: calculation.ownResources,
    totalCost: calculation.totalCosts,
    profitAfterTax: calculation.netProfit,
    roi: calculation.roi,
    items: buildSimulationItems(simulationId, values, calculation),
  };
}
