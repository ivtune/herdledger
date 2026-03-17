import { useFarmStore } from '@/store/farmStore';
import { getTotalCost, getCostPerAnimal } from '@/types/farm';
import type { ExpenseCategory } from '@/types/farm';
import { Wheat, Baby, Pill, Syringe, Truck, Fuel, Trees, Hammer, MoreHorizontal } from 'lucide-react';

const CATEGORY_META: Record<ExpenseCategory, { label: string; icon: React.ElementType }> = {
  feed: { label: 'Feed', icon: Wheat },
  chicks: { label: 'Chicks/Animals', icon: Baby },
  medication: { label: 'Medication', icon: Pill },
  vaccines: { label: 'Vaccines', icon: Syringe },
  transport: { label: 'Transport', icon: Truck },
  fuel: { label: 'Generator Fuel', icon: Fuel },
  bedding: { label: 'Bedding', icon: Trees },
  labour: { label: 'Labour', icon: Hammer },
  other: { label: 'Other', icon: MoreHorizontal },
};

export default function BatchLedger() {
  const batch = useFarmStore(s => s.getActiveBatch());

  if (!batch) {
    return <div className="p-4 text-center text-muted-foreground">No active batch</div>;
  }

  const totalCost = getTotalCost(batch);
  const costPerAnimal = getCostPerAnimal(batch);
  const fmt = (n: number) => '₦' + n.toLocaleString(undefined, { maximumFractionDigits: 0 });

  // Group by category
  const grouped = batch.expenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});

  const sortedCategories = Object.entries(grouped).sort((a, b) => b[1] - a[1]);

  return (
    <div className="px-4 pt-4 pb-20 space-y-4 max-w-lg mx-auto animate-slide-up">
      <div>
        <h1 className="text-lg font-display font-bold">Batch Ledger</h1>
        <p className="text-sm text-muted-foreground">{batch.name}</p>
      </div>

      {/* Summary */}
      <div className="card-matte rounded-lg p-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Total Cost</p>
            <p className="font-data text-xl font-bold">{fmt(totalCost)}</p>
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Cost Per Animal</p>
            <p className="font-data text-xl font-bold">{fmt(costPerAnimal)}</p>
          </div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="card-matte rounded-lg p-4 space-y-3">
        <h3 className="text-xs font-display font-semibold uppercase tracking-wider text-muted-foreground">
          Expense Breakdown
        </h3>
        {sortedCategories.map(([cat, amount]) => {
          const meta = CATEGORY_META[cat as ExpenseCategory] || CATEGORY_META.other;
          const pct = totalCost > 0 ? (amount / totalCost) * 100 : 0;
          return (
            <div key={cat} className="space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <meta.icon size={14} className="text-muted-foreground" />
                  <span className="text-sm">{meta.label}</span>
                </div>
                <span className="font-data text-sm font-semibold">{fmt(amount)}</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary/70 rounded-full transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Entries */}
      <div className="card-matte rounded-lg p-4 space-y-2">
        <h3 className="text-xs font-display font-semibold uppercase tracking-wider text-muted-foreground">
          Recent Entries
        </h3>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {[...batch.expenses].reverse().slice(0, 15).map(e => {
            const meta = CATEGORY_META[e.category] || CATEGORY_META.other;
            return (
              <div key={e.id} className="flex items-center justify-between py-1.5 border-b border-border/50 last:border-0">
                <div className="flex items-center gap-2">
                  <meta.icon size={12} className="text-muted-foreground" />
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
