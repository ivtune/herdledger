// Onboarding cost questionnaire for new batches
// Walks the farmer through all direct & indirect startup costs

export interface OnboardingStep {
  id: string;
  category: string;
  question: string;
  placeholder: string;
  unit: 'currency' | 'bags' | 'number';
  required: boolean;
  followUp?: string; // asked if amount > 0 and unit is bags
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: 'livestock_cost',
    category: 'chicks',
    question: '🐣 How much did you spend on the livestock?\n\n(e.g. day-old chicks, fingerlings, piglets, etc.)',
    placeholder: 'e.g. 350000',
    unit: 'currency',
    required: true,
  },
  {
    id: 'feed_bags',
    category: 'feed',
    question: '🌾 How many bags of feed did you buy initially?',
    placeholder: 'e.g. 10',
    unit: 'bags',
    required: true,
  },
  {
    id: 'feed_cost',
    category: 'feed',
    question: '💰 What was the total cost of the feed purchased?',
    placeholder: 'e.g. 130000',
    unit: 'currency',
    required: true,
  },
  {
    id: 'medication',
    category: 'medication',
    question: '💊 Any medication or vitamins purchased?\n\nEnter the amount or type **0** to skip.',
    placeholder: 'e.g. 25000',
    unit: 'currency',
    required: false,
  },
  {
    id: 'vaccines',
    category: 'vaccines',
    question: '💉 Any vaccination costs?\n\nEnter the amount or type **0** to skip.',
    placeholder: 'e.g. 18000',
    unit: 'currency',
    required: false,
  },
  {
    id: 'housing',
    category: 'other',
    question: '🏠 Housing / pen preparation cost?\n\n(Repairs, construction, cleaning before stocking)\n\nEnter the amount or type **0** to skip.',
    placeholder: 'e.g. 50000',
    unit: 'currency',
    required: false,
  },
  {
    id: 'bedding',
    category: 'bedding',
    question: '🛏️ Bedding / litter cost?\n\n(Sawdust, wood shavings, etc.)\n\nEnter amount or type **0** to skip.',
    placeholder: 'e.g. 7500',
    unit: 'currency',
    required: false,
  },
  {
    id: 'equipment',
    category: 'other',
    question: '🔧 Equipment cost?\n\n(Feeders, drinkers, heaters, etc.)\n\nEnter the amount or type **0** to skip.',
    placeholder: 'e.g. 40000',
    unit: 'currency',
    required: false,
  },
  {
    id: 'transport',
    category: 'transport',
    question: '🚛 Transport cost?\n\n(Bringing livestock, feed, or supplies to the farm)\n\nEnter amount or type **0** to skip.',
    placeholder: 'e.g. 15000',
    unit: 'currency',
    required: false,
  },
  {
    id: 'electricity',
    category: 'fuel',
    question: '⚡ Electricity / generator fuel cost?\n\n(Initial fuel, NEPA bill, diesel, etc.)\n\nEnter amount or type **0** to skip.',
    placeholder: 'e.g. 20000',
    unit: 'currency',
    required: false,
  },
  {
    id: 'water',
    category: 'other',
    question: '💧 Water supply cost?\n\n(Borehole, water tanker, plumbing, etc.)\n\nEnter amount or type **0** to skip.',
    placeholder: 'e.g. 10000',
    unit: 'currency',
    required: false,
  },
  {
    id: 'labour',
    category: 'labour',
    question: '👷 Labour cost?\n\n(Farm attendants, cleaners, security)\n\nEnter amount or type **0** to skip.',
    placeholder: 'e.g. 30000',
    unit: 'currency',
    required: false,
  },
  {
    id: 'other',
    category: 'other',
    question: '📦 Any other startup costs?\n\n(Insurance, permits, miscellaneous)\n\nEnter amount or type **0** to skip.',
    placeholder: 'e.g. 5000',
    unit: 'currency',
    required: false,
  },
];

export interface OnboardingState {
  isActive: boolean;
  currentStep: number;
  batchId: string;
  answers: Record<string, number>;
  feedBags?: number;
}

export function getInitialOnboardingState(batchId: string): OnboardingState {
  return {
    isActive: true,
    currentStep: 0,
    batchId,
    answers: {},
  };
}

export function getCurrentStep(state: OnboardingState): OnboardingStep | null {
  if (!state.isActive || state.currentStep >= ONBOARDING_STEPS.length) return null;
  return ONBOARDING_STEPS[state.currentStep];
}

export function isOnboardingComplete(state: OnboardingState): boolean {
  return state.currentStep >= ONBOARDING_STEPS.length;
}

export function formatOnboardingSummary(answers: Record<string, number>): string {
  const fmt = (n: number) => '₦' + n.toLocaleString();
  const lines: string[] = [];
  let total = 0;

  const labels: Record<string, string> = {
    livestock_cost: '🐣 Livestock',
    feed_cost: '🌾 Feed',
    medication: '💊 Medication',
    vaccines: '💉 Vaccines',
    housing: '🏠 Housing/Pen',
    bedding: '🛏️ Bedding',
    equipment: '🔧 Equipment',
    transport: '🚛 Transport',
    electricity: '⚡ Electricity/Fuel',
    water: '💧 Water',
    labour: '👷 Labour',
    other: '📦 Other',
  };

  for (const [key, amount] of Object.entries(answers)) {
    if (key === 'feed_bags') continue;
    if (amount > 0) {
      lines.push(`${labels[key] || key}: **${fmt(amount)}**`);
      total += amount;
    }
  }

  return `✅ **All startup costs logged!**\n\n${lines.join('\n')}\n\n━━━━━━━━━━━━━━━\n**Total: ${fmt(total)}**\n\nYou're all set! You can now log daily activities like:\n• "Used 2 bags of feed"\n• "3 birds died"\n• "Spent ₦5,000 on transport"`;
}
