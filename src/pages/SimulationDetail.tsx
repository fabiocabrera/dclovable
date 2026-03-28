import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Copy, Trash2 } from 'lucide-react';
import { useSimulations } from '@/contexts/SimulationContext';
import { formatCurrency, formatPercent, formatDate } from '@/lib/formatters';
import { calculateSimulation } from '@/lib/simulation-calculations';
import { SimulationRow } from '@/components/SimulationRow';
import { DeleteDialog } from '@/components/DeleteDialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export default function SimulationDetail() {
  const { id } = useParams();
  const { getSimulation, deleteSimulation, duplicateSimulation } = useSimulations();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [deleteOpen, setDeleteOpen] = useState(false);

  const sim = getSimulation(id!);
  if (!sim) {
    return (
      <div className="max-w-3xl mx-auto animate-fade-in text-center py-20">
        <p className="text-muted-foreground">Simulação não encontrada.</p>
        <Link to="/dashboard" className="text-primary text-sm mt-4 inline-block">Voltar ao Dashboard</Link>
      </div>
    );
  }

  const c = calculateSimulation(sim);

  const handleDelete = () => {
    deleteSimulation(sim.id);
    toast({ title: 'Simulação excluída' });
    navigate('/historico');
  };

  const handleDuplicate = () => {
    const newId = duplicateSimulation(sim.id);
    toast({ title: 'Simulação duplicada' });
    navigate(`/simulacao/${newId}`);
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      'concluída': 'bg-positive/10 text-positive',
      'rascunho': 'bg-primary/10 text-primary',
      'arquivada': 'bg-secondary text-muted-foreground',
    };
    return <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${styles[status] || styles['rascunho']}`}>{status}</span>;
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center gap-4 mb-8">
        <Link to="/historico" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-heading font-semibold text-foreground">{sim.name}</h1>
            {statusBadge(sim.status)}
          </div>
          <p className="text-muted-foreground text-sm mt-0.5">Criada em {formatDate(sim.createdAt)} · Atualizada em {formatDate(sim.updatedAt)}</p>
        </div>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        <Button asChild size="sm" className="bg-primary text-primary-foreground hover:bg-primary-hover gap-2">
          <Link to={`/simulacao/${sim.id}/editar`}><Pencil className="h-3.5 w-3.5" /> Editar</Link>
        </Button>
        <Button size="sm" variant="outline" onClick={handleDuplicate} className="border-border text-muted-foreground hover:text-foreground hover:bg-secondary gap-2">
          <Copy className="h-3.5 w-3.5" /> Duplicar
        </Button>
        <Button size="sm" variant="outline" onClick={() => setDeleteOpen(true)} className="border-border text-negative hover:bg-negative/10 gap-2">
          <Trash2 className="h-3.5 w-3.5" /> Excluir
        </Button>
      </div>

      {/* Aquisição */}
      <section className="rounded-xl border border-border bg-card mb-6 overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-base font-heading font-semibold text-primary">Aquisição</h2>
        </div>
        <SimulationRow label="Valor Total do Imóvel" value={formatCurrency(sim.propertyValue)} />
        <SimulationRow label="Recursos FGTS" value={formatCurrency(sim.fgtsValue)} />
        <SimulationRow label="Recursos Próprios" value={formatCurrency(sim.ownResources)} />
      </section>

      {/* Custos */}
      <section className="rounded-xl border border-border bg-card mb-6 overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-base font-heading font-semibold text-primary">Custos</h2>
        </div>
        <SimulationRow label="ITBI" value={formatCurrency(c.itbi)} />
        <SimulationRow label="Cartório" value={formatCurrency(c.cartorio)} />
        <SimulationRow label="Assessoria" value={formatCurrency(c.assessoria)} />
        <SimulationRow label="Reforma" value={formatCurrency(sim.reformaValue)} />
        <SimulationRow label="Condomínio (1 ano)" value={formatCurrency(sim.condominioValue)} />
        <SimulationRow label="IPTU (1 ano)" value={formatCurrency(c.iptu)} />
        <SimulationRow label="Outras despesas" value={formatCurrency(c.outras)} />
        <SimulationRow label="TOTAL DE CUSTOS" value={formatCurrency(c.totalCosts)} isTotal highlight />
      </section>

      {/* Venda */}
      <section className="rounded-xl border border-border bg-card mb-6 overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-base font-heading font-semibold text-primary">Venda</h2>
        </div>
        <SimulationRow label="Valor mínimo para venda" value={formatCurrency(sim.saleValue)} />
        <SimulationRow label="Corretor" value={formatCurrency(c.corretor)} />
      </section>

      {/* Resultado */}
      <section className="rounded-xl border border-primary/20 bg-card mb-8 overflow-hidden glow-gold">
        <div className="px-5 py-4 border-b border-primary/20">
          <h2 className="text-base font-heading font-semibold text-primary">Resultado</h2>
        </div>
        <SimulationRow label="Lucro bruto para tributação" value={formatCurrency(c.grossProfit)} />
        <SimulationRow label="Imposto de ganho de capital (15%)" value={formatCurrency(c.tax)} negative={c.tax > 0} />
        <SimulationRow label="Saldo credor" value={formatCurrency(c.taxableBalance)} />
        <SimulationRow label="Lucro após o imposto" value={formatCurrency(c.netProfit)} isTotal positive={c.netProfit > 0} negative={c.netProfit < 0} />
        <SimulationRow label="Lucro total em %" value={formatPercent(c.roi)} isTotal highlight positive={c.roi > 0} negative={c.roi < 0} />
      </section>

      <DeleteDialog open={deleteOpen} onOpenChange={setDeleteOpen} onConfirm={handleDelete} />
    </div>
  );
}
