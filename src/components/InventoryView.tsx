import { useFarmStore } from '@/store/farmStore';
import { getMortalityRate } from '@/types/farm';
import { Package, Skull, AlertTriangle, ShieldCheck, Activity, Heart } from 'lucide-react';

export default function InventoryView() {
  const batch = useFarmStore(s => s.getActiveBatch());

  if (!batch) {
    return <div className="p-4 text-center text-muted-foreground">No active batch</div>;
  }

  const remaining = batch.feedInventory.totalBags - batch.feedInventory.usedBags;
  const feedPct = batch.feedInventory.totalBags > 0 ? (remaining / batch.feedInventory.totalBags) * 100 : 0;
  const mortalityRate = getMortalityRate(batch);
  const totalDeaths = batch.initialCount - batch.currentCount;
  const survivalRate = ((batch.currentCount / batch.initialCount) * 100).toFixed(1);
  const fmt = (n: number) => '₦' + n.toLocaleString(undefined, { maximumFractionDigits: 0 });

  return (
    <div className="px-4 pt-4 pb-24 space-y-4 max-w-lg mx-auto">
      <div className="animate-fade-in">
        <h1 className="text-lg font-display font-bold tracking-tight">Inventory & Health</h1>
        <p className="text-sm text-muted-foreground">{batch.name}</p>
      </div>

      {/* Feed Inventory */}
      <div className="card-glass p-4 space-y-4 animate-slide-up">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
            <Package size={16} className="text-primary" />
          </div>
          <h3 className="text-sm font-display font-semibold">Feed Inventory</h3>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-2.5 bg-muted/50 rounded-xl">
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Total</p>
            <p className="font-data text-xl font-bold">{batch.feedInventory.totalBags}</p>
            <p className="text-[10px] text-muted-foreground">bags</p>
          </div>
          <div className="p-2.5 bg-muted/50 rounded-xl">
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Used</p>
            <p className="font-data text-xl font-bold">{batch.feedInventory.usedBags}</p>
            <p className="text-[10px] text-muted-foreground">bags</p>
          </div>
          <div className={`p-2.5 rounded-xl ${remaining <= 3 ? 'bg-destructive/5 border border-destructive/20' : 'bg-muted/50'}`}>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Left</p>
            <p className={`font-data text-xl font-bold ${remaining <= 3 ? 'text-destructive' : 'text-profit'}`}>{remaining}</p>
            <p className="text-[10px] text-muted-foreground">bags</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${remaining <= 3 ? 'bg-destructive' : 'gradient-primary'}`}
              style={{ width: `${feedPct}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>Cost/bag: <span className="font-data font-semibold text-foreground">{fmt(batch.feedInventory.costPerBag)}</span></span>
            <span className="font-data font-medium">{feedPct.toFixed(0)}% remaining</span>
          </div>
        </div>

        {remaining <= 3 && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-destructive/5 border border-destructive/20">
            <AlertTriangle size={14} className="text-destructive mt-0.5 shrink-0" />
            <p className="text-xs text-destructive leading-relaxed">Low feed stock! Only {remaining} bags remaining. Purchase more feed soon.</p>
          </div>
        )}
      </div>

      {/* Flock Health */}
      <div className="card-glass p-4 space-y-4 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <div className="flex items-center gap-2.5">
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${mortalityRate > 5 ? 'bg-destructive/10' : 'bg-profit/10'}`}>
            <Heart size={16} className={mortalityRate > 5 ? 'text-destructive' : 'text-profit'} />
          </div>
          <h3 className="text-sm font-display font-semibold">Flock Health</h3>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="p-2.5 bg-destructive/5 rounded-xl">
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Deaths</p>
            <p className="font-data text-xl font-bold text-destructive">{totalDeaths}</p>
          </div>
          <div className={`p-2.5 rounded-xl ${mortalityRate > 5 ? 'bg-destructive/5' : 'bg-muted/50'}`}>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Mortality</p>
            <p className={`font-data text-xl font-bold ${mortalityRate > 5 ? 'text-destructive' : ''}`}>{mortalityRate.toFixed(1)}%</p>
          </div>
          <div className="p-2.5 bg-profit/5 rounded-xl">
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Alive</p>
            <p className="font-data text-xl font-bold text-profit">{batch.currentCount.toLocaleString()}</p>
          </div>
        </div>

        {/* Survival Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-muted-foreground">Survival Rate</span>
            <span className="font-data font-semibold text-profit">{survivalRate}%</span>
          </div>
          <div className="h-2.5 bg-muted rounded-full overflow-hidden">
            <div className="h-full rounded-full gradient-profit transition-all duration-500" style={{ width: `${survivalRate}%` }} />
          </div>
        </div>

        {mortalityRate > 5 && (
          <div className="flex items-start gap-2.5 p-3 rounded-xl bg-destructive/5 border border-destructive/20">
            <AlertTriangle size={14} className="text-destructive mt-0.5 shrink-0" />
            <div className="text-xs text-destructive space-y-1.5">
              <p className="font-semibold">Mortality above normal (5% threshold)</p>
              <ul className="list-disc list-inside space-y-0.5 text-destructive/80">
                <li>Check water quality & availability</li>
                <li>Inspect ventilation systems</li>
                <li>Review feed quality</li>
                <li>Consult a veterinarian</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Mortality Log */}
      {batch.mortality.length > 0 && (
        <div className="card-glass p-4 space-y-3 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <h3 className="text-xs font-display font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
            <Activity size={12} className="text-muted-foreground" />
            Mortality Log
          </h3>
          <div className="space-y-1">
            {[...batch.mortality].reverse().map(m => (
              <div key={m.id} className="flex items-center justify-between py-2.5 border-b border-border/40 last:border-0">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-destructive/10 flex items-center justify-center">
                    <Skull size={12} className="text-destructive" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-destructive">-{m.count} {m.count === 1 ? 'bird' : 'birds'}</p>
                    {m.note && <p className="text-[10px] text-muted-foreground">{m.note}</p>}
                  </div>
                </div>
                <span className="text-[10px] text-muted-foreground font-data">{m.date}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
