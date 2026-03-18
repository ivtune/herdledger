import type { BatchWithDetails } from '@/hooks/useBatches';
import ProfitMeter from './ProfitMeter';
import { Bird, Skull, Wheat, TrendingUp, ChevronRight, Zap, ShieldCheck } from 'lucide-react';

interface Props {
  batch: BatchWithDetails;
}

function getDayOfProduction(batch: BatchWithDetails): number {
  const start = new Date(batch.start_date);
  const now = new Date();
  return Math.max(1, Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);
}

function getTotalCost(batch: BatchWithDetails): number {
  return batch.expenses.reduce((sum, e) => sum + e.amount, 0);
}

function getCostPerAnimal(batch: BatchWithDetails): number {
  if (batch.current_count === 0) return 0;
  return getTotalCost(batch) / batch.current_count;
}

function getMortalityRate(batch: BatchWithDetails): number {
  if (batch.initial_count === 0) return 0;
  return ((batch.initial_count - batch.current_count) / batch.initial_count) * 100;
}

function getBreakevenPrice(batch: BatchWithDetails): number {
  return getCostPerAnimal(batch) * (1 + batch.profit_margin_target / 100);
}

function getProjectedRevenue(batch: BatchWithDetails): number {
  return batch.current_count * batch.market_price_per_animal;
}

function getProjectedProfit(batch: BatchWithDetails): number {
  return getProjectedRevenue(batch) - getTotalCost(batch);
}

function getFeedCostPercentage(batch: BatchWithDetails): number {
  const total = getTotalCost(batch);
  if (total === 0) return 0;
  const feedCost = batch.expenses.filter(e => e.category === 'feed').reduce((sum, e) => sum + e.amount, 0);
  return (feedCost / total) * 100;
}

