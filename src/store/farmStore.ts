import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Batch, ChatMessage, Expense, MortalityRecord } from '@/types/farm';

interface FarmStore {
  batches: Batch[];
  activeBatchId: string | null;
  chatMessages: ChatMessage[];

  getActiveBatch: () => Batch | undefined;
  addExpense: (batchId: string, expense: Expense) => void;
  addMortality: (batchId: string, record: MortalityRecord) => void;
  useFeed: (batchId: string, bags: number) => void;
  purchaseFeed: (batchId: string, bags: number, totalCost: number) => void;
  addChatMessage: (message: ChatMessage) => void;
  setActiveBatch: (id: string) => void;
}

const DEMO_BATCH: Batch = {
  id: 'batch-1',
  name: 'Broilers – March 2026',
  animalType: 'Broilers',
  startDate: '2026-02-27',
  targetDays: 42,
  initialCount: 1000,
  currentCount: 950,
  marketPricePerAnimal: 1650,
  profitMarginTarget: 20,
  feedInventory: {
    totalBags: 30,
    usedBags: 22,
    costPerBag: 13000,
  },
  expenses: [
    { id: 'e1', category: 'chicks', description: 'Day-old chicks (1000)', amount: 350000, quantity: 1000, date: '2026-02-27' },
    { id: 'e2', category: 'feed', description: 'Starter feed (10 bags)', amount: 130000, quantity: 10, unit: 'bags', date: '2026-02-27' },
    { id: 'e3', category: 'feed', description: 'Grower feed (12 bags)', amount: 156000, quantity: 12, unit: 'bags', date: '2026-03-06' },
    { id: 'e4', category: 'medication', description: 'Antibiotics & vitamins', amount: 25000, date: '2026-03-01' },
    { id: 'e5', category: 'vaccines', description: 'Newcastle + Gumboro', amount: 18000, date: '2026-03-03' },
    { id: 'e6', category: 'bedding', description: 'Sawdust (5 bags)', amount: 7500, quantity: 5, date: '2026-02-27' },
    { id: 'e7', category: 'fuel', description: 'Generator fuel', amount: 35000, date: '2026-03-10' },
    { id: 'e8', category: 'labour', description: 'Farm attendant (2 weeks)', amount: 30000, date: '2026-03-13' },
    { id: 'e9', category: 'feed', description: 'Finisher feed (8 bags)', amount: 104000, quantity: 8, unit: 'bags', date: '2026-03-13' },
  ],
  mortality: [
    { id: 'm1', count: 20, date: '2026-03-01', note: 'First week losses' },
    { id: 'm2', count: 15, date: '2026-03-05', note: 'Cold stress' },
    { id: 'm3', count: 15, date: '2026-03-12', note: 'Various' },
  ],
};

export const useFarmStore = create<FarmStore>()(
  persist(
    (set, get) => ({
      batches: [DEMO_BATCH],
      activeBatchId: 'batch-1',
      chatMessages: [
        {
          id: 'welcome',
          role: 'assistant',
          content: "Good morning 👋\nWelcome to **HerdLedger**! I'm your farm assistant.\n\nYour batch **Broilers – March 2026** is on Day 18 of 42.\n\n**950 birds alive** • Mortality: 5.0%\n\nYou're on track to make **₦718,000** this batch.\n\nWhat would you like to log today?",
          timestamp: new Date().toISOString(),
        },
      ],

      getActiveBatch: () => {
        const state = get();
        return state.batches.find(b => b.id === state.activeBatchId);
      },

      setActiveBatch: (id) => set({ activeBatchId: id }),

      addExpense: (batchId, expense) =>
        set(state => ({
          batches: state.batches.map(b =>
            b.id === batchId ? { ...b, expenses: [...b.expenses, expense] } : b
          ),
        })),

      addMortality: (batchId, record) =>
        set(state => ({
          batches: state.batches.map(b =>
            b.id === batchId
              ? {
                  ...b,
                  mortality: [...b.mortality, record],
                  currentCount: b.currentCount - record.count,
                }
              : b
          ),
        })),

      useFeed: (batchId, bags) =>
        set(state => ({
          batches: state.batches.map(b => {
            if (b.id !== batchId) return b;
            const costPerBag = b.feedInventory.costPerBag;
            const feedExpense: Expense = {
              id: `e-${Date.now()}`,
              category: 'feed',
              description: `Feed used (${bags} bag${bags > 1 ? 's' : ''})`,
              amount: bags * costPerBag,
              quantity: bags,
              unit: 'bags',
              date: new Date().toISOString().split('T')[0],
            };
            return {
              ...b,
              feedInventory: {
                ...b.feedInventory,
                usedBags: b.feedInventory.usedBags + bags,
              },
              expenses: [...b.expenses, feedExpense],
            };
          }),
        })),

      purchaseFeed: (batchId, bags, totalCost) =>
        set(state => ({
          batches: state.batches.map(b => {
            if (b.id !== batchId) return b;
            const expense: Expense = {
              id: `e-${Date.now()}`,
              category: 'feed',
              description: `Feed purchased (${bags} bags)`,
              amount: totalCost,
              quantity: bags,
              unit: 'bags',
              date: new Date().toISOString().split('T')[0],
            };
            return {
              ...b,
              feedInventory: {
                ...b.feedInventory,
                totalBags: b.feedInventory.totalBags + bags,
                costPerBag: totalCost / bags,
              },
              expenses: [...b.expenses, expense],
            };
          }),
        })),

      addChatMessage: (message) =>
        set(state => ({
          chatMessages: [...state.chatMessages, message],
        })),
    }),
    {
      name: 'herdledger-storage',
    }
  )
);
