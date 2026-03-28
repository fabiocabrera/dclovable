import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ToggleRow, SimulationRow } from "@/components/SimulationRow";
import { useSimulations } from "@/contexts/SimulationContext";
import { formatCurrency, formatPercent } from "@/lib/formatters";
import {
  calculateOwnResources,
  calculateSimulation,
  getDefaultSimulationValues,
} from "@/lib/simulation-calculations";
import { useToast } from "@/hooks/use-toast";
import { Simulation, SimulationFormValues } from "@/types/simulation";

type NumericField = {
  [Key in keyof SimulationFormValues]: SimulationFormValues[Key] extends number ? Key : never;
}[keyof SimulationFormValues];

type TextField = {
  [Key in keyof SimulationFormValues]: SimulationFormValues[Key] extends string ? Key : never;
}[keyof SimulationFormValues];

const numericFields: NumericField[] = [
  "propertyValue",
  "fgtsValue",
  "ownResources",
  "itbiValue",
  "cartorioValue",
  "assessoriaValue",
  "reformaValue",
  "condominioValue",
  "iptuValue",
  "outrasDespesasValue",
  "saleValue",
  "corretorValue",
];

function mapSimulationToFormValues(simulation?: Simulation): SimulationFormValues {
  if (!simulation) {
    return getDefaultSimulationValues();
  }

  return {
    name: simulation.name,
    createdAt: simulation.createdAt,
    updatedAt: simulation.updatedAt,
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
    status: simulation.status,
  };
}

function toInputString(value: number): string {
  return value > 0 ? String(value).replace(".", ",") : "";
}

function createNumericInputs(values: SimulationFormValues): Record<NumericField, string> {
  return numericFields.reduce(
    (accumulator, field) => {
      accumulator[field] = toInputString(values[field]);
      return accumulator;
    },
    {} as Record<NumericField, string>,
  );
}

function parseNumericInput(rawValue: string): number | null {
  const trimmedValue = rawValue.trim();
  if (trimmedValue === "") {
    return 0;
  }

  const withoutSpaces = trimmedValue.replace(/\s/g, "");
  const normalizedValue = withoutSpaces.includes(",")
    ? withoutSpaces.replace(/\./g, "").replace(",", ".")
    : withoutSpaces;
  const parsedValue = Number(normalizedValue);

  return Number.isFinite(parsedValue) ? parsedValue : null;
}

interface SimulationInputFieldProps {
  label: string;
  value: string;
  prefix?: string;
  readOnly?: boolean;
  helper?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  placeholder?: string;
  onChange: (value: string) => void;
}

function SimulationInputField({
  label,
  value,
  prefix,
  readOnly = false,
  helper,
  inputMode = "text",
  placeholder,
  onChange,
}: SimulationInputFieldProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 px-4 border-b border-border/50 gap-2">
      <div>
        <label className="text-sm text-muted-foreground">{label}</label>
        {helper ? <p className="text-xs text-primary/70 mt-1">{helper}</p> : null}
      </div>
      <div className="relative">
        {prefix ? (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
            {prefix}
          </span>
        ) : null}
        <input
          type="text"
          inputMode={inputMode}
          value={value}
          readOnly={readOnly}
          onChange={(event) => onChange(event.target.value)}
          className={`w-full sm:w-56 text-right text-sm border border-border rounded-lg px-3 py-1.5 text-foreground focus:outline-none focus:ring-1 focus:ring-primary ${
            readOnly ? "bg-background-secondary/40 cursor-not-allowed" : "bg-secondary"
          } ${prefix ? "pl-9" : ""}`}
          placeholder={placeholder}
        />
      </div>
    </div>
  );
}