export default function Dashboard({ batch }: Props) {
  const day = getDayOfProduction(batch);
  const totalCost = getTotalCost(batch);
  const costPerAnimal = getCostPerAnimal(batch);
  const mortalityRate = getMortalityRate(batch);
  const breakevenPrice = getBreakevenPrice(batch);
  const revenue = getProjectedRevenue(batch);
  const profit = getProjectedProfit(batch);
  const feedPct = getFeedCostPercentage(batch);
  const remainingFeed = batch.feed_total_bags - batch.feed_used_bags;
  const dayProgress = Math.min(100, (day / batch.target_days) * 100);
  const survivalRate = ((batch.current_count / batch.initial_count) * 100).toFixed(1);
  const roi = totalCost > 0 ? ((profit / totalCost) * 100).toFixed(1) : '0';

  const fmt = (n: number) => '₦' + n.toLocaleString(undefined, { maximumFractionDigits: 0 });

  return (
    <div className="space-y-4">
      {/* Batch & Day Progress */}
      <div className="card-glass p-4 space-y-3 animate-slide-up">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">Active Batch</p>
            <h2 className="text-base font-display font-bold">{batch.name}</h2>
          </div>
          <div className="text-right">
            <p className="font-data text-2xl font-bold text-primary">{day}</p>
            <p className="text-[10px] text-muted-foreground">of {batch.target_days} days</p>
          </div>
        </div>
        <div className="space-y-1">
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full rounded-full gradient-primary transition-all duration-700 ease-out" style={{ width: `${dayProgress}%` }} />
          </div>
          <div className="flex justify-between text-[9px] text-muted-foreground">
            <span>Start</span>
            <span className="font-data font-medium text-foreground">{dayProgress.toFixed(0)}% complete</span>
            <span>Day {batch.target_days}</span>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 gap-3 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <StatCard icon={Bird} label="Animals Alive" value={batch.current_count.toLocaleString()} sub={`${survivalRate}% survival`} color="primary" />
        <StatCard icon={Skull} label="Mortality Rate" value={`${mortalityRate.toFixed(1)}%`} sub={`${batch.initial_count - batch.current_count} lost`} alert={mortalityRate > 5} color="destructive" />
        <StatCard icon={Wheat} label="Feed Stock" value={`${remainingFeed} bags`} sub={`${batch.feed_used_bags} consumed`} alert={remainingFeed <= 3} color="accent" />
        <StatCard icon={TrendingUp} label="Breakeven" value={fmt(breakevenPrice)} sub="min. sell price" color="primary" />
      </div>

      {/* Profit Meter */}
      <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <ProfitMeter
          currentCount={batch.current_count}
          costPerAnimal={costPerAnimal}
          marketPrice={batch.market_price_per_animal}
          totalCost={totalCost}
          profit={profit}
        />
      </div>

      {/* Financial Summary */}
      <div className="card-glass p-4 space-y-3 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-display font-semibold uppercase tracking-widest text-muted-foreground">Financial Summary</h3>
          <ChevronRight size={14} className="text-muted-foreground" />
        </div>
        <div className="space-y-2">
          <FinRow label="Total Cost" value={fmt(totalCost)} />
          <FinRow label="Cost Per Animal" value={fmt(costPerAnimal)} />
          <FinRow label="Market Price" value={fmt(batch.market_price_per_animal)} />
          <FinRow label="Projected Revenue" value={fmt(revenue)} accent />
          <div className="border-t border-border/60 pt-2 mt-1">
            <FinRow label="Projected Profit" value={fmt(profit)} bold accent={profit > 0} loss={profit < 0} />
          </div>
        </div>
      </div>

      {/* ROI & Health */}
      <div className="grid grid-cols-2 gap-3 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="card-glass p-4 text-center">
          <Zap size={18} className="mx-auto mb-1 text-accent" />
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">ROI</p>
          <p className={`font-data text-2xl font-bold ${parseFloat(roi) > 0 ? 'text-profit' : 'text-destructive'}`}>{roi}%</p>
        </div>
        <div className="card-glass p-4 text-center">
          <ShieldCheck size={18} className="mx-auto mb-1 text-primary" />
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Flock Health</p>
          <p className={`font-data text-2xl font-bold ${mortalityRate <= 3 ? 'text-profit' : mortalityRate <= 5 ? 'text-warning' : 'text-destructive'}`}>
            {mortalityRate <= 3 ? 'Good' : mortalityRate <= 5 ? 'Fair' : 'Alert'}
          </p>
        </div>
      </div>

      {/* Daily Insights */}
      <div className="card-glass p-4 space-y-3 animate-slide-up" style={{ animationDelay: '0.25s' }}>
        <h3 className="text-xs font-display font-semibold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
          <Zap size={12} className="text-accent" /> Daily Insights
        </h3>
        <div className="space-y-2">
          <InsightCard emoji="🌾" text={`Feed cost is ${feedPct.toFixed(0)}% of total expenses.${feedPct > 60 ? ` Reducing waste by 5% saves ${fmt(totalCost * 0.05)}.` : ''}`} />
          {mortalityRate > 5 && <InsightCard emoji="⚠️" text={`Mortality at ${mortalityRate.toFixed(1)}% — above 5% threshold. Check ventilation and water.`} alert />}
          {remainingFeed <= 5 && <InsightCard emoji="📦" text={`Only ${remainingFeed} bags remaining. Plan your next purchase.`} alert />}
          <InsightCard emoji="💰" text={`At ${fmt(batch.market_price_per_animal)}, each animal generates ${fmt(batch.market_price_per_animal - costPerAnimal)} profit.`} />
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, alert, color }: {
  icon: React.ElementType; label: string; value: string; sub: string; alert?: boolean; color?: string;
}) {
  return (
    <div className={`card-glass p-3.5 ${alert ? 'border-destructive/30 bg-destructive/5' : ''}`}>
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${alert ? 'bg-destructive/10' : color === 'accent' ? 'bg-accent/10' : 'bg-primary/10'}`}>
          <Icon size={14} className={alert ? 'text-destructive' : color === 'accent' ? 'text-accent' : 'text-primary'} />
        </div>
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">{label}</span>
      </div>
      <p className={`font-data text-xl font-bold ${alert ? 'text-destructive' : ''}`}>{value}</p>
      <p className="text-[11px] text-muted-foreground mt-0.5">{sub}</p>
    </div>
  );
}

function FinRow({ label, value, bold, accent, loss }: {
  label: string; value: string; bold?: boolean; accent?: boolean; loss?: boolean;
}) {
  return (
    <div className="flex justify-between items-center">
      <span className={`text-sm ${bold ? 'font-semibold' : 'text-muted-foreground'}`}>{label}</span>
      <span className={`font-data text-sm ${bold ? 'font-bold text-base' : ''} ${accent ? 'text-profit' : ''} ${loss ? 'text-destructive' : ''}`}>{value}</span>
    </div>
  );
}

function InsightCard({ emoji, text, alert }: { emoji: string; text: string; alert?: boolean }) {
  return (
    <div className={`flex items-start gap-2.5 p-3 rounded-xl ${alert ? 'bg-destructive/5 border border-destructive/15' : 'bg-muted/50'}`}>
      <span className="text-base mt-0.5">{emoji}</span>
      <p className={`text-[13px] leading-relaxed ${alert ? 'text-destructive' : 'text-foreground/80'}`}>{text}</p>
    </div>
  );
}
