import type { GameEvent, GameEventType, SeriesId } from './types';
import { SeededRandom } from './seed';
import { SERIES_IDS, SERIES_NAMES } from './config';

let eventIdCounter = 0;

function generateEventId(): string {
  return `event_${Date.now()}_${eventIdCounter++}`;
}

export function createEvent(
  type: GameEventType,
  turn: number,
  targetSeries?: SeriesId,
): GameEvent {
  const messages: Record<GameEventType, (series?: string) => string> = {
    purchase_restriction: (series) =>
      `门店限购：${series} 系列本回合只能散抽，无法购买端盒！`,
    price_surge: (series) => `${series} 系列价格临时上涨 20%！`,
    bonus_points: () => '限时福利：本回合行动获得额外 30 点数！',
    double_satisfaction: () => '双倍满意度活动：出隐藏获得双倍满意度！',
  };

  const durations: Record<GameEventType, number> = {
    purchase_restriction: 1,
    price_surge: 2,
    bonus_points: 1,
    double_satisfaction: 1,
  };

  return {
    id: generateEventId(),
    type,
    turn,
    targetSeries,
    message: messages[type](targetSeries ? SERIES_NAMES[targetSeries] : undefined),
    duration: durations[type],
    active: true,
  };
}

export function generateTurnEvents(
  turn: number,
  rng: SeededRandom,
  probability: number,
  difficulty: 'easy' | 'normal' | 'hard',
): GameEvent[] {
  const events: GameEvent[] = [];

  if (rng.next() > probability) {
    return events;
  }

  const eventTypes: GameEventType[] =
    difficulty === 'hard'
      ? ['purchase_restriction', 'price_surge', 'bonus_points', 'double_satisfaction']
      : difficulty === 'normal'
        ? ['purchase_restriction', 'bonus_points', 'double_satisfaction']
        : ['bonus_points', 'double_satisfaction'];

  const eventType = rng.pick(eventTypes);
  const needsTarget = eventType === 'purchase_restriction' || eventType === 'price_surge';
  const targetSeries = needsTarget ? rng.pick(SERIES_IDS) : undefined;

  events.push(createEvent(eventType, turn, targetSeries));

  return events;
}

export function updateActiveEvents(
  activeEvents: GameEvent[],
  currentTurn: number,
): GameEvent[] {
  return activeEvents
    .map((event) => ({
      ...event,
      active: currentTurn - event.turn < event.duration,
    }))
    .filter((event) => event.active);
}

export function isPurchaseRestricted(
  seriesId: SeriesId,
  activeEvents: GameEvent[],
): boolean {
  return activeEvents.some(
    (e) => e.type === 'purchase_restriction' && e.targetSeries === seriesId,
  );
}

export function getPriceMultiplier(
  seriesId: SeriesId,
  activeEvents: GameEvent[],
): number {
  const surge = activeEvents.find(
    (e) => e.type === 'price_surge' && e.targetSeries === seriesId,
  );
  return surge ? 1.2 : 1.0;
}

export function hasBonusPoints(activeEvents: GameEvent[]): boolean {
  return activeEvents.some((e) => e.type === 'bonus_points');
}

export function hasDoubleSatisfaction(activeEvents: GameEvent[]): boolean {
  return activeEvents.some((e) => e.type === 'double_satisfaction');
}
