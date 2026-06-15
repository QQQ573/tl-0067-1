import { useGameStore } from '@/store/gameStore';

export default function StatusPanel() {
  const turn = useGameStore((s) => s.turn);
  const maxTurns = useGameStore((s) => s.maxTurns);
  const seed = useGameStore((s) => s.seed);
  const player = useGameStore((s) => s.player);
  const ai = useGameStore((s) => s.ai);
  const difficulty = useGameStore((s) => s.difficulty);

  const difficultyLabel = {
    easy: '简单',
    normal: '普通',
    hard: '困难',
  };

  const difficultyColor = {
    easy: 'text-green-400',
    normal: 'text-yellow-400',
    hard: 'text-red-400',
  };

  return (
    <div className="bg-gray-800/80 backdrop-blur rounded-xl p-5 border border-gray-700">
      <div className="flex justify-between items-center mb-4">
      <h2 className="text-xl font-bold text-white">游戏状态</h2>
      <span className={`text-sm font-semibold ${difficultyColor[difficulty]}`}>
        {difficultyLabel[difficulty]}
      </span>
    </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-900/50 rounded-lg p-4">
          <div className="text-sm text-gray-400 mb-2">👤 玩家</div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-300">💰 点数</span>
              <span className="text-2xl font-bold text-yellow-400">{player.points}</span>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-gray-300">😊 满意度</span>
                <span className="text-white font-semibold">{player.satisfaction}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${player.satisfaction > 50 ? 'bg-green-500' : player.satisfaction > 20 ? 'bg-yellow-500' : 'bg-red-500'}`}
                  style={{ width: `${player.satisfaction}%` }}
                />
              </div>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">🌟 隐藏款</span>
              <span className="text-pink-400 font-semibold">{player.totalHiddenObtained}/3</span>
            </div>
          </div>
        </div>

        <div className="bg-gray-900/50 rounded-lg p-4">
          <div className="text-sm text-gray-400 mb-2">🤖 AI 对手</div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-300">💰 点数</span>
              <span className="text-2xl font-bold text-blue-400">{ai.points}</span>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-gray-300">😊 满意度</span>
                <span className="text-white font-semibold">{ai.satisfaction}%</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${ai.satisfaction > 50 ? 'bg-green-500' : ai.satisfaction > 20 ? 'bg-yellow-500' : 'bg-red-500'}`}
                  style={{ width: `${ai.satisfaction}%` }}
                />
              </div>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-300">🌟 隐藏款</span>
              <span className="text-purple-400 font-semibold">{ai.totalHiddenObtained}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex justify-between items-center text-sm">
        <span className="text-gray-400">
          🎯 回合: <span className="text-white font-semibold">{turn}/{maxTurns}</span>
        </span>
        <span className="text-gray-400">
          🌱 种子: <span className="text-gray-300 font-mono">{seed}</span>
        </span>
      </div>
    </div>
  );
}
