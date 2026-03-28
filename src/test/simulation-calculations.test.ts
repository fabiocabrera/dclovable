import { describe, expect, it } from "vitest";
import {
  calculateOwnResources,
  calculateSimulation,
  getDefaultSimulationValues,
} from "@/lib/simulation-calculations";

describe("simulation calculations", () => {
  it("derives own resources from property value minus fgts", () => {
    expect(calculateOwnResources(450000, 80000)).toBe(370000);
    expect(calculateOwnResources(300000, 450000)).toBe(0);
  });

  it("applies automatic and manual rules correctly", () => {
    const calculation = calculateSimulation({
      ...getDefaultSimulationValues(),
      propertyValue: 500000,
      fgtsValue: 50000,
      saleValue: 750000,
      itbiMode: "auto",
      cartorioMode: "manual",
      cartorioValue: 12000,
      assessoriaMode: "auto",
      reformaValue: 30000,
      condominioValue: 6000,
      iptuMode: "auto",
      outrasDespesasMode: "manual",
      outrasDespesasValue: 8000,
      corretorMode: "auto",
    });

    expect(calculation.ownResources).toBe(450000);
    expect(calculation.itbi).toBe(15000);
    expect(calculation.cartorio).toBe(12000);
    expect(calculation.assessoria).toBe(50000);
    expect(calculation.iptu).toBe(5000);
    expect(calculation.outras).toBe(8000);
    expect(calculation.corretor).toBe(45000);
    expect(calculation.totalCosts).toBe(126000);
    expect(calculation.tax).toBeGreaterThan(0);
    expect(calculation.roi).toBeGreaterThan(0);
  });
});
