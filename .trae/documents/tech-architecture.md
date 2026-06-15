## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层"
        A["React 18 + TypeScript"]
        B["PixiJS 8 渲染层"]
        C["Zustand 状态管理"]
        D["Tailwind CSS 3 样式"]
        E["Vite 构建"]
    end

    subgraph "游戏核心层"
        F["种子随机数生成器"]
        G["抽卡/保底系统"]
        H["AI 策略引擎"]
        I["事件系统"]
        J["结算系统"]
    end

    subgraph "数据层"
        K["系列配置（种子配置"]
        L["价格配置"]
        M["事件配置"]
    end

    A --> C
    A --> B
    C --> G
    C --> H
    C --> I
    C --> J
    G --> F
    H --> F
    I --> F
    G --> K
    G --> L
    I --> M
```

## 2. 技术说明

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite 5
- **状态管理**: Zustand 4
- **样式方案**: Tailwind CSS 3
- **游戏渲染**: PixiJS 8
- **部署方式**: 纯前端，无后端
- **部署容器**: Docker + Nginx

## 3. 目录结构

```
src/
├── components/          # React UI 组件
│   ├── StatusBar.tsx       # 顶部状态栏
│   ├── ActionPanel.tsx   # 操作面板
│   ├── PityBar.tsx       # 保底预测条
│   ├── EventFeed.tsx        # 事件通知流
│   ├── AIPanel.tsx        # AI 状态面板
│   └── GameOver.tsx      # 游戏结束弹窗
├── game/                # 游戏核心逻辑
│   ├── seed.ts           # 种子随机数生成器
│   ├── gacha.ts          # 抽卡与保底系统
│   ├── ai.ts              # AI 对手逻辑
│   ├── events.ts         # 事件系统
│   ├── config.ts         # 配置数据
│   └── types.ts          # 类型定义
├── hooks/               # React Hooks
│   ├── useGameLoop.ts   # 游戏循环
│   └── usePixiApp.ts     # PixiJS 应用
├── store/               # Zustand 状态
│   └── useGameStore.ts
├── pages/               # 页面
│   └── GamePage.tsx
└── utils/               # 工具函数
    └── format.ts
```

## 4. 核心数据结构

### 4.1 游戏状态

```typescript
interface GameState {
  seed: number;
  turn: number;
  maxTurns: number;
  points: number;
  satisfaction: number;
  currentSeries: 'labubu' | 'skullpanda' | 'dimoo';
  series: SeriesState[];
  ai: AIState;
  events: GameEvent[];
  status: 'playing' | 'win' | 'lose';
  loseReason?: string;
  history: TurnRecord[];
}
```

### 4.2 系列状态

```typescript
interface SeriesState {
  id: string;
  name: string;
  basePrice: number;
  boxPrice: number;
  pityCount: number;
  pityThreshold: number;
  pityBonus: number;
  hiddenObtained: boolean;
  totalPulls: number;
}
```

### 4.3 AI 状态

```typescript
interface AIState {
  points: number;
  satisfaction: number;
  currentSeries: string;
  strategy: 'aggressive' | 'conservative' | 'counter';
  hiddenObtained: Record<string, number>;
  playerPreference: Record<string, number>;
}
```

## 5. 核心算法

### 5.1 种子随机数生成器

- 使用 Mulberry32 算法
- 输入 32 位整数种子
- 保证相同种子生成相同序列
- 100 种子生成耗时 < 60ms

### 5.2 保底机制

- 基础隐藏款基础概率: 1/72 (约 1.39%)
- 12 抽未出隐藏后，下一抽权重 +20%
- 每增加一抽未出，继续累加 20%
- 出隐藏后计数重置
- 跨系列不共享计数器

### 5.3 端盒机制

- 端盒 = 12 连抽打包
- 价格 = 单抽价格 × 12 × 0.85 (85折)
- 端盒保底: 12 抽内必出至少一个隐藏款（简化模型）
- 端盒同时重置保底计数

### 5.4 AI 策略

- 追踪玩家各系列抽卡次数
- 当玩家某系列抽卡占比 > 60% 时判定为偏好
- 反制策略：抢占玩家偏好系列，提高竞争
- 保守策略：分散投资，均化风险
- 激进策略：集中火力，快速出货

## 6. 事件系统

### 6.1 限购事件（困难模式）

- 每回合 30% 概率触发
- 随机选中一个系列
- 该系列下回合只能散抽，不能买端盒
- 事件持续 1 回合

### 6.2 满意度系统

- 初始满意度 100
- 每回合未出隐藏 -3
- 出隐藏 +15
- 满意度归零则失败

## 7. 胜负条件

**胜利条件**：
- 20 回合内获得至少 ，且满意度 > 0
- 比 AI 对手获得更多隐藏款

**失败条件**：
- 点数 < 0（破产）
- 20 回合未出隐藏且满意度归零
- 20 回合结束时隐藏款少于 AI
