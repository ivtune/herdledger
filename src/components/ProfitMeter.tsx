import type { Batch } from '@/types/farm';
import { getTotalCost, getProjectedRevenue, getProjectedProfit, getCostPerAnimal, getProfitStatus } from '@/types/farm';

interface ProfitMeterProps {
  batch: Batch;
}

export default function ProfitMeter({ batch }: ProfitMeterProps) {
  const totalCost = getTotalCost(batch);
  const revenue = getProjectedRevenue(batch);
  const profit = getProjectedProfit(batch);
  const costPerAnimal = getCostPerAnimal(batch);
  const status = getProfitStatus(batch);

  // Gauge: profit as % of cost, clamped to 0-100
  const profitMargin = totalCost > 0 ? ((revenue - totalCost) / totalCost) * 100 : 0;
  const gaugePercent = Math.max(0, Math.min(100, profitMargin + 50)); // 50% = breakeven

  const statusColor = status === 'profit' ? 'bg-profit' : status === 'loss' ? 'bg-loss' : 'bg-breakeven';
  const statusLabel = status === 'profit' ? 'Profitable' : status === 'loss' ? 'Loss Risk' : 'Breakeven';

  return (
    <div className="card-matte rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-display font-semibold uppercase tracking-wider text-muted-foreground">
          Today's Farm Status
        </h3>
        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] uppercase tracking-wider font-semibold border
          ${status === 'profit' ? 'text-profit border-profit/30 bg-profit/10' :
            status === 'loss' ? 'text-destructive border-destructive/30 bg-destructive/10' :
            'text-warning border-warning/30 bg-warning/10'}`}>
          {statusLabel}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Birds Alive</p>
          <p className="font-data text-lg font-semibold">{batch.currentCount.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Cost/Bird</p>
          <p className="font-data text-lg font-semibold">₦{costPerAnimal.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
        </div>
        <div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Mkt Price</p>
          <p className="font-data text-lg font-semibold">₦{batch.marketPricePerAnimal.toLocaleString()}</p>
        </div>
      </div>

      {/* Profit Gauge */}
      <div className="space-y-1.5">
        <div className="h-3 w-full bg-muted rounded-full overflow-hidden relative">
          <div
            className={`h-full rounded-full transition-all duration-500 ${statusColor}`}
            style={{ width: `${gaugePercent}%` }}
          />
        </div>
        <div className="flex justify-between text-[9px] text-muted-foreground uppercase tracking-wider">
          <span>Loss</span>
          <span>Breakeven</span>
          <span>Profit</span>
        </div>
      </div>

      {/* Estimated Profit */}
      <div className="text-center pt-1">
        <p className="text-xs text-muted-foreground">Estimated Profit If Sold Today</p>
        <p className={`font-data text-2xl font-bold ${status === 'profit' ? 'text-profit' : status === 'loss' ? 'text-destructive' : 'text-warning'}`}>
          {profit >= 0 ? '₦' : '-₦'}{Math.abs(profit).toLocaleString(undefined, { maximumFractionDigits: 0 })}
        </p>
      </div>
    </div>
  );
}
