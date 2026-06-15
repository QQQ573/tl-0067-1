import { useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { benchmarkSeedGeneration } from '@/game/seed';

export default function StartScreen() {
  const initGame = useGameStore((s) => s.initGame);
  const gameStarted = useGameStore((s) => s.gameStarted);

  const [seed, setSeed] = useState<number>(12345);
  const [difficulty, setDifficulty] = useState<'easy' | 'normal' | 'hard'>('normal');
  const [showSeedInput, setShowSeedInput] = useState(false);

  if (gameStarted) return null;

  const handleStart = (randomSeed: boolean) => {
    const finalSeed = randomSeed ? Date.now() % 100000 : seed;
    initGame(finalSeed, difficulty);
  };

  const runBenchmark = () => {
    const time = benchmarkSeedGeneration(12345, 100);
    alert(`100种子生成耗时: ${time.toFixed(2)}ms (目标: <60ms)`);
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900 flex items-center justify-center z-50">
      <div className="bg-gray-800/90 backdrop-blur-xl rounded-2xl p-8 max-w-lg w-full mx-4 border border-gray-700 shadow-2xl">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🎁</div>
          <h1 className="text-4xl font-bold text-white mb-2">
            盲盒策略大师
          </h1>
          <p className="text-gray-400">
            理解为什么端盒比散抽更贵，但隐藏款期望更高
          </p>
        </div>

        <div className="bg-gray-900/50 rounded-xl p-5 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">🎯 游戏目标</h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li className="flex items-start gap-2">
              <span className="text-pink-400">•</span>
              <span>在 20 回合内收集到 3 个隐藏款即可获胜</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-yellow-400">•</span>
              <span>每回合获得 +80 点数，点数不足则破产失败</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-red-400">•</span>
              <span>20回合未出隐藏且满意度归零也会失败</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-cyan-400">•</span>
              <span>12 抽无隐藏则下一抽概率 +20% 保底加成</span>
            </li>
          </ul>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-300 mb-3">
            选择难度
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(['easy', 'normal', 'hard'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={`py-3 px-4 rounded-lg font-semibold transition-all duration-200 ${
                  difficulty === d
                    ? d === 'easy'
                      ? 'bg-green-600 text-white'
                      : d === 'normal'
                        ? 'bg-yellow-600 text-white'
                        : 'bg-red-600 text-white'
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
              >
                {d === 'easy' ? '😊 简单' : d === 'normal' ? '🎯 普通' : '💀 困难'}
              </button>
            ))}
          </div>
          <div className="mt-2 text-xs text-gray-500">
            {difficulty === 'easy' && '事件概率低，仅出现正面事件'}
            {difficulty === 'normal' && '平衡的游戏体验'}
            {difficulty === 'hard' && '高事件概率，含门店限购等负面事件'}
          </div>
        </div>

        {!showSeedInput ? (
          <button
            onClick={() => setShowSeedInput(true)}
            className="w-full mb-3 text-sm text-gray-400 hover:text-gray-300 underline"
          >
            ⚙️ 高级设置（自定义种子）
          </button>
        ) : (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              游戏种子 (相同种子 = 相同价格和事件)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={seed}
                onChange={(e) => setSeed(Number(e.target.value))}
                className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-blue-500 focus:outline-none"
              />
              <button
                onClick={runBenchmark}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded-lg text-sm"
                title="运行种子生成性能测试"
              >
                🧪
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={() => handleStart(false)}
            className="w-full py-4 px-6 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold text-lg rounded-xl transition-all duration-200 active:scale-98 shadow-lg hover:shadow-pink-500/30"
          >
            🚀 开始游戏
          </button>
          <button
            onClick={() => handleStart(true)}
            className="w-full py-3 px-4 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-xl transition-all duration-200 active:scale-98"
          >
            🎲 随机种子
          </button>
        </div>

        <div className="mt-6 pt-4 border-t border-gray-700">
          <div className="flex justify-center gap-4 text-2xl">
            <span title="Labubu">🐰</span>
            <span title="SKULLPANDA">💀</span>
            <span title="DIMOO">🐱</span>
          </div>
        </div>
      </div>
    </div>
  );
}
