import type { SeriesId, SeriesState, PullResult } from './types';
import { SeededRandom } from './seed';

export const BASE_HIDDEN_PROBABILITY = 1 / 72;
export const PITY_THRESHOLD = 12;
export const PITY_BONUS_PER_PULL = 0.2;
export const BOX_PULL_COUNT = 12;
export const BOX_PRICE_MULTIPLIER = 0.85;

export function calculateHiddenProbability(series: SeriesState): number {
  const pityExcess = Math.max(0, series.pityCount - series.pityThreshold + 1);
  const bonusMultiplier = 1 + pityExcess * series.pityBonusPerPull;
  return Math.min(BASE_HIDDEN_PROBABILITY * bonusMultiplier, 1.0);
}

export function getPityProgress(series: SeriesState): { current: number; threshold: number; bonusActive: boolean; bonusLevel: number } {
  const bonusActive = series.pityCount >= series.pityThreshold - 1;
  const bonusLevel = Math.max(0, series.pityCount - series.pityThreshold + 2);
  return {
    current: series.pityCount,
    threshold: series.pityThreshold,
    bonusActive,
    bonusLevel,
  };
}

export function getNext3PullsProbability(series: SeriesState): number[] {
  const probs: number[] = [];
  let simPity = series.pityCount;

  for (let i = 0; i < 3; i++) {
    const pityExcess = Math.max(0, simPity - series.pityThreshold + 1);
    const bonusMultiplier = 1 + pityExcess * series.pityBonusPerPull;
    probs.push(Math.min(BASE_HIDDEN_PROBABILITY * bonusMultiplier, 1.0));
    simPity++;
  }

  return probs;
}

export function singlePull(
  series: SeriesState,
  rng: SeededRandom,
): { result: PullResult; updatedSeries: SeriesState } {
  const probability = calculateHiddenProbability(series);
  const roll = rng.next();
  const isHidden = roll < probability;

  const updatedSeries: SeriesState = {
    ...series,
    totalPulls: series.totalPulls + 1,
    pityCount: isHidden ? 0 : series.pityCount + 1,
    hiddenObtained: isHidden ? series.hiddenObtained + 1 : series.hiddenObtained,
  };

  return {
    result: {
      isHidden,
      pityUsed: series.pityCount >= series.pityThreshold,
      series: series.id,
    },
    updatedSeries,
  };
}

export function boxPull(
  series: SeriesState,
  rng: SeededRandom,
): { results: PullResult[]; updatedSeries: SeriesState } {
  const results: PullResult[] = [];
  let currentSeries = { ...series };
  let hasHidden = false;

  for (let i = 0; i < BOX_PULL_COUNT - 1; i++) {
    const { result, updatedSeries } = singlePull(currentSeries, rng);
    results.push(result);
    currentSeries = updatedSeries;
    if (result.isHidden) hasHidden = true;
  }

  if (!hasHidden) {
    const lastResult: PullResult = {
      isHidden: true,
      pityUsed: true,
      series: series.id,
    };
    results.push(lastResult);
    currentSeries = {
      ...currentSeries,
      totalPulls: currentSeries.totalPulls + 1,
      pityCount: 0,
      hiddenObtained: currentSeries.hiddenObtained + 1,
    };
  } else {
    const { result, updatedSeries } = singlePull(currentSeries, rng);
    results.push(result);
    currentSeries = updatedSeries;
  }

  return { results, updatedSeries: currentSeries };
}

export function calculateBoxExpectedValue(series: SeriesState): {
  expectedHidden: number;
  probabilityOfAtLeastOne: number;
} {
  let probNone = 1;
  let expected = 0;
  let simPity = series.pityCount;

  for (let i = 0; i < BOX_PULL_COUNT; i++) {
    const pityExcess = Math.max(0, simPity - series.pityThreshold + 1);
    const bonusMultiplier = 1 + pityExcess * series.pityBonusPerPull;
    const p = Math.min(BASE_HIDDEN_PROBABILITY * bonusMultiplier, 1.0);
    expected += p;
    probNone *= (1 - p);
    simPity++;
  }

  return {
    expectedHidden: expected,
    probabilityOfAtLeastOne: 1 - probNone,
  };
}

export function calculateSinglePullCost(series: SeriesState): number {
  return series.basePrice;
}

export function calculateBoxPullCost(series: SeriesState): number {
  return series.basePrice * BOX_PULL_COUNT * BOX_PRICE_MULTIPLIER;
}

export function isBoxRestricted(
  seriesId: SeriesId,
  activeEvents: { type: string; targetSeries?: SeriesId }[],
): boolean {
  return activeEvents.some(
    (e) => e.type === 'purchase_restriction' && e.targetSeries === seriesId,
  );
}
