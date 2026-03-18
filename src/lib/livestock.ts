export interface LivestockConfig {
  label: string;
  defaultTargetDays: number;
  suggestedMarketPrice: number; // in Naira
  unit: string; // "bird", "fish", "animal"
}

export const LIVESTOCK_PRESETS: Record<string, LivestockConfig> = {
  broilers: {
    label: 'Broilers',
    defaultTargetDays: 42,
    suggestedMarketPrice: 1650,
    unit: 'bird',
  },
  layers: {
    label: 'Layers',
    defaultTargetDays: 126, // 18 weeks to point of lay
    suggestedMarketPrice: 2500,
    unit: 'bird',
  },
  turkey: {
    label: 'Turkey',
    defaultTargetDays: 120,
    suggestedMarketPrice: 8000,
    unit: 'bird',
  },
  catfish: {
    label: 'Catfish',
    defaultTargetDays: 180,
    suggestedMarketPrice: 1500,
    unit: 'fish',
  },
  goat: {
    label: 'Goat',
    defaultTargetDays: 270,
    suggestedMarketPrice: 35000,
    unit: 'animal',
  },
  pig: {
    label: 'Pig',
    defaultTargetDays: 180,
    suggestedMarketPrice: 45000,
    unit: 'animal',
  },
};

export const LIVESTOCK_OPTIONS = Object.entries(LIVESTOCK_PRESETS).map(([key, val]) => ({
  value: key,
  label: val.label,
}));

export function getPreset(animalType: string): LivestockConfig | null {
  const key = animalType.toLowerCase();
  return LIVESTOCK_PRESETS[key] ?? null;
}

export function getDaysToMaturity(startDate: string, targetDays: number): number {
  const start = new Date(startDate);
  const now = new Date();
  const elapsed = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, targetDays - elapsed);
}
