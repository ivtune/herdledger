import { useFarmStore } from '@/store/farmStore';
import { getMortalityRate } from '@/types/farm';
import { Package, Skull, AlertTriangle } from 'lucide-react';

export default function InventoryView() {
  const batch = useFarmStore(s => s.getActiveBatch());

  if (!batch) {
    return <div className="p-4 text-center text-muted-foreground">No active batch</div>;
  }

  const remaining = batch.feedInventory.totalBags - batch.feedInventory.usedBags;
  const feedPct = batch.feedInventory.totalBags > 0 ? (remaining / batch.feedInventory.totalBags) * 100 : 0;
  const mortalityRate = getMortalityRate(batch);
  const totalDeaths = batch.initialCount - batch.currentCount;
  const fmt = (n: number) => '₦' + n.toLocaleString(undefined, { maximumFractionDigits: 0 });

  return (
    <div className="px-4 pt-4 pb-20 space-y-4 max-w-lg mx-auto animate-slide-up">
      <div>
        <h1 className="text-lg font-display font-bold">Inventory & Health</h1>
        <p className="text-sm text-muted-foreground">{batch.name}</p>
      </div>

      {/* Feed Inventory */}
      <div className="card-matte rounded-lg p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Package size={16} className="text-primary" />
          <h3 className="text-xs font-display font-semibold uppercase tracking-wider text-muted-foreground">Feed Inventory</h3>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total</p>
            <p className="font-data text-xl font-bold">{batch.feedInventory.totalBags}</p>
            <p className="text-[10px] text-muted-foreground">bags</p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Used</p>
            <p className="font-data text-xl font-bold">{batch.feedInventory.usedBags}</p>
            <p className="text-[10px] text-muted-foreground">bags</p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Remaining</p>
            <p className={`font-data text-xl font-bold ${remaining <= 3 ? 'text-destructive' : ''}`}>{remaining}</p>
            <p className="text-[10px] text-muted-foreground">bags</p>
          </div>
        </div>

        <div className="space-y-1">
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${remaining <= 3 ? 'bg-destructive' : 'bg-primary'}`}
              style={{ width: `${feedPct}%` }}
            />
          </div>
          <p className="text-[10px] text-muted-foreground text-right">{feedPct.toFixed(0)}% remaining</p>
        </div>

        <div className="pt-1 border-t border-border">
          <p className="text-sm text-muted-foreground">
            Cost per bag: <span className="font-data font-semibold text-foreground">{fmt(batch.feedInventory.costPerBag)}</span>
          </p>
        </div>

        {remaining <= 3 && (
          <div className="flex items-start gap-2 p-2 rounded-md bg-destructive/10 border border-destructive/20">
            <AlertTriangle size={14} className="text-destructive mt-0.5 shrink-0" />
            <p className="text-xs text-destructive">Low feed stock! Only {remaining} bags remaining. Consider purchasing more feed soon.</p>
          </div>
        )}
      </div>

      {/* Mortality Tracker */}
      <div className="card-matte rounded-lg p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Skull size={16} className={mortalityRate > 5 ? 'text-destructive' : 'text-muted-foreground'} />
          <h3 className="text-xs font-display font-semibold uppercase tracking-wider text-muted-foreground">Mortality Tracker</h3>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Deaths</p>
            <p className="font-data text-xl font-bold text-destructive">{totalDeaths}</p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Rate</p>
            <p className={`font-data text-xl font-bold ${mortalityRate > 5 ? 'text-destructive' : ''}`}>{mortalityRate.toFixed(1)}%</p>
          </div>
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Alive</p>
            <p className="font-data text-xl font-bold text-profit">{batch.currentCount}</p>
          </div>
        </div>

        {mortalityRate > 5 && (
          <div className="flex items-start gap-2 p-2 rounded-md bg-destructive/10 border border-destructive/20">
            <AlertTriangle size={14} className="text-destructive mt-0.5 shrink-0" />
            <div className="text-xs text-destructive space-y-1">
              <p className="font-semibold">Warning: Mortality rate above normal levels</p>
              <ul className="list-disc list-inside space-y-0.5">
                <li>Check water quality</li>
                <li>Check ventilation</li>
                <li>Consult a veterinarian</li>
              </ul>
            </div>
          </div>
        )}

        {/* Mortality Log */}
        {batch.mortality.length > 0 && (
          <div className="pt-2 border-t border-border space-y-1.5">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Recent Records</p>
            {[...batch.mortality].reverse().map(m => (
              <div key={m.id} className="flex items-center justify-between py-1 border-b border-border/50 last:border-0">
                <div>
                  <p className="text-sm text-destructive font-medium">-{m.count} {m.count === 1 ? 'bird' : 'birds'}</p>
                  {m.note && <p className="text-[10px] text-muted-foreground">{m.note}</p>}
                </div>
                <span className="text-[10px] text-muted-foreground">{m.date}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
