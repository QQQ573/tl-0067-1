import { useGameStore } from '@/store/gameStore';
import { getNext3PullsProbability, calculateBoxExpectedValue } from '@/game/gacha';

export default function PityPredictor() {
  const series = useGameStore((s) => s.series);
  const currentSeriesId = useGameStore((s) => s.player.currentSeries);
  const activeEvents = useGameStore((s) => s.activeEvents);
  const isBoxRestricted = activeEvents.some(
    (e) => e.type === 'purchase_restriction' && e.targetSeries === currentSeriesId,
  );

  const currentSeries = series[currentSeriesId];
  const next3Probs = getNext3PullsProbability(currentSeries);
  const boxEV = calculateBoxExpectedValue(currentSeries);

  return (
    <div className="bg-gray-800/80 backdrop-blur rounded-xl p-5 border border-gray-700">
      <h2 className="text-xl font-bold text-white mb-4">📊 保底预测</h2>

      <div className="mb-4 p-3 bg-gray-900/50 rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-300">当前系列</span>
          <span className="text-lg font-semibold" style={{ color: currentSeries.color }}>
            {currentSeries.icon} {currentSeries.name}
          </span>
        </div>
        {isBoxRestricted && (
          <div className="mt-2 text-sm text-red-400 bg-red-900/30 px-3 py-1 rounded">
            ⚠️ 门店限购：本回合只能散抽
          </div>
        )}
      </div>

      <div className="mb-4">
        <div className="text-sm text-gray-400 mb-2">接下来 3 次散抽概率</div>
        <div className="space-y-2">
          {next3Probs.map((prob, i) => {
            const isBonus = currentSeries.pityCount + i >= currentSeries.pityThreshold - 1;
            return (
              <div key={i} className="flex items-center gap-3">
                <span className="text-gray-400 text-sm w-16">
                  第 {i + 1} 抽
                </span>
                <div className="flex-1 bg-gray-700 rounded-full h-4 relative overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${isBonus ? 'bg-gradient-to-r from-orange-500 to-yellow-400' : 'bg-gradient-to-r from-blue-500 to-cyan-400'}`}
                    style={{ width: `${Math.min(prob * 100 * 10, 100)}%` }}
                  />
                </div>
                <span className={`text-sm font-mono w-20 text-right ${isBonus ? 'text-yellow-400 font-bold' : 'text-white'}`}>
                  {(prob * 100).toFixed(2)}%
                  {isBonus && ' ⚡'}
                </span>
              </div>
            );
          })}
        </div>
        {currentSeries.pityCount >= currentSeries.pityThreshold - 3 && currentSeries.pityCount < currentSeries.pityThreshold && (
          <div className="mt-2 text-xs text-orange-400">
            💡 即将触发保底加成！
          </div>
        )}
      </div>

      <div className="border-t border-gray-700 pt-4">
        <div className="text-sm text-gray-400 mb-2">端盒期望分析 (12连抽)</div>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gray-900/50 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-400 mb-1">至少 1 个隐藏</div>
            <div className="text-xl font-bold text-green-400">
              {(boxEV.probabilityOfAtLeastOne * 100).toFixed(1)}%
            </div>
          </div>
          <div className="bg-gray-900/50 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-400 mb-1">期望隐藏数</div>
            <div className="text-xl font-bold text-cyan-400">
              {boxEV.expectedHidden.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="mt-3 p-3 bg-purple-900/20 border border-purple-700/50 rounded-lg">
          <div className="text-xs text-purple-300 mb-1">💡 策略提示</div>
          <div className="text-sm text-gray-300">
            {boxEV.probabilityOfAtLeastOne > 0.5
              ? '端盒出货概率超过 50%，值得考虑！'
              : '当前概率较低，建议散抽累积保底。'}
          </div>
        </div>
      </div>
    </div>
  );
}
