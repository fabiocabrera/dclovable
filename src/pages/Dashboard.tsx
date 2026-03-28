import { Link } from 'react-router-dom';
import { BarChart3, TrendingUp, Calculator, Clock, PlusCircle } from 'lucide-react';
import { useSimulations } from '@/contexts/SimulationContext';
import { formatCurrency, formatPercent, formatDate } from '@/lib/formatters';
import { calculateSimulation } from '@/lib/simulation-calculations';
import { StatCard } from '@/components/StatCard';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';

export default function Dashboard() {
  const { simulations } = useSimulations();

  const totalSims = simulations.length;
  const allCalcs = simulations.map((simulation) => calculateSimulation(simulation));
  const totalProfit = allCalcs.reduce((sum, c) => sum + c.netProfit, 0);
  const avgRoi = allCalcs.length > 0 ? allCalcs.reduce((sum, c) => sum + c.roi, 0) / allCalcs.length : 0;
  const lastSim = simulations[0];

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-semibold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">Visão geral dos seus investimentos</p>
        </div>
        <Button asChild className="bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active">
          <Link to="/simulacao/nova" className="inline-flex items-center gap-2">
            <PlusCircle className="h-4 w-4" /> Nova Simulação
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total de Simulações" value={String(totalSims)} icon={Calculator} />
        <StatCard label="Lucro Potencial" value={formatCurrency(totalProfit)} icon={TrendingUp} accent />
        <StatCard label="ROI Médio" value={formatPercent(avgRoi)} icon={BarChart3} />
        <StatCard label="Última Simulação" value={lastSim ? lastSim.name : '—'} icon={Clock} />
      </div>

      {/* Performance visual */}
      <div className="rounded-xl border border-border bg-card p-6 mb-8">
        <h2 className="text-lg font-heading font-semibold text-foreground mb-4">Performance por Simulação</h2>
        <div className="space-y-3">
          {simulations.slice(0, 5).map((sim) => {
            const c = calculateSimulation(sim);
            const maxProfit = Math.max(...allCalcs.map(cc => Math.abs(cc.netProfit)), 1);
            const barWidth = Math.max(5, Math.abs(c.netProfit) / maxProfit * 100);
            const isPositive = c.netProfit >= 0;
            return (
              <div key={sim.id} className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground w-40 truncate shrink-0">{sim.name}</span>
                <div className="flex-1 h-7 bg-secondary rounded-lg overflow-hidden">
                  <div
                    className={`h-full rounded-lg transition-all ${isPositive ? 'bg-positive/30' : 'bg-negative/30'}`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
                <span className={`text-sm font-semibold tabular-nums w-28 text-right ${isPositive ? 'text-positive' : 'text-negative'}`}>
                  {formatCurrency(c.netProfit)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Simulações recentes */}
      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-heading font-semibold text-foreground">Simulações Recentes</h2>
          <Link to="/historico" className="text-sm text-primary hover:text-primary-hover transition-colors">Ver todas →</Link>
        </div>
        {simulations.length === 0 ? (
          <EmptyState title="Nenhuma simulação" description="Crie sua primeira simulação para começar a analisar oportunidades." actionLabel="Nova Simulação" actionHref="/simulacao/nova" />
        ) : (
          <div className="divide-y divide-border">
            {simulations.slice(0, 4).map((sim) => {
              const c = calculateSimulation(sim);
              return (
                <Link key={sim.id} to={`/simulacao/${sim.id}`} className="flex items-center justify-between py-3 hover:bg-secondary/50 -mx-3 px-3 rounded-lg transition-colors">
                  <div>
                    <p className="text-sm font-medium text-foreground">{sim.name}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(sim.createdAt)} · {formatCurrency(sim.propertyValue)}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold ${c.netProfit >= 0 ? 'text-positive' : 'text-negative'}`}>{formatCurrency(c.netProfit)}</p>
                    <p className="text-xs text-muted-foreground">ROI {formatPercent(c.roi)}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
