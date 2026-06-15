import { create } from 'zustand';
import type { GameState, PlayerState, SeriesId, TurnRecord } from '@/game/types';
import {
  generateSeriesConfig,
  INITIAL_POINTS,
  INITIAL_SATISFACTION,
  MAX_TURNS,
  POINTS_PER_TURN,
  SATISFACTION_DECAY_PER_TURN,
  SATISFACTION_BOOST_PER_HIDDEN,
  EVENT_PROBABILITY,
} from '@/game/config';
import { createInitialAIState, executeAITurn, updateAIPlayerPreference } from '@/game/ai';
import { singlePull, boxPull, isBoxRestricted } from '@/game/gacha';
import { generateTurnEvents, updateActiveEvents, hasBonusPoints, hasDoubleSatisfaction, getPriceMultiplier } from '@/game/events';
import { SeededRandom } from '@/game/seed';

interface GameStore extends GameState {
  initGame: (seed?: number, difficulty?: 'easy' | 'normal' | 'hard') => void;
  playerSinglePull: () => void;
  playerBoxPull: () => void;
  playerSwitchSeries: (seriesId: SeriesId) => void;
  endTurn: () => void;
  setAnimating: (animating: boolean) => void;
}

function createInitialPlayerState(): PlayerState {
  return {
    points: INITIAL_POINTS,
    satisfaction: INITIAL_SATISFACTION,
    currentSeries: 'labubu',
    totalHiddenObtained: 0,
  };
}

function checkGameStatus(
  player: PlayerState,
  turn: number,
  maxTurns: number,
): { status: 'playing' | 'win' | 'lose'; reason?: string } {
  if (player.points < 0) {
    return { status: 'lose', reason: '破产：点数不足' };
  }
  if (turn >= maxTurns && player.satisfaction <= 0 && player.totalHiddenObtained === 0) {
    return { status: 'lose', reason: '20回合未出隐藏且满意度归零' };
  }
  if (player.totalHiddenObtained >= 3) {
    return { status: 'win' };
  }
  return { status: 'playing' };
}

