import type { SeriesId, SeriesState } from './types';
import { PITY_THRESHOLD, PITY_BONUS_PER_PULL, BOX_PULL_COUNT, BOX_PRICE_MULTIPLIER } from './gacha';
import { SeededRandom } from './seed';

export const SERIES_IDS: SeriesId[] = ['labubu', 'skullpanda', 'dimoo'];

export const SERIES_NAMES: Record<SeriesId, string> = {
  labubu: 'Labubu',
  skullpanda: 'SKULLPANDA',
  dimoo: 'DIMOO',
};

export const SERIES_COLORS: Record<SeriesId, string> = {
  labubu: '#ff2d95',
  skullpanda: '#00d4ff',
  dimoo: '#ffd700',
};

export const SERIES_ICONS: Record<SeriesId, string> = {
  labubu: '🐰',
  skullpanda: '💀',
  dimoo: '🐱',
};

export const BASE_PRICES: Record<SeriesId, number> = {
  labubu: 69,
  skullpanda: 79,
  dimoo: 59,
};

export function generateSeriesConfig(seed: number): Record<SeriesId, SeriesState> {
  const rng = new SeededRandom(seed);
  const series: Partial<Record<SeriesId, SeriesState>> = {};

  for (const id of SERIES_IDS) {
    const basePriceVariation = rng.nextInt(-5, 10);
    const basePrice = BASE_PRICES[id] + basePriceVariation;
    const boxPrice = Math.round(basePrice * BOX_PULL_COUNT * BOX_PRICE_MULTIPLIER);

    series[id] = {
      id,
      name: SERIES_NAMES[id],
      basePrice,
      boxPrice,
      pityCount: 0,
      pityThreshold: PITY_THRESHOLD,
      pityBonusPerPull: PITY_BONUS_PER_PULL,
      hiddenObtained: 0,
      totalPulls: 0,
      color: SERIES_COLORS[id],
      icon: SERIES_ICONS[id],
    };
  }

  return series as Record<SeriesId, SeriesState>;
}

export const INITIAL_POINTS = 500;
export const INITIAL_SATISFACTION = 100;
export const MAX_TURNS = 20;

export const SATISFACTION_DECAY_PER_TURN = 3;
export const SATISFACTION_BOOST_PER_HIDDEN = 15;
export const SATISFACTION_MIN = 0;

export const POINTS_PER_TURN = 80;

export const EVENT_PROBABILITY = {
  easy: 0.15,
  normal: 0.25,
  hard: 0.4,
};

export const AI_INITIAL_POINTS = 500;
export const AI_INITIAL_SATISFACTION = 100;

export const PLAYER_PREFERENCE_THRESHOLD = 0.6;
