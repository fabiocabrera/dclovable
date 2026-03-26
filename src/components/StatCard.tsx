import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  accent?: boolean;
}

export function StatCard({ label, value, icon: Icon, accent }: StatCardProps) {
  return (
    <div className={`rounded-xl border p-5 transition-all ${accent ? 'border-primary/20 glow-gold bg-primary/5' : 'border-border bg-card'}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-muted-foreground">{label}</span>
        <Icon className={`h-5 w-5 ${accent ? 'text-primary' : 'text-muted-foreground'}`} />
      </div>
      <p className={`text-2xl font-semibold tracking-tight ${accent ? 'text-primary' : 'text-foreground'}`}>{value}</p>
    </div>
  );
}
