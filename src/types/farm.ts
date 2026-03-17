export type ExpenseCategory =
  | 'feed'
  | 'chicks'
  | 'medication'
  | 'vaccines'
  | 'transport'
  | 'fuel'
  | 'bedding'
  | 'labour'
  | 'other';

export interface Expense {
  id: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  quantity?: number;
  unit?: string;
  date: string;
}

export interface MortalityRecord {
  id: string;
  count: number;
  date: string;
  note?: string;
}

export interface FeedInventory {
  totalBags: number;
  usedBags: number;
  costPerBag: number;
}

export interface Batch {
  id: string;
  name: string;
  animalType: string;
  startDate: string;
  targetDays: number;
  initialCount: number;
  currentCount: number;
  expenses: Expense[];
  mortality: MortalityRecord[];
  feedInventory: FeedInventory;
  marketPricePerAnimal: number;
  profitMarginTarget: number; // percentage
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  action?: ChatAction;
}

export interface ChatAction {
  type: 'feed_usage' | 'feed_purchase' | 'mortality' | 'expense' | 'medication';
  data: Record<string, number | string>;
}

// Computed helpers
export function getDayOfProduction(batch: Batch): number {
  const start = new Date(batch.startDate);
  const now = new Date();
  return Math.max(1, Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);
}

export function getTotalCost(batch: Batch): number {
  return batch.expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function getCostPerAnimal(batch: Batch): number {
  if (batch.currentCount === 0) return 0;
  return getTotalCost(batch) / batch.currentCount;
}

export function getMortalityRate(batch: Batch): number {
  if (batch.initialCount === 0) return 0;
  const deaths = batch.initialCount - batch.currentCount;
  return (deaths / batch.initialCount) * 100;
}

export function getBreakevenPrice(batch: Batch): number {
  const cost = getCostPerAnimal(batch);
  return cost * (1 + batch.profitMarginTarget / 100);
}

export function getProjectedRevenue(batch: Batch): number {
  return batch.currentCount * batch.marketPricePerAnimal;
}

export function getProjectedProfit(batch: Batch): number {
  return getProjectedRevenue(batch) - getTotalCost(batch);
}

export function getProfitStatus(batch: Batch): 'profit' | 'breakeven' | 'loss' {
  const profit = getProjectedProfit(batch);
  const cost = getTotalCost(batch);
  if (cost === 0) return 'profit';
  const margin = (profit / cost) * 100;
  if (margin > 10) return 'profit';
  if (margin > -5) return 'breakeven';
  return 'loss';
}

export function getFeedCostPercentage(batch: Batch): number {
  const total = getTotalCost(batch);
  if (total === 0) return 0;
  const feedCost = batch.expenses
    .filter(e => e.category === 'feed')
    .reduce((sum, e) => sum + e.amount, 0);
  return (feedCost / total) * 100;
}
