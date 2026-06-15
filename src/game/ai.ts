import type { AIState, SeriesId, SeriesState, PullResult, GameEvent } from './types';
import { SeededRandom } from './seed';
import { singlePull, boxPull, calculateHiddenProbability, isBoxRestricted } from './gacha';
import {
  SERIES_IDS,
  AI_INITIAL_POINTS,
  AI_INITIAL_SATISFACTION,
  PLAYER_PREFERENCE_THRESHOLD,
} from './config';

export function createInitialAIState(seed: number): AIState {
  const rng = new SeededRandom(seed + 9999);
  const strategies: AIState['strategy'][] = ['aggressive', 'conservative', 'counter'];

  return {
    points: AI_INITIAL_POINTS,
    satisfaction: AI_INITIAL_SATISFACTION,
    currentSeries: rng.pick(SERIES_IDS),
    strategy: rng.pick(strategies),
    hiddenObtained: {
      labubu: 0,
      skullpanda: 0,
      dimoo: 0,
    },
    playerPreference: {
      labubu: 0,
      skullpanda: 0,
      dimoo: 0,
    },
    totalHiddenObtained: 0,
    playerPullHistory: [],
  };
}

export function updateAIPlayerPreference(ai: AIState, playerSeries: SeriesId): AIState {
  const newHistory = [...ai.playerPullHistory, playerSeries].slice(-50);

  const counts: Record<SeriesId, number> = {
    labubu: 0,
    skullpanda: 0,
    dimoo: 0,
  };

  for (const s of newHistory) {
    counts[s]++;
  }

  const total = newHistory.length || 1;
  const preference: Record<SeriesId, number> = {
    labubu: counts.labubu / total,
    skullpanda: counts.skullpanda / total,
    dimoo: counts.dimoo / total,
  };

  return {
    ...ai,
    playerPullHistory: newHistory,
    playerPreference: preference,
  };
}

export function getAIStrategyAction(
  ai: AIState,
  series: Record<SeriesId, SeriesState>,
  activeEvents: GameEvent[],
  rng: SeededRandom,
): {
  action: 'single_pull' | 'box_pull' | 'switch_series';
  targetSeries: SeriesId;
} {
  let targetSeries = ai.currentSeries;
  const currentSeriesState = series[ai.currentSeries];
  const currentProb = calculateHiddenProbability(currentSeriesState);

  if (ai.strategy === 'counter') {
    let maxPref = 0;
    let maxSeries: SeriesId = ai.currentSeries;
    for (const s of SERIES_IDS) {
      if (ai.playerPreference[s] > maxPref) {
        maxPref = ai.playerPreference[s];
        maxSeries = s;
      }
    }

    if (maxPref >= PLAYER_PREFERENCE_THRESHOLD && maxSeries !== ai.currentSeries) {
      targetSeries = maxSeries;
    }
  }

  if (ai.strategy === 'conservative') {
    let bestValue = Infinity;
    for (const s of SERIES_IDS) {
      const value = series[s].basePrice / calculateHiddenProbability(series[s]);
      if (value < bestValue) {
        bestValue = value;
        targetSeries = s;
      }
    }
  }

  if (ai.strategy === 'aggressive') {
    let highestProb = 0;
    for (const s of SERIES_IDS) {
      const prob = calculateHiddenProbability(series[s]);
      if (prob > highestProb) {
        highestProb = prob;
        targetSeries = s;
      }
    }
  }

  const targetSeriesState = series[targetSeries];
  const boxCost = targetSeriesState.boxPrice;
  const boxRestricted = isBoxRestricted(targetSeries, activeEvents);

  const canAffordBox = ai.points >= boxCost && !boxRestricted;

  if (ai.strategy === 'aggressive' && canAffordBox && currentProb < 0.1) {
    return { action: 'box_pull', targetSeries };
  }

  if (ai.strategy === 'conservative' && canAffordBox && rng.next() < 0.3) {
    return { action: 'box_pull', targetSeries };
  }

  if (ai.strategy === 'counter' && canAffordBox && targetSeries !== ai.currentSeries) {
    return { action: 'box_pull', targetSeries };
  }

  if (targetSeries !== ai.currentSeries) {
    return { action: 'switch_series', targetSeries };
  }

  return { action: 'single_pull', targetSeries };
}

export function executeAITurn(
  ai: AIState,
  series: Record<SeriesId, SeriesState>,
  activeEvents: GameEvent[],
  rng: SeededRandom,
): {
  updatedAI: AIState;
  updatedSeries: Record<SeriesId, SeriesState>;
  results: PullResult[];
  satisfactionDelta: number;
} {
  const { action, targetSeries } = getAIStrategyAction(ai, series, activeEvents, rng);
  const newSeries = { ...series };
  let results: PullResult[] = [];
  let pointsCost = 0;
  let hiddenCount = 0;
  let newAI = { ...ai, currentSeries: targetSeries };

  if (action === 'single_pull') {
    const targetState = newSeries[targetSeries];
    pointsCost = targetState.basePrice;

    if (newAI.points >= pointsCost) {
      const { result, updatedSeries: updated } = singlePull(targetState, rng);
      newSeries[targetSeries] = updated;
      results = [result];
      if (result.isHidden) hiddenCount++;
    }
  } else if (action === 'box_pull') {
    const targetState = newSeries[targetSeries];
    pointsCost = targetState.boxPrice;

    if (newAI.points >= pointsCost) {
      const { results: pullResults, updatedSeries: updated } = boxPull(targetState, rng);
      newSeries[targetSeries] = updated;
      results = pullResults;
      hiddenCount = pullResults.filter((r) => r.isHidden).length;
    }
  }

  const newHiddenObtained = { ...newAI.hiddenObtained };
  newHiddenObtained[targetSeries] += hiddenCount;

  const satisfactionDelta = hiddenCount > 0 ? 15 * hiddenCount : -3;

  newAI = {
    ...newAI,
    points: newAI.points - pointsCost,
    satisfaction: Math.max(0, Math.min(100, newAI.satisfaction + satisfactionDelta)),
    hiddenObtained: newHiddenObtained,
    totalHiddenObtained: newAI.totalHiddenObtained + hiddenCount,
  };

  return {
    updatedAI: newAI,
    updatedSeries: newSeries,
    results,
    satisfactionDelta,
  };
}
