import { useGameStore } from '@/store/gameStore';

export default function EventPanel() {
  const activeEvents = useGameStore((s) => s.activeEvents);

  if (activeEvents.length === 0) {
    return (
      <div className="bg-gray-800/80 backdrop-blur rounded-xl p-4 border border-gray-700">
        <h3 className="text-sm font-semibold text-gray-400 mb-2">📢 当前事件</h3>
        <div className="text-sm text-gray-500 text-center py-2">
          暂无活跃事件
        </div>
      </div>
    );
  }

  const eventStyles: Record<string, { bg: string; border: string; icon: string }> = {
    purchase_restriction: {
      bg: 'bg-red-900/30',
      border: 'border-red-600',
      icon: '🚫',
    },
    price_surge: {
      bg: 'bg-orange-900/30',
      border: 'border-orange-600',
      icon: '📈',
    },
    bonus_points: {
      bg: 'bg-green-900/30',
      border: 'border-green-600',
      icon: '🎁',
    },
    double_satisfaction: {
      bg: 'bg-purple-900/30',
      border: 'border-purple-600',
      icon: '✨',
    },
  };

  return (
    <div className="bg-gray-800/80 backdrop-blur rounded-xl p-4 border border-gray-700">
      <h3 className="text-sm font-semibold text-gray-400 mb-3">📢 当前事件</h3>
      <div className="space-y-2">
        {activeEvents.map((event) => {
          const style = eventStyles[event.type] || eventStyles.bonus_points;
          return (
            <div
              key={event.id}
              className={`${style.bg} ${style.border} border rounded-lg p-3 animate-pulse`}
            >
              <div className="flex items-start gap-2">
                <span className="text-lg">{style.icon}</span>
                <div className="flex-1">
                  <div className="text-sm text-white">{event.message}</div>
                  <div className="text-xs text-gray-400 mt-1">
                    剩余 {event.duration - (event.turn > 0 ? 0 : 0)} 回合
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
