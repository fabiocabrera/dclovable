import { formatCurrency } from "@/lib/formatters";

interface SimulationRowProps {
  label: string;
  value: string;
  highlight?: boolean;
  positive?: boolean;
  negative?: boolean;
  isTotal?: boolean;
}

export function SimulationRow({
  label,
  value,
  highlight,
  positive,
  negative,
  isTotal,
}: SimulationRowProps) {
  let valueClass = "text-foreground";
  if (highlight) valueClass = "text-primary font-bold text-lg";
  if (positive) valueClass = "text-positive font-semibold";
  if (negative) valueClass = "text-negative font-semibold";

  return (
    <div
      className={`flex items-center justify-between py-3 px-4 ${
        isTotal ? "border-t border-primary/20 bg-primary/5 rounded-lg mt-1" : "border-b border-border/50"
      }`}
    >
      <span className={`text-sm ${isTotal ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
        {label}
      </span>
      <span className={`text-sm tabular-nums ${valueClass}`}>{value}</span>
    </div>
  );
}

interface ToggleRowProps {
  label: string;
  rule: string;
  mode: "auto" | "manual";
  autoValue: number;
  manualValue: number;
  manualInputValue: string;
  onModeChange: (mode: "auto" | "manual") => void;
  onInputChange: (value: string) => void;
}

export function ToggleRow({
  label,
  rule,
  mode,
  autoValue,
  manualValue,
  manualInputValue,
  onModeChange,
  onInputChange,
}: ToggleRowProps) {
  const displayValue = mode === "auto" ? autoValue : manualValue;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between py-3 px-4 border-b border-border/50 gap-2">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{label}</span>
          {mode === "auto" ? (
            <span className="text-xs text-primary/70 hidden sm:inline">({rule})</span>
          ) : null}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex rounded-lg overflow-hidden border border-border">
          <button
            type="button"
            onClick={() => onModeChange("auto")}
            className={`px-3 py-1 text-xs font-medium transition-colors ${
              mode === "auto"
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            Auto
          </button>
          <button
            type="button"
            onClick={() => onModeChange("manual")}
            className={`px-3 py-1 text-xs font-medium transition-colors ${
              mode === "manual"
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            Manual
          </button>
        </div>
        {mode === "manual" ? (
          <input
            type="text"
            inputMode="decimal"
            value={manualInputValue}
            onChange={(event) => onInputChange(event.target.value)}
            className="w-32 text-right text-sm bg-secondary border border-border rounded-lg px-3 py-1.5 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            placeholder="0,00"
          />
        ) : (
          <span className="text-sm tabular-nums text-foreground w-32 text-right">
            {formatCurrency(displayValue)}
          </span>
        )}
      </div>
    </div>
  );
}
