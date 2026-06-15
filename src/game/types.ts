export type SeriesId = 'labubu' | 'skullpanda' | 'dimoo';

export interface SeriesState {
  id: SeriesId;
  name: string;
  basePrice: number;
  boxPrice: number;
  pityCount: number;
  pityThreshold: number;
  pityBonusPerPull: number;
  hiddenObtained: number;
  totalPulls: number;
  color: string;
  icon: string;
}

export interface PlayerState {
  points: number;
  satisfaction: number;
  currentSeries: SeriesId;
  totalHiddenObtained: number;
}

export interface AIState {
  points: number;
  satisfaction: number;
  currentSeries: SeriesId;
  strategy: 'aggressive' | 'conservative' | 'counter';
  hiddenObtained: Record<SeriesId, number>;
  playerPreference: Record<SeriesId, number>;
  totalHiddenObtained: number;
  playerPullHistory: SeriesId[];
}

export type GameEventType =
  | 'purchase_restriction'
  | 'price_surge'
  | 'bonus_points'
  | 'double_satisfaction';

export interface GameEvent {
  id: string;
  type: GameEventType;
  turn: number;
  targetSeries?: SeriesId;
  message: string;
  duration: number;
  active: boolean;
}

export type GameStatus = 'playing' | 'win' | 'lose';

export interface PullResult {
  isHidden: boolean;
  pityUsed: boolean;
  series: SeriesId;
}

export interface TurnRecord {
  turn: number;
  playerAction: 'single_pull' | 'box_pull' | 'switch_series' | 'none';
  playerHidden: number;
  aiHidden: number;
  playerPoints: number;
  aiPoints: number;
  event?: GameEvent;
}

export interface GameState {
  seed: number;
  turn: number;
  maxTurns: number;
  difficulty: 'easy' | 'normal' | 'hard';
  player: PlayerState;
  ai: AIState;
  series: Record<SeriesId, SeriesState>;
  events: GameEvent[];
  activeEvents: GameEvent[];
  status: GameStatus;
  loseReason?: string;
  history: TurnRecord[];
  lastPullResults: PullResult[];
  isAnimating: boolean;
  gameStarted: boolean;
}
