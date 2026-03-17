import { useFarmStore } from '@/store/farmStore';
import {
  getDayOfProduction, getTotalCost, getCostPerAnimal, getMortalityRate,
  getBreakevenPrice, getProjectedRevenue, getProjectedProfit, getFeedCostPercentage,
} from '@/types/farm';
import ProfitMeter from './ProfitMeter';
import { Bird, Skull, Wheat, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const batch = useFarmStore(s => s.getActiveBatch());

  if (!batch) {
    return <div className="p-4 text-center text-muted-foreground">No active batch</div>;
  }

  const day = getDayOfProduction(batch);
  const totalCost = getTotalCost(batch);
  const costPerAnimal = getCostPerAnimal(batch);
  const mortalityRate = getMortalityRate(batch);
  const breakevenPrice = getBreakevenPrice(batch);
  const revenue = getProjectedRevenue(batch);
  const profit = getProjectedProfit(batch);
  const feedPct = getFeedCostPercentage(batch);
  const remainingFeed = batch.feedInventory.totalBags - batch.feedInventory.usedBags;

  const fmt = (n: number) => '₦' + n.toLocaleString(undefined, { maximumFractionDigits: 0 });

  return (
    <div className="px-4 pt-4 pb-20 space-y-4 max-w-lg mx-auto animate-slide-up">
      {/* Header */}
      <div>
        <h1 className="text-lg font-display font-bold">{batch.name}</h1>
        <p className="text-sm text-muted-foreground">
          Day <span className="font-data font-semibold text-foreground">{day}</span> of {batch.targetDays}
        </p>
        {/* Day progress bar */}
        <div className="h-1.5 bg-muted rounded-full mt-2 overflow-hidden">
          <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${Math.min(100, (day / batch.targetDays) * 100)}%` }} />
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard icon={Bird} label="Animals Alive" value={batch.currentCount.toLocaleString()} sub={`of ${batch.initialCount.toLocaleString()}`} />
        <StatCard icon={Skull} label="Mortality Rate" value={`${mortalityRate.toFixed(1)}%`} sub={`${batch.initialCount - batch.currentCount} lost`}
          alert={mortalityRate > 5} />
        <StatCard icon={Wheat} label="Feed Remaining" value={`${remainingFeed} bags`} sub={`${batch.feedInventory.usedBags} used`} />
        <StatCard icon={TrendingUp} label="Breakeven Price" value={fmt(breakevenPrice)} sub="min. sell price" />
      </div>

      {/* Profit Meter */}
      <ProfitMeter batch={batch} />

      {/* Financial Summary */}
      <div className="card-matte rounded-lg p-4 space-y-2">
        <h3 className="text-xs font-display font-semibold uppercase tracking-wider text-muted-foreground">Financial Summary</h3>
        <div className="space-y-1.5">
          <FinRow label="Total Cost" value={fmt(totalCost)} />
          <FinRow label="Cost Per Animal" value={fmt(costPerAnimal)} />
          <FinRow label="Projected Revenue" value={fmt(revenue)} accent />
          <div className="border-t border-border pt-1.5">
            <FinRow label="Projected Profit" value={fmt(profit)} bold accent={profit > 0} loss={profit < 0} />
          </div>
        </div>
      </div>

      {/* Daily Insight */}
      <div className="card-matte rounded-lg p-4 border-l-4 border-l-accent">
        <p className="text-xs font-semibold text-accent-foreground mb-1">💡 Daily Insight</p>
        <p className="text-sm text-foreground/80">
          Feed cost currently represents <span className="font-data font-semibold">{feedPct.toFixed(0)}%</span> of your farm expenses.
          {feedPct > 60 && ` Reducing feed waste by 5% could increase profit by ${fmt(totalCost * 0.05)}.`}
        </p>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, alert }: {
  icon: React.ElementType; label: string; value: string; sub: string; alert?: boolean;
}) {
  return (
    <div className="card-matte rounded-lg p-3">
      <div className="flex items-center gap-2 mb-1">
        <Icon size={14} className={alert ? 'text-destructive' : 'text-muted-foreground'} />
        <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
      </div>
      <p className={`font-data text-xl font-bold ${alert ? 'text-destructive' : ''}`}>{value}</p>
      <p className="text-[11px] text-muted-foreground">{sub}</p>
    </div>
  );
}

function FinRow({ label, value, bold, accent, loss }: {
  label: string; value: string; bold?: boolean; accent?: boolean; loss?: boolean;
}) {
  return (
    <div className="flex justify-between items-center">
      <span className={`text-sm ${bold ? 'font-semibold' : 'text-muted-foreground'}`}>{label}</span>
      <span className={`font-data text-sm ${bold ? 'font-bold text-base' : ''} ${accent ? 'text-profit' : ''} ${loss ? 'text-destructive' : ''}`}>
        {value}
      </span>
    </div>
  );
}
