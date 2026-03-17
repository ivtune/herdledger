import { useFarmStore } from '@/store/farmStore';
import {
  getDayOfProduction, getTotalCost, getCostPerAnimal, getMortalityRate,
  getBreakevenPrice, getProjectedRevenue, getProjectedProfit, getFeedCostPercentage,
} from '@/types/farm';
import ProfitMeter from './ProfitMeter';
import { Bird, Skull, Wheat, TrendingUp, ChevronRight, Zap, ShieldCheck, AlertTriangle } from 'lucide-react';
import logo from '@/assets/logo.jpg';

export default function Dashboard() {
  const batch = useFarmStore(s => s.getActiveBatch());

  if (!batch) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-8">
        <img src={logo} alt="HerdLedger" className="w-16 h-16 rounded-2xl" />
        <p className="text-muted-foreground text-center">No active batch. Start logging your farm today.</p>
      </div>
    );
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
  const dayProgress = Math.min(100, (day / batch.targetDays) * 100);
  const survivalRate = ((batch.currentCount / batch.initialCount) * 100).toFixed(1);
  const roi = totalCost > 0 ? ((profit / totalCost) * 100).toFixed(1) : '0';

  const fmt = (n: number) => '₦' + n.toLocaleString(undefined, { maximumFractionDigits: 0 });

  return (
    <div className="px-4 pt-3 pb-24 space-y-4 max-w-lg mx-auto">
      {/* Header with Logo */}
      <div className="flex items-center gap-3 animate-fade-in">
        <img src={logo} alt="HerdLedger" className="w-10 h-10 rounded-xl shadow-sm" />
        <div className="flex-1">
          <h1 className="text-lg font-display font-bold tracking-tight">HerdLedger</h1>
          <p className="text-[11px] text-muted-foreground tracking-wide">Livestock Financial Intelligence</p>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20">
          <div className="w-1.5 h-1.5 rounded-full bg-profit animate-pulse" />
          <span className="text-[10px] font-medium text-primary uppercase tracking-wider">Live</span>
        </div>
      </div>

      {/* Batch & Day Progress */}
      <div className="card-glass p-4 space-y-3 animate-slide-up">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium">Active Batch</p>
            <h2 className="text-base font-display font-bold">{batch.name}</h2>
          </div>
          <div className="text-right">
            <p className="font-data text-2xl font-bold text-primary">{day}</p>
            <p className="text-[10px] text-muted-foreground">of {batch.targetDays} days</p>
          </div>
        </div>
        <div className="space-y-1">
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full rounded-full gradient-primary transition-all duration-700 ease-out"
              style={{ width: `${dayProgress}%` }}
            />
          </div>
          <div className="flex justify-between text-[9px] text-muted-foreground">
            <span>Start</span>
            <span className="font-data font-medium text-foreground">{dayProgress.toFixed(0)}% complete</span>
            <span>Day {batch.targetDays}</span>
          </div>
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 gap-3 animate-slide-up" style={{ animationDelay: '0.05s' }}>
        <StatCard
          icon={Bird}
          label="Animals Alive"
          value={batch.currentCount.toLocaleString()}
          sub={`${survivalRate}% survival`}
          color="primary"
        />
        <StatCard
          icon={Skull}
          label="Mortality Rate"
          value={`${mortalityRate.toFixed(1)}%`}
          sub={`${batch.initialCount - batch.currentCount} lost`}
          alert={mortalityRate > 5}
          color="destructive"
        />
        <StatCard
          icon={Wheat}
          label="Feed Stock"
          value={`${remainingFeed} bags`}
          sub={`${batch.feedInventory.usedBags} consumed`}
          alert={remainingFeed <= 3}
          color="accent"
        />
        <StatCard
          icon={TrendingUp}
          label="Breakeven"
          value={fmt(breakevenPrice)}
          sub="min. sell price"
          color="primary"
        />
      </div>

      {/* Profit Meter */}
      <div className="animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <ProfitMeter batch={batch} />
      </div>

      {/* Financial Summary */}
      <div className="card-glass p-4 space-y-3 animate-slide-up" style={{ animationDelay: '0.15s' }}>
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-display font-semibold uppercase tracking-widest text-muted-foreground">
            Financial Summary
          </h3>
          <ChevronRight size={14} className="text-muted-foreground" />
        </div>
        <div className="space-y-2">
          <FinRow label="Total Cost" value={fmt(totalCost)} />
          <FinRow label="Cost Per Animal" value={fmt(costPerAnimal)} />
          <FinRow label="Market Price" value={fmt(batch.marketPricePerAnimal)} />
          <FinRow label="Projected Revenue" value={fmt(revenue)} accent />
          <div className="border-t border-border/60 pt-2 mt-1">
            <FinRow label="Projected Profit" value={fmt(profit)} bold accent={profit > 0} loss={profit < 0} />
          </div>
        </div>
      </div>

      {/* ROI & Performance */}
      <div className="grid grid-cols-2 gap-3 animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="card-glass p-4 text-center">
          <Zap size={18} className="mx-auto mb-1 text-accent" />
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest">ROI</p>
          <p className={`font-data text-2xl font-bold ${parseFloat(roi) > 0 ? 'text-profit' : 'text-destructive'}`}>
            {roi}%
          </p>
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
          <Zap size={12} className="text-accent" />
          Daily Insights
        </h3>
        <div className="space-y-2">
          <InsightCard
            emoji="🌾"
            text={`Feed cost is ${feedPct.toFixed(0)}% of total expenses.${feedPct > 60 ? ` Reducing waste by 5% saves ${fmt(totalCost * 0.05)}.` : ''}`}
          />
          {mortalityRate > 5 && (
            <InsightCard
              emoji="⚠️"
              text={`Mortality at ${mortalityRate.toFixed(1)}% — above the 5% threshold. Check ventilation and water quality.`}
              alert
            />
          )}
          {remainingFeed <= 5 && (
            <InsightCard
              emoji="📦"
              text={`Only ${remainingFeed} bags of feed remaining. Plan your next purchase to avoid stockouts.`}
              alert
            />
          )}
          <InsightCard
            emoji="💰"
            text={`At current market price of ${fmt(batch.marketPricePerAnimal)}, each bird generates ${fmt(batch.marketPricePerAnimal - costPerAnimal)} profit.`}
          />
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
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${
          alert ? 'bg-destructive/10' : 
          color === 'accent' ? 'bg-accent/10' : 'bg-primary/10'
        }`}>
          <Icon size={14} className={
            alert ? 'text-destructive' : 
            color === 'accent' ? 'text-accent' : 'text-primary'
          } />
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
      <span className={`font-data text-sm ${bold ? 'font-bold text-base' : ''} ${accent ? 'text-profit' : ''} ${loss ? 'text-destructive' : ''}`}>
        {value}
      </span>
    </div>
  );
}

function InsightCard({ emoji, text, alert }: { emoji: string; text: string; alert?: boolean }) {
  return (
    <div className={`flex items-start gap-2.5 p-3 rounded-xl ${
      alert ? 'bg-destructive/5 border border-destructive/15' : 'bg-muted/50'
    }`}>
      <span className="text-base mt-0.5">{emoji}</span>
      <p className={`text-[13px] leading-relaxed ${alert ? 'text-destructive' : 'text-foreground/80'}`}>{text}</p>
    </div>
  );
}
