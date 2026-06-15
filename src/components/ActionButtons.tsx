import { useGameStore } from '@/store/gameStore';
import { isBoxRestricted } from '@/game/gacha';
import { getPriceMultiplier } from '@/game/events';

export default function ActionButtons() {
  const player = useGameStore((s) => s.player);
  const series = useGameStore((s) => s.series);
  const activeEvents = useGameStore((s) => s.activeEvents);
  const status = useGameStore((s) => s.status);
  const isAnimating = useGameStore((s) => s.isAnimating);
  const playerSinglePull = useGameStore((s) => s.playerSinglePull);
  const playerBoxPull = useGameStore((s) => s.playerBoxPull);
  const endTurn = useGameStore((s) => s.endTurn);

  const currentSeries = series[player.currentSeries];
  const priceMultiplier = getPriceMultiplier(player.currentSeries, activeEvents);
  const singleCost = Math.round(currentSeries.basePrice * priceMultiplier);
  const boxCost = Math.round(currentSeries.boxPrice * priceMultiplier);
  const boxDisabled = isBoxRestricted(player.currentSeries, activeEvents);

  const canSinglePull = player.points >= singleCost && status === 'playing' && !isAnimating;
  const canBoxPull = player.points >= boxCost && !boxDisabled && status === 'playing' && !isAnimating;
  const canEndTurn = status === 'playing' && !isAnimating;

  return (
    <div className="bg-gray-800/80 backdrop-blur rounded-xl p-5 border border-gray-700">
      <h2 className="text-xl font-bold text-white mb-4">🎮 操作</h2>

      <div className="space-y-3">
        <button
          onClick={playerSinglePull}
          disabled={!canSinglePull}
          className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition-all duration-200 flex items-center justify-between ${
            canSinglePull
              ? 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 active:scale-98 shadow-lg hover:shadow-blue-500/30'
              : 'bg-gray-700 cursor-not-allowed opacity-60'
          }`}
        >
          <span className="flex items-center gap-2">
            <span className="text-xl">🎯</span>
            <span>散抽一次</span>
          </span>
          <span className={`text-sm ${priceMultiplier > 1 ? 'text-red-300' : 'text-blue-200'}`}>
            {priceMultiplier > 1 && '⚠️ '}¥{singleCost}
          </span>
        </button>

        <button
          onClick={playerBoxPull}
          disabled={!canBoxPull}
          className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition-all duration-200 flex items-center justify-between ${
            canBoxPull
              ? 'bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 active:scale-98 shadow-lg hover:shadow-pink-500/30'
              : 'bg-gray-700 cursor-not-allowed opacity-60'
          }`}
        >
          <span className="flex items-center gap-2">
            <span className="text-xl">📦</span>
            <span>买端盒 (12连抽)</span>
          </span>
          <span className={`text-sm ${priceMultiplier > 1 ? 'text-red-300' : 'text-pink-200'}`}>
            {boxDisabled ? '限购中' : (priceMultiplier > 1 ? '⚠️ ' : '') + `¥${boxCost}`}
          </span>
        </button>

        <div className="pt-2 border-t border-gray-700">
          <button
            onClick={endTurn}
            disabled={!canEndTurn}
            className={`w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200 ${
              canEndTurn
                ? 'bg-gray-600 text-white hover:bg-gray-500 active:scale-98'
                : 'bg-gray-700 text-gray-400 cursor-not-allowed'
            }`}
          >
            ⏭️ 结束回合 (+80 点数)
          </button>
        </div>
      </div>

      <div className="mt-4 p-3 bg-gray-900/50 rounded-lg text-sm text-gray-400">
        <div className="flex justify-between mb-1">
          <span>当前系列</span>
          <span style={{ color: currentSeries.color }} className="font-semibold">
            {currentSeries.icon} {currentSeries.name}
          </span>
        </div>
        <div className="text-xs text-gray-500 mt-1">
          点击棋盘上的系列行可切换目标系列
        </div>
      </div>
    </div>
  );
}
