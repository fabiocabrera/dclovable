import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Eye, Pencil, Copy, Trash2 } from 'lucide-react';
import { useSimulations } from '@/contexts/SimulationContext';
import { formatCurrency, formatPercent, formatDate } from '@/lib/formatters';
import { calculateSimulation } from '@/lib/simulation-calculations';
import { EmptyState } from '@/components/EmptyState';
import { DeleteDialog } from '@/components/DeleteDialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export default function History() {
  const { simulations, deleteSimulation, duplicateSimulation } = useSimulations();
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const filtered = simulations.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  const handleDelete = () => {
    if (deleteId) {
      deleteSimulation(deleteId);
      toast({ title: 'Simulação excluída' });
      setDeleteId(null);
    }
  };

  const handleDuplicate = (id: string) => {
    const newId = duplicateSimulation(id);
    toast({ title: 'Simulação duplicada' });
    navigate(`/simulacao/${newId}`);
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      'concluída': 'bg-positive/10 text-positive',
      'rascunho': 'bg-primary/10 text-primary',
      'arquivada': 'bg-secondary text-muted-foreground',
    };
    return <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${styles[status] || styles['rascunho']}`}>{status}</span>;
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-semibold text-foreground">Histórico</h1>
          <p className="text-muted-foreground text-sm mt-1">{simulations.length} simulações registradas</p>
        </div>
        <Button asChild className="bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active">
          <Link to="/simulacao/nova" className="inline-flex items-center gap-2">Nova Simulação</Link>
        </Button>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full sm:w-80 bg-card border border-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted-foreground/50"
          placeholder="Buscar simulação..."
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={search ? 'Nenhum resultado' : 'Nenhuma simulação'}
          description={search ? 'Tente buscar com outros termos.' : 'Crie sua primeira simulação para começar.'}
          actionLabel={!search ? 'Nova Simulação' : undefined}
          actionHref={!search ? '/simulacao/nova' : undefined}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block rounded-xl border border-border bg-card overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-xs text-muted-foreground font-medium px-5 py-3">Nome</th>
                  <th className="text-left text-xs text-muted-foreground font-medium px-5 py-3">Data</th>
                  <th className="text-right text-xs text-muted-foreground font-medium px-5 py-3">Valor do Imóvel</th>
                  <th className="text-right text-xs text-muted-foreground font-medium px-5 py-3">Lucro</th>
                  <th className="text-right text-xs text-muted-foreground font-medium px-5 py-3">ROI</th>
                  <th className="text-center text-xs text-muted-foreground font-medium px-5 py-3">Status</th>
                  <th className="text-right text-xs text-muted-foreground font-medium px-5 py-3">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {filtered.map(sim => {
                  const c = calculateSimulation(sim);
                  return (
                    <tr key={sim.id} className="hover:bg-secondary/30 transition-colors">
                      <td className="px-5 py-3.5 text-sm font-medium text-foreground">{sim.name}</td>
                      <td className="px-5 py-3.5 text-sm text-muted-foreground">{formatDate(sim.createdAt)}</td>
                      <td className="px-5 py-3.5 text-sm text-foreground text-right tabular-nums">{formatCurrency(sim.propertyValue)}</td>
                      <td className={`px-5 py-3.5 text-sm font-semibold text-right tabular-nums ${c.netProfit >= 0 ? 'text-positive' : 'text-negative'}`}>{formatCurrency(c.netProfit)}</td>
                      <td className={`px-5 py-3.5 text-sm text-right tabular-nums ${c.roi >= 0 ? 'text-positive' : 'text-negative'}`}>{formatPercent(c.roi)}</td>
                      <td className="px-5 py-3.5 text-center">{statusBadge(sim.status)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <Link to={`/simulacao/${sim.id}`} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"><Eye className="h-4 w-4" /></Link>
                          <Link to={`/simulacao/${sim.id}/editar`} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"><Pencil className="h-4 w-4" /></Link>
                          <button onClick={() => handleDuplicate(sim.id)} className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"><Copy className="h-4 w-4" /></button>
                          <button onClick={() => setDeleteId(sim.id)} className="p-1.5 rounded-lg text-muted-foreground hover:text-negative hover:bg-negative/10 transition-colors"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {filtered.map(sim => {
              const c = calculateSimulation(sim);
              return (
                <div key={sim.id} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-sm font-medium text-foreground">{sim.name}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(sim.createdAt)}</p>
                    </div>
                    {statusBadge(sim.status)}
                  </div>
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    <div>
                      <p className="text-xs text-muted-foreground">Imóvel</p>
                      <p className="text-sm text-foreground tabular-nums">{formatCurrency(sim.propertyValue)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Lucro</p>
                      <p className={`text-sm font-semibold tabular-nums ${c.netProfit >= 0 ? 'text-positive' : 'text-negative'}`}>{formatCurrency(c.netProfit)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">ROI</p>
                      <p className={`text-sm tabular-nums ${c.roi >= 0 ? 'text-positive' : 'text-negative'}`}>{formatPercent(c.roi)}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 border-t border-border/50 pt-3">
                    <Link to={`/simulacao/${sim.id}`} className="flex-1 text-center text-xs text-muted-foreground hover:text-foreground bg-secondary rounded-lg py-1.5 transition-colors">Ver</Link>
                    <Link to={`/simulacao/${sim.id}/editar`} className="flex-1 text-center text-xs text-muted-foreground hover:text-foreground bg-secondary rounded-lg py-1.5 transition-colors">Editar</Link>
                    <button onClick={() => handleDuplicate(sim.id)} className="flex-1 text-center text-xs text-muted-foreground hover:text-foreground bg-secondary rounded-lg py-1.5 transition-colors">Duplicar</button>
                    <button onClick={() => setDeleteId(sim.id)} className="flex-1 text-center text-xs text-negative hover:bg-negative/10 bg-secondary rounded-lg py-1.5 transition-colors">Excluir</button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      <DeleteDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)} onConfirm={handleDelete} />
    </div>
  );
}
