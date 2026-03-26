export interface Simulation {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  propertyValue: number;
  fgtsValue: number;
  ownResources: number;
  // Custos
  itbiMode: 'auto' | 'manual';
  itbiValue: number;
  cartorioMode: 'auto' | 'manual';
  cartorioValue: number;
  assessoriaMode: 'auto' | 'manual';
  assessoriaValue: number;
  reformaValue: number;
  condominioValue: number;
  iptuMode: 'auto' | 'manual';
  iptuValue: number;
  outrasDespesasMode: 'auto' | 'manual';
  outrasDespesasValue: number;
  // Venda
  saleValue: number;
  corretorMode: 'auto' | 'manual';
  corretorValue: number;
  status: 'rascunho' | 'concluída' | 'arquivada';
}

export interface User {
  id: string;
  name: string;
  email: string;
  plan: string;
  avatarInitials: string;
}

export const mockUser: User = {
  id: '1',
  name: 'Rafael Monteiro',
  email: 'rafael@auruminvest.com',
  plan: 'Premium',
  avatarInitials: 'RM',
};

function calcCosts(s: Simulation) {
  const itbi = s.itbiMode === 'auto' ? s.propertyValue * 0.03 : s.itbiValue;
  const cartorio = s.cartorioMode === 'auto' ? s.propertyValue * 0.03 : s.cartorioValue;
  const assessoria = s.assessoriaMode === 'auto' ? Math.max(s.propertyValue * 0.10, 10000) : s.assessoriaValue;
  const iptu = s.iptuMode === 'auto' ? s.propertyValue * 0.01 : s.iptuValue;
  const outras = s.outrasDespesasMode === 'auto' ? s.propertyValue * 0.10 : s.outrasDespesasValue;
  const corretor = s.corretorMode === 'auto' ? s.saleValue * 0.06 : s.corretorValue;

  const totalCosts = itbi + cartorio + assessoria + s.reformaValue + s.condominioValue + iptu + outras;
  const totalInvested = s.propertyValue + totalCosts;
  const saleNet = s.saleValue - corretor;
  const grossProfit = saleNet - totalInvested;
  const tax = grossProfit > 0 ? grossProfit * 0.15 : 0;
  const netProfit = grossProfit - tax;
  const roi = totalInvested > 0 ? (netProfit / totalInvested) * 100 : 0;

  return { itbi, cartorio, assessoria, iptu, outras, corretor, totalCosts, totalInvested, saleNet, grossProfit, tax, netProfit, roi };
}

export { calcCosts };

export const mockSimulations: Simulation[] = [
  {
    id: '1',
    name: 'Apartamento Vila Mariana',
    createdAt: '2025-03-15',
    updatedAt: '2025-03-20',
    propertyValue: 450000,
    fgtsValue: 80000,
    ownResources: 370000,
    itbiMode: 'auto', itbiValue: 0,
    cartorioMode: 'auto', cartorioValue: 0,
    assessoriaMode: 'auto', assessoriaValue: 0,
    reformaValue: 35000,
    condominioValue: 7200,
    iptuMode: 'auto', iptuValue: 0,
    outrasDespesasMode: 'auto', outrasDespesasValue: 0,
    saleValue: 680000,
    corretorMode: 'auto', corretorValue: 0,
    status: 'concluída',
  },
  {
    id: '2',
    name: 'Casa Alphaville',
    createdAt: '2025-03-10',
    updatedAt: '2025-03-12',
    propertyValue: 720000,
    fgtsValue: 0,
    ownResources: 720000,
    itbiMode: 'auto', itbiValue: 0,
    cartorioMode: 'auto', cartorioValue: 0,
    assessoriaMode: 'auto', assessoriaValue: 0,
    reformaValue: 60000,
    condominioValue: 12000,
    iptuMode: 'auto', iptuValue: 0,
    outrasDespesasMode: 'auto', outrasDespesasValue: 0,
    saleValue: 1050000,
    corretorMode: 'auto', corretorValue: 0,
    status: 'concluída',
  },
  {
    id: '3',
    name: 'Cobertura Moema',
    createdAt: '2025-02-28',
    updatedAt: '2025-03-01',
    propertyValue: 980000,
    fgtsValue: 120000,
    ownResources: 860000,
    itbiMode: 'auto', itbiValue: 0,
    cartorioMode: 'auto', cartorioValue: 0,
    assessoriaMode: 'auto', assessoriaValue: 0,
    reformaValue: 45000,
    condominioValue: 18000,
    iptuMode: 'auto', iptuValue: 0,
    outrasDespesasMode: 'auto', outrasDespesasValue: 0,
    saleValue: 1400000,
    corretorMode: 'auto', corretorValue: 0,
    status: 'rascunho',
  },
  {
    id: '4',
    name: 'Studio Pinheiros',
    createdAt: '2025-02-15',
    updatedAt: '2025-02-20',
    propertyValue: 280000,
    fgtsValue: 50000,
    ownResources: 230000,
    itbiMode: 'auto', itbiValue: 0,
    cartorioMode: 'auto', cartorioValue: 0,
    assessoriaMode: 'auto', assessoriaValue: 0,
    reformaValue: 15000,
    condominioValue: 4800,
    iptuMode: 'auto', iptuValue: 0,
    outrasDespesasMode: 'auto', outrasDespesasValue: 0,
    saleValue: 420000,
    corretorMode: 'auto', corretorValue: 0,
    status: 'concluída',
  },
  {
    id: '5',
    name: 'Terreno Campinas',
    createdAt: '2025-01-20',
    updatedAt: '2025-01-25',
    propertyValue: 150000,
    fgtsValue: 0,
    ownResources: 150000,
    itbiMode: 'auto', itbiValue: 0,
    cartorioMode: 'auto', cartorioValue: 0,
    assessoriaMode: 'auto', assessoriaValue: 0,
    reformaValue: 0,
    condominioValue: 0,
    iptuMode: 'auto', iptuValue: 0,
    outrasDespesasMode: 'auto', outrasDespesasValue: 0,
    saleValue: 230000,
    corretorMode: 'auto', corretorValue: 0,
    status: 'arquivada',
  },
];

export function getDefaultSimulation(): Omit<Simulation, 'id'> {
  return {
    name: '',
    createdAt: new Date().toISOString().split('T')[0],
    updatedAt: new Date().toISOString().split('T')[0],
    propertyValue: 0,
    fgtsValue: 0,
    ownResources: 0,
    itbiMode: 'auto', itbiValue: 0,
    cartorioMode: 'auto', cartorioValue: 0,
    assessoriaMode: 'auto', assessoriaValue: 0,
    reformaValue: 0,
    condominioValue: 0,
    iptuMode: 'auto', iptuValue: 0,
    outrasDespesasMode: 'auto', outrasDespesasValue: 0,
    saleValue: 0,
    corretorMode: 'auto', corretorValue: 0,
    status: 'rascunho',
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`;
}

export function formatDate(date: string): string {
  return new Date(date + 'T12:00:00').toLocaleDateString('pt-BR');
}
