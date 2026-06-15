import { useGameStore } from '@/store/gameStore';
import GameBoard from '@/components/GameBoard';
import StatusPanel from '@/components/StatusPanel';
import PityPredictor from '@/components/PityPredictor';
import ActionButtons from '@/components/ActionButtons';
import EventPanel from '@/components/EventPanel';
import StartScreen from '@/components/StartScreen';
import GameOverModal from '@/components/GameOverModal';

export default function Home() {
  const initGame = useGameStore((s) => s.initGame);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-gray-900 to-slate-900 text-white">
      <StartScreen />
      <GameOverModal />

      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🎁</span>
            <div>
              <h1 className="text-xl font-bold">盲盒策略大师</h1>
              <p className="text-xs text-gray-400">理解端盒 vs 散抽的期望差异</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => initGame(Date.now() % 100000, 'normal')}
              className="text-sm px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
            >
              🔄 新游戏
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
          <div className="space-y-6">
            <StatusPanel />
            <GameBoard />
            <EventPanel />
          </div>

          <div className="space-y-6">
            <ActionButtons />
            <PityPredictor />

            <div className="bg-gray-800/80 backdrop-blur rounded-xl p-5 border border-gray-700">
              <h3 className="text-lg font-semibold text-white mb-3">📖 策略提示</h3>
              <div className="space-y-3 text-sm text-gray-300">
                <div className="p-3 bg-gray-900/50 rounded-lg">
                  <div className="text-cyan-400 font-semibold mb-1">散抽策略</div>
                  <p className="text-xs text-gray-400">
                    灵活低成本，适合累积保底计数。当保底进度接近阈值时概率会显著提升。
                  </p>
                </div>
                <div className="p-3 bg-gray-900/50 rounded-lg">
                  <div className="text-pink-400 font-semibold mb-1">端盒策略</div>
                  <p className="text-xs text-gray-400">
                    12连抽必出至少1个隐藏（简化机制），虽然单价贵15%但期望更高，适合保底进度较低时快速出货。
                  </p>
                </div>
                <div className="p-3 bg-gray-900/50 rounded-lg">
                  <div className="text-yellow-400 font-semibold mb-1">跨系列切换</div>
                  <p className="text-xs text-gray-400">
                    每个系列独立计算保底。切换不会丢失进度，但AI会追踪你的偏好并可能反制。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-800 mt-12 py-6 text-center text-sm text-gray-500">
        <p>盲盒策略大师 - 通过游戏理解概率与期望</p>
      </footer>
    </div>
  );
}
