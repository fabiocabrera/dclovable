import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useSimulations } from '@/contexts/SimulationContext';
import { Simulation, getDefaultSimulation, calcCosts, formatCurrency, formatPercent } from '@/data/mockData';
import { ToggleRow, SimulationRow } from '@/components/SimulationRow';
import { useToast } from '@/hooks/use-toast';

export default function SimulationForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { getSimulation, addSimulation, updateSimulation } = useSimulations();
  const navigate = useNavigate();
  const { toast } = useToast();

  const existingSim = id ? getSimulation(id) : undefined;
  const initial = existingSim || { ...getDefaultSimulation() };

  const [form, setForm] = useState<Omit<Simulation, 'id'>>({
    name: initial.name,
    createdAt: initial.createdAt,
    updatedAt: initial.updatedAt,
    propertyValue: initial.propertyValue,
    fgtsValue: initial.fgtsValue,
    ownResources: initial.ownResources,
    itbiMode: initial.itbiMode, itbiValue: initial.itbiValue,
    cartorioMode: initial.cartorioMode, cartorioValue: initial.cartorioValue,
    assessoriaMode: initial.assessoriaMode, assessoriaValue: initial.assessoriaValue,
    reformaValue: initial.reformaValue,
    condominioValue: initial.condominioValue,
    iptuMode: initial.iptuMode, iptuValue: initial.iptuValue,
    outrasDespesasMode: initial.outrasDespesasMode, outrasDespesasValue: initial.outrasDespesasValue,
    saleValue: initial.saleValue,
    corretorMode: initial.corretorMode, corretorValue: initial.corretorValue,
    status: initial.status,
  });

  const update = (field: string, value: any) => setForm(prev => ({ ...prev, [field]: value }));

  const calc = useMemo(() => {
    const asSim = { ...form, id: 'temp' } as Simulation;
    return calcCosts(asSim);
  }, [form]);

  const handleSave = () => {
    if (!form.name.trim()) {
      toast({ title: 'Erro', description: 'Informe o nome da simulação.', variant: 'destructive' });
      return;
    }
    if (isEdit && id) {
      updateSimulation(id, { ...form, status: 'concluída' });
      toast({ title: 'Simulação atualizada' });
      navigate(`/simulacao/${id}`);
    } else {
      const newId = addSimulation({ ...form, status: 'concluída' });
      toast({ title: 'Simulação criada' });
      navigate(`/simulacao/${newId}`);
    }
  };

  const InputField = ({ label, field, prefix }: { label: string; field: string; prefix?: string }) => (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 px-4 border-b border-border/50 gap-2">
      <label className="text-sm text-muted-foreground">{label}</label>
      <div className="relative">
        {prefix && <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">{prefix}</span>}
        <input
          type={field === 'name' ? 'text' : 'number'}
          value={(form as any)[field] || ''}
          onChange={e => update(field, field === 'name' ? e.target.value : Number(e.target.value))}
          className={`w-full sm:w-48 text-right text-sm bg-secondary border border-border rounded-lg px-3 py-1.5 text-foreground focus:outline-none focus:ring-1 focus:ring-primary ${prefix ? 'pl-9' : ''}`}
          placeholder={field === 'name' ? 'Nome da simulação' : '0'}
        />
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center gap-4 mb-8">
        <Link to={isEdit ? `/simulacao/${id}` : '/dashboard'} className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-heading font-semibold text-foreground">
            {isEdit ? 'Editar Simulação' : 'Nova Simulação'}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">Preencha os dados para simular o investimento</p>
        </div>
      </div>

      {/* AQUISIÇÃO */}
      <section className="rounded-xl border border-border bg-card mb-6 overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-base font-heading font-semibold text-primary">Aquisição</h2>
        </div>
        <InputField label="Nome da simulação" field="name" />
        <InputField label="Valor Total do Imóvel" field="propertyValue" prefix="R$" />
        <InputField label="Valor de Recursos FGTS" field="fgtsValue" prefix="R$" />
        <InputField label="Valor de Recursos Próprios" field="ownResources" prefix="R$" />
      </section>

      {/* CUSTOS */}
      <section className="rounded-xl border border-border bg-card mb-6 overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-base font-heading font-semibold text-primary">Custos</h2>
        </div>
        <ToggleRow label="ITBI" rule="3% do valor" mode={form.itbiMode} autoValue={calc.itbi} manualValue={form.itbiValue} onModeChange={m => update('itbiMode', m)} onValueChange={v => update('itbiValue', v)} />
        <ToggleRow label="Cartório (Escritura e matrícula)" rule="~3% do valor" mode={form.cartorioMode} autoValue={calc.cartorio} manualValue={form.cartorioValue} onModeChange={m => update('cartorioMode', m)} onValueChange={v => update('cartorioValue', v)} />
        <ToggleRow label="Assessoria" rule="10% ou R$10.000" mode={form.assessoriaMode} autoValue={calc.assessoria} manualValue={form.assessoriaValue} onModeChange={m => update('assessoriaMode', m)} onValueChange={v => update('assessoriaValue', v)} />
        <InputField label="Reforma" field="reformaValue" prefix="R$" />
        <InputField label="Condomínio (1 ano)" field="condominioValue" prefix="R$" />
        <ToggleRow label="IPTU (1 ano)" rule="1% do valor" mode={form.iptuMode} autoValue={calc.iptu} manualValue={form.iptuValue} onModeChange={m => update('iptuMode', m)} onValueChange={v => update('iptuValue', v)} />
        <ToggleRow label="Outras despesas" rule="10% do valor" mode={form.outrasDespesasMode} autoValue={calc.outras} manualValue={form.outrasDespesasValue} onModeChange={m => update('outrasDespesasMode', m)} onValueChange={v => update('outrasDespesasValue', v)} />
        <SimulationRow label="TOTAL DE CUSTOS" value={formatCurrency(calc.totalCosts)} isTotal highlight />
      </section>

      {/* VENDA */}
      <section className="rounded-xl border border-border bg-card mb-6 overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-base font-heading font-semibold text-primary">Venda</h2>
        </div>
        <InputField label="Valor mínimo para venda" field="saleValue" prefix="R$" />
        <ToggleRow label="Corretor" rule="6% da venda" mode={form.corretorMode} autoValue={calc.corretor} manualValue={form.corretorValue} onModeChange={m => update('corretorMode', m)} onValueChange={v => update('corretorValue', v)} />
      </section>

      {/* RESULTADO */}
      <section className="rounded-xl border border-primary/20 bg-card mb-8 overflow-hidden glow-gold">
        <div className="px-5 py-4 border-b border-primary/20">
          <h2 className="text-base font-heading font-semibold text-primary">Resultado</h2>
        </div>
        <SimulationRow label="Lucro bruto para tributação" value={formatCurrency(calc.grossProfit)} />
        <SimulationRow label="Imposto de ganho de capital (15%)" value={formatCurrency(calc.tax)} negative={calc.tax > 0} />
        <SimulationRow label="Saldo credor para tributação" value={formatCurrency(calc.grossProfit - calc.tax)} />
        <SimulationRow label="Lucro após o imposto" value={formatCurrency(calc.netProfit)} isTotal positive={calc.netProfit > 0} negative={calc.netProfit < 0} />
        <SimulationRow label="Lucro total em %" value={formatPercent(calc.roi)} isTotal highlight positive={calc.roi > 0} negative={calc.roi < 0} />
      </section>

      <div className="flex justify-end gap-3 mb-8">
        <Button variant="outline" asChild className="border-border text-muted-foreground hover:text-foreground hover:bg-secondary">
          <Link to={isEdit ? `/simulacao/${id}` : '/dashboard'}>Cancelar</Link>
        </Button>
        <Button onClick={handleSave} className="bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active gap-2">
          <Save className="h-4 w-4" /> {isEdit ? 'Salvar Alterações' : 'Salvar Simulação'}
        </Button>
      </div>
    </div>
  );
}