export default function SimulationForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { getSimulation, addSimulation, updateSimulation } = useSimulations();
  const navigate = useNavigate();
  const { toast } = useToast();

  const existingSimulation = id ? getSimulation(id) : undefined;
  const initialValues = useMemo(
    () => mapSimulationToFormValues(existingSimulation),
    [existingSimulation],
  );

  const [form, setForm] = useState<SimulationFormValues>(initialValues);
  const [numericInputs, setNumericInputs] = useState<Record<NumericField, string>>(
    createNumericInputs(initialValues),
  );

  useEffect(() => {
    setForm(initialValues);
    setNumericInputs(createNumericInputs(initialValues));
  }, [initialValues]);

  useEffect(() => {
    if (!existingSimulation && isEdit) {
      navigate("/historico", { replace: true });
    }
  }, [existingSimulation, isEdit, navigate]);

  const setTextField = (field: TextField, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleNumericInputChange = (field: NumericField, rawValue: string) => {
    setNumericInputs((current) => ({ ...current, [field]: rawValue }));

    const parsedValue = parseNumericInput(rawValue);
    if (parsedValue === null) {
      return;
    }

    setForm((current) => {
      const nextForm = { ...current, [field]: parsedValue };
      const nextOwnResources = calculateOwnResources(nextForm.propertyValue, nextForm.fgtsValue);

      setNumericInputs((inputValues) => ({
        ...inputValues,
        ownResources: toInputString(nextOwnResources),
      }));

      return {
        ...nextForm,
        ownResources: nextOwnResources,
      };
    });
  };

  const calculation = useMemo(() => calculateSimulation(form), [form]);

  const handleSave = () => {
    if (!form.name.trim()) {
      toast({ title: "Erro", description: "Informe o nome da simulação.", variant: "destructive" });
      return;
    }

    if (form.fgtsValue > form.propertyValue) {
      toast({
        title: "Erro",
        description: "O valor de FGTS não pode ser maior que o valor total do imóvel.",
        variant: "destructive",
      });
      return;
    }

    const payload: SimulationFormValues = {
      ...form,
      ownResources: calculation.ownResources,
      status: "concluída",
    };

    if (isEdit && id) {
      updateSimulation(id, payload);
      toast({ title: "Simulação atualizada" });
      navigate(`/simulacao/${id}`);
      return;
    }

    const newId = addSimulation(payload);
    toast({ title: "Simulação criada" });
    navigate(`/simulacao/${newId}`);
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center gap-4 mb-8">
        <Link
          to={isEdit ? `/simulacao/${id}` : "/dashboard"}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-heading font-semibold text-foreground">
            {isEdit ? "Editar Simulação" : "Nova Simulação"}
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Preencha os dados para simular o investimento
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-border bg-card mb-6 overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-base font-heading font-semibold text-primary">Aquisição</h2>
        </div>
        <SimulationInputField
          label="Nome da simulação"
          value={form.name}
          placeholder="Nome da simulação"
          onChange={(value) => setTextField("name", value)}
        />
        <SimulationInputField
          label="Valor Total do Imóvel"
          value={numericInputs.propertyValue}
          prefix="R$"
          inputMode="decimal"
          placeholder="0,00"
          onChange={(value) => handleNumericInputChange("propertyValue", value)}
        />
        <SimulationInputField
          label="Valor de Recursos FGTS"
          value={numericInputs.fgtsValue}
          prefix="R$"
          inputMode="decimal"
          placeholder="0,00"
          onChange={(value) => handleNumericInputChange("fgtsValue", value)}
        />
        <SimulationInputField
          label="Valor de Recursos Próprios"
          value={numericInputs.ownResources}
          prefix="R$"
          inputMode="decimal"
          readOnly
          helper="Calculado automaticamente: valor total do imóvel - FGTS"
          placeholder="0,00"
          onChange={() => undefined}
        />
      </section>

      <section className="rounded-xl border border-border bg-card mb-6 overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-base font-heading font-semibold text-primary">Custos</h2>
        </div>
        <ToggleRow
          label="ITBI"
          rule="3% do valor"
          mode={form.itbiMode}
          autoValue={calculation.itbi}
          manualValue={form.itbiValue}
          manualInputValue={numericInputs.itbiValue}
          onModeChange={(mode) => setForm((current) => ({ ...current, itbiMode: mode }))}
          onInputChange={(value) => handleNumericInputChange("itbiValue", value)}
        />
        <ToggleRow
          label="Cartório (Escritura e matrícula)"
          rule="3% do valor"
          mode={form.cartorioMode}
          autoValue={calculation.cartorio}
          manualValue={form.cartorioValue}
          manualInputValue={numericInputs.cartorioValue}
          onModeChange={(mode) => setForm((current) => ({ ...current, cartorioMode: mode }))}
          onInputChange={(value) => handleNumericInputChange("cartorioValue", value)}
        />
        <ToggleRow
          label="Assessoria"
          rule="10% ou R$10.000"
          mode={form.assessoriaMode}
          autoValue={calculation.assessoria}
          manualValue={form.assessoriaValue}
          manualInputValue={numericInputs.assessoriaValue}
          onModeChange={(mode) => setForm((current) => ({ ...current, assessoriaMode: mode }))}
          onInputChange={(value) => handleNumericInputChange("assessoriaValue", value)}
        />
        <SimulationInputField
          label="Reforma Métrica"
          value={numericInputs.reformaValue}
          prefix="R$"
          inputMode="decimal"
          placeholder="0,00"
          onChange={(value) => handleNumericInputChange("reformaValue", value)}
        />
        <SimulationInputField
          label="Condomínio 1 ano Métrica"
          value={numericInputs.condominioValue}
          prefix="R$"
          inputMode="decimal"
          placeholder="0,00"
          onChange={(value) => handleNumericInputChange("condominioValue", value)}
        />
        <ToggleRow
          label="IPTU 1 ano Métrica"
          rule="1% do valor"
          mode={form.iptuMode}
          autoValue={calculation.iptu}
          manualValue={form.iptuValue}
          manualInputValue={numericInputs.iptuValue}
          onModeChange={(mode) => setForm((current) => ({ ...current, iptuMode: mode }))}
          onInputChange={(value) => handleNumericInputChange("iptuValue", value)}
        />
        <ToggleRow
          label="Outras despesas"
          rule="10% do valor"
          mode={form.outrasDespesasMode}
          autoValue={calculation.outras}
          manualValue={form.outrasDespesasValue}
          manualInputValue={numericInputs.outrasDespesasValue}
          onModeChange={(mode) => setForm((current) => ({ ...current, outrasDespesasMode: mode }))}
          onInputChange={(value) => handleNumericInputChange("outrasDespesasValue", value)}
        />
        <SimulationRow
          label="TOTAL DE CUSTOS"
          value={formatCurrency(calculation.totalCosts)}
          isTotal
          highlight
        />
      </section>

      <section className="rounded-xl border border-border bg-card mb-6 overflow-hidden">
        <div className="px-5 py-4 border-b border-border">
          <h2 className="text-base font-heading font-semibold text-primary">Venda</h2>
        </div>
        <SimulationInputField
          label="Valor mínimo para venda"
          value={numericInputs.saleValue}
          prefix="R$"
          inputMode="decimal"
          placeholder="0,00"
          onChange={(value) => handleNumericInputChange("saleValue", value)}
        />
        <ToggleRow
          label="Corretor"
          rule="6% da venda"
          mode={form.corretorMode}
          autoValue={calculation.corretor}
          manualValue={form.corretorValue}
          manualInputValue={numericInputs.corretorValue}
          onModeChange={(mode) => setForm((current) => ({ ...current, corretorMode: mode }))}
          onInputChange={(value) => handleNumericInputChange("corretorValue", value)}
        />
      </section>

      <section className="rounded-xl border border-primary/20 bg-card mb-8 overflow-hidden glow-gold">
        <div className="px-5 py-4 border-b border-primary/20">
          <h2 className="text-base font-heading font-semibold text-primary">Resultado</h2>
        </div>
        <SimulationRow
          label="Lucro bruto para tributação de ganho de capital"
          value={formatCurrency(calculation.grossProfit)}
        />
        <SimulationRow
          label="Imposto de ganho de capital (15%)"
          value={formatCurrency(calculation.tax)}
          negative={calculation.tax > 0}
        />
        <SimulationRow
          label="Saldo credor para tributação"
          value={formatCurrency(calculation.taxableBalance)}
        />
        <SimulationRow
          label="Lucro após o imposto"
          value={formatCurrency(calculation.netProfit)}
          isTotal
          positive={calculation.netProfit > 0}
          negative={calculation.netProfit < 0}
        />
        <SimulationRow
          label="Lucro total em %"
          value={formatPercent(calculation.roi)}
          isTotal
          highlight
          positive={calculation.roi > 0}
          negative={calculation.roi < 0}
        />
      </section>

      <div className="flex justify-end gap-3 mb-8">
        <Button
          variant="outline"
          asChild
          className="border-border text-muted-foreground hover:text-foreground hover:bg-secondary"
        >
          <Link to={isEdit ? `/simulacao/${id}` : "/dashboard"}>Cancelar</Link>
        </Button>
        <Button
          onClick={handleSave}
          className="bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active gap-2"
        >
          <Save className="h-4 w-4" /> {isEdit ? "Salvar Alterações" : "Salvar Simulação"}
        </Button>
      </div>
    </div>
  );
}
