import { useFarmStore } from '@/store/farmStore';
import { getTotalCost, getCostPerAnimal } from '@/types/farm';
import type { ExpenseCategory } from '@/types/farm';
import { Wheat, Baby, Pill, Syringe, Truck, Fuel, Trees, Hammer, MoreHorizontal, TrendingDown, ArrowUpRight } from 'lucide-react';

const CATEGORY_META: Record<ExpenseCategory, { label: string; icon: React.ElementType; color: string }> = {
  feed: { label: 'Feed', icon: Wheat, color: 'bg-accent/10 text-accent' },
  chicks: { label: 'Chicks/Animals', icon: Baby, color: 'bg-primary/10 text-primary' },
  medication: { label: 'Medication', icon: Pill, color: 'bg-destructive/10 text-destructive' },
  vaccines: { label: 'Vaccines', icon: Syringe, color: 'bg-profit/10 text-profit' },
  transport: { label: 'Transport', icon: Truck, color: 'bg-muted text-muted-foreground' },
  fuel: { label: 'Generator Fuel', icon: Fuel, color: 'bg-warning/10 text-warning' },
  bedding: { label: 'Bedding', icon: Trees, color: 'bg-primary/10 text-primary' },
  labour: { label: 'Labour', icon: Hammer, color: 'bg-muted text-muted-foreground' },
  other: { label: 'Other', icon: MoreHorizontal, color: 'bg-muted text-muted-foreground' },
};

export default function BatchLedger() {
  const batch = useFarmStore(s => s.getActiveBatch());

  if (!batch) {
    return <div className="p-4 text-center text-muted-foreground">No active batch</div>;
  }

  const totalCost = getTotalCost(batch);
  const costPerAnimal = getCostPerAnimal(batch);
  const fmt = (n: number) => '₦' + n.toLocaleString(undefined, { maximumFractionDigits: 0 });

  const grouped = batch.expenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});

  const sortedCategories = Object.entries(grouped).sort((a, b) => b[1] - a[1]);

  return (
    <div className="px-4 pt-4 pb-24 space-y-4 max-w-lg mx-auto">
      <div className="animate-fade-in">
        <h1 className="text-lg font-display font-bold tracking-tight">Batch Ledger</h1>
        <p className="text-sm text-muted-foreground">{batch.name}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 animate-slide-up">
        <div className="card-glass p-4">
          <div className="flex items-center gap-2 mb-1">
            <TrendingDown size={14} className="text-destructive" />
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Total Cost</p>
          </div>
          <p className="font-data text-xl font-bold">{fmt(totalCost)}</p>
        </div>
        <div className="card-glass p-4">
          <div className="flex items-center gap-2 mb-1">
            <ArrowUpRight size={14} className="text-primary" />
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Per Animal</p>
          </div>
          <p className="font-data text-xl font-bold">{fmt(costPerAnimal)}</p>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="card-glass p-4 space-y-4 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <h3 className="text-xs font-display font-semibold uppercase tracking-widest text-muted-foreground">
          Expense Breakdown
        </h3>
        {sortedCategories.map(([cat, amount]) => {
          const meta = CATEGORY_META[cat as ExpenseCategory] || CATEGORY_META.other;
          const pct = totalCost > 0 ? (amount / totalCost) * 100 : 0;
          return (
            <div key={cat} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${meta.color}`}>
                    <meta.icon size={13} />
                  </div>
                  <div>
                    <span className="text-sm font-medium">{meta.label}</span>
                    <span className="text-[10px] text-muted-foreground ml-2">{pct.toFixed(0)}%</span>
                  </div>
                </div>
                <span className="font-data text-sm font-semibold">{fmt(amount)}</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden ml-9">
                <div className="h-full bg-primary/50 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Entries */}
      <div className="card-glass p-4 space-y-3 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <h3 className="text-xs font-display font-semibold uppercase tracking-widest text-muted-foreground">
          Recent Entries
        </h3>
        <div className="space-y-1 max-h-72 overflow-y-auto">
          {[...batch.expenses].reverse().slice(0, 15).map(e => {
            const meta = CATEGORY_META[e.category] || CATEGORY_META.other;
            return (
              <div key={e.id} className="flex items-center justify-between py-2.5 border-b border-border/40 last:border-0">
                <div className="flex items-center gap-2.5">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${meta.color}`}>
                    <meta.icon size={12} />
                  </div>
                  <div>
                    <p className="text-sm">{e.description}</p>
                    <p className="text-[10px] text-muted-foreground">{e.date}</p>
                  </div>
                </div>
                <span className="font-data text-sm font-medium">{fmt(e.amount)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