export const useGameStore = create<GameStore>((set, get) => ({
  seed: 12345,
  turn: 1,
  maxTurns: MAX_TURNS,
  difficulty: 'normal',
  player: createInitialPlayerState(),
  ai: createInitialAIState(12345),
  series: generateSeriesConfig(12345),
  events: [],
  activeEvents: [],
  status: 'playing',
  history: [],
  lastPullResults: [],
  isAnimating: false,
  gameStarted: false,

  initGame: (seed = Date.now() % 100000, difficulty = 'normal') => {
    const series = generateSeriesConfig(seed);
    const ai = createInitialAIState(seed);
    const player = createInitialPlayerState();

    set({
      seed,
      turn: 1,
      maxTurns: MAX_TURNS,
      difficulty,
      player,
      ai,
      series,
      events: [],
      activeEvents: [],
      status: 'playing',
      loseReason: undefined,
      history: [],
      lastPullResults: [],
      isAnimating: false,
      gameStarted: true,
    });
  },

  playerSinglePull: () => {
    const state = get();
    if (state.status !== 'playing' || state.isAnimating) return;

    const rng = new SeededRandom(state.seed + state.turn * 1000);
    const currentSeriesId = state.player.currentSeries;
    const currentSeries = state.series[currentSeriesId];

    const priceMultiplier = getPriceMultiplier(currentSeriesId, state.activeEvents);
    const cost = Math.round(currentSeries.basePrice * priceMultiplier);

    if (state.player.points < cost) {
      return;
    }

    const { result, updatedSeries } = singlePull(currentSeries, rng);
    const newSeries = { ...state.series, [currentSeriesId]: updatedSeries };

    const hiddenCount = result.isHidden ? 1 : 0;
    const doubleSat = hasDoubleSatisfaction(state.activeEvents);
    const satDelta = hiddenCount > 0
      ? SATISFACTION_BOOST_PER_HIDDEN * hiddenCount * (doubleSat ? 2 : 1)
      : -SATISFACTION_DECAY_PER_TURN;

    const bonusPoints = hasBonusPoints(state.activeEvents) ? 30 : 0;

    const newPlayer: PlayerState = {
      ...state.player,
      points: state.player.points - cost + bonusPoints,
      satisfaction: Math.max(0, Math.min(100, state.player.satisfaction + satDelta)),
      totalHiddenObtained: state.player.totalHiddenObtained + hiddenCount,
    };

    const newAI = updateAIPlayerPreference(state.ai, currentSeriesId);

    const { status, reason } = checkGameStatus(newPlayer, state.turn, state.maxTurns);

    set({
      player: newPlayer,
      ai: newAI,
      series: newSeries,
      lastPullResults: [result],
      status,
      loseReason: reason,
    });
  },

  playerBoxPull: () => {
    const state = get();
    if (state.status !== 'playing' || state.isAnimating) return;

    const currentSeriesId = state.player.currentSeries;

    if (isBoxRestricted(currentSeriesId, state.activeEvents)) {
      return;
    }

    const rng = new SeededRandom(state.seed + state.turn * 1000 + 1);
    const currentSeries = state.series[currentSeriesId];

    const priceMultiplier = getPriceMultiplier(currentSeriesId, state.activeEvents);
    const cost = Math.round(currentSeries.boxPrice * priceMultiplier);

    if (state.player.points < cost) {
      return;
    }

    const { results, updatedSeries } = boxPull(currentSeries, rng);
    const newSeries = { ...state.series, [currentSeriesId]: updatedSeries };

    const hiddenCount = results.filter((r) => r.isHidden).length;
    const doubleSat = hasDoubleSatisfaction(state.activeEvents);
    const satDelta = hiddenCount > 0
      ? SATISFACTION_BOOST_PER_HIDDEN * hiddenCount * (doubleSat ? 2 : 1)
      : -SATISFACTION_DECAY_PER_TURN;

    const bonusPoints = hasBonusPoints(state.activeEvents) ? 30 : 0;

    const newPlayer: PlayerState = {
      ...state.player,
      points: state.player.points - cost + bonusPoints,
      satisfaction: Math.max(0, Math.min(100, state.player.satisfaction + satDelta)),
      totalHiddenObtained: state.player.totalHiddenObtained + hiddenCount,
    };

    const newAI = updateAIPlayerPreference(state.ai, currentSeriesId);

    const { status, reason } = checkGameStatus(newPlayer, state.turn, state.maxTurns);

    set({
      player: newPlayer,
      ai: newAI,
      series: newSeries,
      lastPullResults: results,
      status,
      loseReason: reason,
    });
  },

  playerSwitchSeries: (seriesId: SeriesId) => {
    const state = get();
    if (state.status !== 'playing' || state.isAnimating) return;
    if (state.player.currentSeries === seriesId) return;

    set({
      player: {
        ...state.player,
        currentSeries: seriesId,
      },
    });
  },

  endTurn: () => {
    const state = get();
    if (state.status !== 'playing') return;

    const rng = new SeededRandom(state.seed + state.turn * 1000 + 100);

    const aiRng = new SeededRandom(state.seed + state.turn * 1000 + 200);
    const { updatedAI, updatedSeries: aiUpdatedSeries } = executeAITurn(
      state.ai,
      state.series,
      state.activeEvents,
      aiRng,
    );

    const newTurn = state.turn + 1;

    const prob = EVENT_PROBABILITY[state.difficulty];
    const newEvents = generateTurnEvents(newTurn, rng, prob, state.difficulty);
    const allEvents = [...state.events, ...newEvents];
    const activeEvents = updateActiveEvents(allEvents, newTurn);

    const playerWithIncome: PlayerState = {
      ...state.player,
      points: state.player.points + POINTS_PER_TURN,
    };

    const turnRecord: TurnRecord = {
      turn: state.turn,
      playerAction: state.lastPullResults.length > 0
        ? (state.lastPullResults.length > 1 ? 'box_pull' : 'single_pull')
        : 'switch_series',
      playerHidden: state.player.totalHiddenObtained,
      aiHidden: updatedAI.totalHiddenObtained,
      playerPoints: playerWithIncome.points,
      aiPoints: updatedAI.points,
      event: activeEvents[activeEvents.length - 1],
    };

    const { status, reason } = checkGameStatus(playerWithIncome, newTurn, state.maxTurns);

    set({
      turn: newTurn,
      player: playerWithIncome,
      ai: updatedAI,
      series: aiUpdatedSeries,
      events: allEvents,
      activeEvents,
      status,
      loseReason: reason,
      history: [...state.history, turnRecord],
      lastPullResults: [],
    });
  },

  setAnimating: (animating: boolean) => {
    set({ isAnimating: animating });
  },
}));
