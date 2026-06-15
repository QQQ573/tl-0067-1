import { useGameStore } from '@/store/gameStore';

export default function GameOverModal() {
  const status = useGameStore((s) => s.status);
  const loseReason = useGameStore((s) => s.loseReason);
  const player = useGameStore((s) => s.player);
  const ai = useGameStore((s) => s.ai);
  const turn = useGameStore((s) => s.turn);
  const initGame = useGameStore((s) => s.initGame);
  const seed = useGameStore((s) => s.seed);
  const difficulty = useGameStore((s) => s.difficulty);

  if (status === 'playing') return null;

  const isWin = status === 'win';

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-2xl p-8 max-w-md w-full mx-4 border border-gray-700 shadow-2xl">
        <div className="text-center">
          <div className="text-6xl mb-4">
            {isWin ? '🎉' : '💔'}
          </div>
          <h2 className={`text-3xl font-bold mb-2 ${isWin ? 'text-green-400' : 'text-red-400'}`}>
            {isWin ? '恭喜获胜！' : '游戏结束'}
          </h2>
          {!isWin && loseReason && (
            <p className="text-gray-400 mb-4">{loseReason}</p>
          )}
          {isWin && (
            <p className="text-gray-300 mb-4">
              你在第 {turn} 回合收集到了足够的隐藏款！
            </p>
          )}
        </div>

        <div className="bg-gray-900/50 rounded-xl p-4 mb-6">
          <h3 className="text-sm text-gray-400 mb-3">最终数据</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-gray-400 mb-1">玩家</div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-300">隐藏款</span>
                  <span className="text-pink-400 font-semibold">{player.totalHiddenObtained}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">剩余点数</span>
                  <span className="text-yellow-400 font-semibold">{player.points}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">满意度</span>
                  <span className="text-white font-semibold">{player.satisfaction}%</span>
                </div>
              </div>
            </div>
            <div>
              <div className="text-gray-400 mb-1">AI 对手</div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-gray-300">隐藏款</span>
                  <span className="text-purple-400 font-semibold">{ai.totalHiddenObtained}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">剩余点数</span>
                  <span className="text-blue-400 font-semibold">{ai.points}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">满意度</span>
                  <span className="text-white font-semibold">{ai.satisfaction}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => initGame(seed, difficulty)}
            className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-semibold rounded-lg transition-all duration-200 active:scale-98"
          >
            🔄 使用相同种子再来一局
          </button>
          <button
            onClick={() => initGame(Date.now() % 100000, difficulty)}
            className="w-full py-3 px-4 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition-all duration-200 active:scale-98"
          >
            🎲 随机种子新游戏
          </button>
        </div>
      </div>
    </div>
  );
}
