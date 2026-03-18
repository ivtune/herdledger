import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface ProfitMeterProps {
  currentCount: number;
  costPerAnimal: number;
  marketPrice: number;
  totalCost: number;
  profit: number;
}

export default function ProfitMeter({ currentCount, costPerAnimal, marketPrice, totalCost, profit }: ProfitMeterProps) {
  const margin = totalCost > 0 ? (profit / totalCost) * 100 : 0;
  const status = margin > 10 ? 'profit' : margin > -5 ? 'breakeven' : 'loss';
  const fmt = (n: number) => '₦' + n.toLocaleString(undefined, { maximumFractionDigits: 0 });
  const gaugePercent = Math.max(0, Math.min(100, margin + 50));

  const statusConfig = {
    profit: { label: 'Profitable', icon: TrendingUp, badgeClass: 'text-profit border-profit/30 bg-profit/10', gaugeClass: 'gradient-profit' },
    loss: { label: 'Loss Risk', icon: TrendingDown, badgeClass: 'text-destructive border-destructive/30 bg-destructive/10', gaugeClass: 'bg-destructive' },
    breakeven: { label: 'Breakeven', icon: Minus, badgeClass: 'text-warning border-warning/30 bg-warning/10', gaugeClass: 'bg-warning' },
  };

  const config = statusConfig[status];
  const StatusIcon = config.icon;

  return (
    <div className="card-glass p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-display font-semibold uppercase tracking-widest text-muted-foreground">Today's Farm Status</h3>
        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider font-semibold border ${config.badgeClass}`}>
          <StatusIcon size={10} />
          {config.label}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="space-y-0.5">
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Alive</p>
          <p className="font-data text-lg font-bold">{currentCount.toLocaleString()}</p>
        </div>
        <div className="space-y-0.5">
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Cost/Unit</p>
          <p className="font-data text-lg font-bold">{fmt(costPerAnimal)}</p>
        </div>
        <div className="space-y-0.5">
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Mkt Price</p>
          <p className="font-data text-lg font-bold">{fmt(marketPrice)}</p>
        </div>
      </div>

      <div className="space-y-2">
        <div className="h-3.5 w-full bg-muted rounded-full overflow-hidden relative">
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-foreground/20 z-10" />
          <div className={`h-full rounded-full transition-all duration-700 ease-out ${config.gaugeClass}`} style={{ width: `${gaugePercent}%` }} />
        </div>
        <div className="flex justify-between text-[9px] text-muted-foreground uppercase tracking-widest">
          <span>Loss</span>
          <span className="font-medium">Breakeven</span>
          <span>Profit</span>
        </div>
      </div>

      <div className="text-center pt-2 pb-1 border-t border-border/40">
        <p className="text-[11px] text-muted-foreground mb-1">Estimated Profit If Sold Today</p>
        <p className={`font-data text-3xl font-bold tracking-tight ${status === 'profit' ? 'text-profit' : status === 'loss' ? 'text-destructive' : 'text-warning'}`}>
          {profit >= 0 ? '₦' : '-₦'}{Math.abs(profit).toLocaleString(undefined, { maximumFractionDigits: 0 })}
        </p>
        {totalCost > 0 && (
          <p className="text-[10px] text-muted-foreground mt-1">{margin >= 0 ? '+' : ''}{margin.toFixed(1)}% margin</p>
        )}
      </div>
    </div>
  );
}
