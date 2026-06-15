import { useEffect, useRef } from 'react';
import { Application, Container, Graphics, Text, TextStyle, Rectangle } from 'pixi.js';
import { useGameStore } from '@/store/gameStore';
import { SERIES_IDS } from '@/game/config';
import type { SeriesId } from '@/game/types';
import { calculateHiddenProbability, getPityProgress, BOX_PULL_COUNT } from '@/game/gacha';

const BOARD_WIDTH = 720;
const BOARD_HEIGHT = 480;
const ROW_HEIGHT = 140;
const ROW_PADDING = 20;
const CELL_WIDTH = BOARD_WIDTH - 40;

interface RowState {
  container: Container;
  bg: Graphics;
  nameText: Text;
  iconText: Text;
  priceText: Text;
  boxPriceText: Text;
  pityBar: Graphics;
  pityText: Text;
  probText: Text;
  hiddenCountText: Text;
  highlight: Graphics;
}

export default function GameBoard() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const appRef = useRef<Application | null>(null);
  const rowsRef = useRef<Map<SeriesId, RowState>>(new Map());
  const animatingRef = useRef(false);
  const stateRef = useRef({
    series: useGameStore.getState().series,
    playerCurrentSeries: useGameStore.getState().player.currentSeries,
    activeEvents: useGameStore.getState().activeEvents,
    lastPullResults: useGameStore.getState().lastPullResults,
    setAnimating: useGameStore.getState().setAnimating,
    playerSwitchSeries: useGameStore.getState().playerSwitchSeries,
    status: useGameStore.getState().status,
  });

  useEffect(() => {
    const unsubscribe = useGameStore.subscribe((state) => {
      stateRef.current = {
        series: state.series,
        playerCurrentSeries: state.player.currentSeries,
        activeEvents: state.activeEvents,
        lastPullResults: state.lastPullResults,
        setAnimating: state.setAnimating,
        playerSwitchSeries: state.playerSwitchSeries,
        status: state.status,
      };
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;

    const app = new Application();
    app.init({
      canvas: canvasRef.current,
      width: BOARD_WIDTH,
      height: BOARD_HEIGHT,
      backgroundColor: 0x1a1a2e,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    }).then(() => {
      appRef.current = app;
      createRows(app);
      updateRows();
    });

    return () => {
      if (appRef.current) {
        appRef.current.destroy(true);
        appRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!appRef.current) return;
    let prevResultsLen = stateRef.current.lastPullResults.length;
    const unsubscribe = useGameStore.subscribe((state) => {
      updateRows();
      if (state.lastPullResults.length > prevResultsLen && !animatingRef.current) {
        animatePullResults(state.lastPullResults);
        prevResultsLen = state.lastPullResults.length;
      } else if (state.lastPullResults.length === 0) {
        prevResultsLen = 0;
      }
    });
    return unsubscribe;
  }, []);

  function createRows(app: Application) {
    const state = stateRef.current;
    const titleStyle = new TextStyle({
      fontFamily: 'Arial',
      fontSize: 22,
      fontWeight: 'bold',
      fill: 0xffffff,
    });

    const iconStyle = new TextStyle({
      fontFamily: 'Arial',
      fontSize: 36,
    });

    const textStyle = new TextStyle({
      fontFamily: 'Arial',
      fontSize: 14,
      fill: 0xcccccc,
    });

    const smallStyle = new TextStyle({
      fontFamily: 'Arial',
      fontSize: 12,
      fill: 0x999999,
    });

    for (let i = 0; i < SERIES_IDS.length; i++) {
      const seriesId = SERIES_IDS[i];
      const seriesState = state.series[seriesId];
      const y = ROW_PADDING + i * (ROW_HEIGHT + ROW_PADDING);

      const container = new Container();
      container.y = y;
      container.eventMode = 'static';
      container.cursor = 'pointer';
      container.hitArea = new Rectangle(20, 0, CELL_WIDTH, ROW_HEIGHT);

      const bg = new Graphics();
      bg.roundRect(20, 0, CELL_WIDTH, ROW_HEIGHT, 12);
      bg.fill(0x2a2a4a);
      bg.stroke({ width: 2, color: 0x3a3a6a });
      container.addChild(bg);

      const highlight = new Graphics();
      highlight.roundRect(20, 0, CELL_WIDTH, ROW_HEIGHT, 12);
      highlight.stroke({ width: 3, color: parseInt(seriesState.color.slice(1), 16) });
      highlight.alpha = 0;
      container.addChild(highlight);

      const iconText = new Text({ text: seriesState.icon, style: iconStyle });
      iconText.x = 45;
      iconText.y = 20;
      container.addChild(iconText);

      const nameText = new Text({ text: seriesState.name, style: titleStyle });
      nameText.x = 100;
      nameText.y = 25;
      container.addChild(nameText);

      const hiddenCountText = new Text({ text: `隐藏: 0`, style: smallStyle });
      hiddenCountText.x = 100;
      hiddenCountText.y = 55;
      container.addChild(hiddenCountText);

      const priceText = new Text({ text: `散抽: ¥${seriesState.basePrice}`, style: textStyle });
      priceText.x = CELL_WIDTH - 180;
      priceText.y = 25;
      container.addChild(priceText);

      const boxPriceText = new Text({ text: `端盒(12): ¥${seriesState.boxPrice}`, style: textStyle });
      boxPriceText.x = CELL_WIDTH - 180;
      boxPriceText.y = 50;
      container.addChild(boxPriceText);

      const pityBar = new Graphics();
      pityBar.x = 45;
      pityBar.y = 85;
      container.addChild(pityBar);

      const pityText = new Text({ text: `保底: 0/12`, style: smallStyle });
      pityText.x = 45;
      pityText.y = 108;
      container.addChild(pityText);

      const probText = new Text({ text: `概率: 1.39%`, style: smallStyle });
      probText.x = CELL_WIDTH - 180;
      probText.y = 108;
      container.addChild(probText);

      container.on('pointertap', () => {
        const s = stateRef.current;
        if (s.status === 'playing' && !animatingRef.current) {
          s.playerSwitchSeries(seriesId);
        }
      });

      container.on('pointerenter', () => {
        highlight.alpha = 0.5;
      });

      container.on('pointerleave', () => {
        const s = stateRef.current;
        if (seriesId !== s.playerCurrentSeries) {
          highlight.alpha = 0;
        }
      });

      app.stage.addChild(container);
      rowsRef.current.set(seriesId, {
        container,
        bg,
        nameText,
        iconText,
        priceText,
        boxPriceText,
        pityBar,
        pityText,
        probText,
        hiddenCountText,
        highlight,
      });
    }
  }

  function updateRows() {
    const state = stateRef.current;
    for (const seriesId of SERIES_IDS) {
      const row = rowsRef.current.get(seriesId);
      if (!row) continue;

      const s = state.series[seriesId];
      const pity = getPityProgress(s);
      const prob = calculateHiddenProbability(s);

      row.hiddenCountText.text = `隐藏: ${s.hiddenObtained}`;
      row.priceText.text = `散抽: ¥${s.basePrice}`;
      row.boxPriceText.text = `端盒(${BOX_PULL_COUNT}): ¥${s.boxPrice}`;
      row.pityText.text = `保底: ${pity.current}/${pity.threshold}${pity.bonusActive ? ' ⚡加成中' : ''}`;
      row.probText.text = `概率: ${(prob * 100).toFixed(2)}%`;

      row.highlight.alpha = seriesId === state.playerCurrentSeries ? 1 : 0;

      row.pityBar.clear();
      const barWidth = CELL_WIDTH - 130;
      const barHeight = 14;

      row.pityBar.roundRect(0, 0, barWidth, barHeight, 4);
      row.pityBar.fill(0x1a1a2e);

      const progress = Math.min(pity.current / pity.threshold, 1);
      const fillColor = pity.bonusActive ? 0xff9500 : parseInt(s.color.slice(1), 16);
      row.pityBar.roundRect(0, 0, barWidth * progress, barHeight, 4);
      row.pityBar.fill(fillColor);

      const isRestricted = state.activeEvents.some(
        (e) => e.type === 'purchase_restriction' && e.targetSeries === seriesId,
      );
      if (isRestricted) {
        row.bg.tint = 0xff6666;
      } else {
        row.bg.tint = 0xffffff;
      }
    }
  }

  function animatePullResults(results: { isHidden: boolean; series: SeriesId }[]) {
    if (!appRef.current) return;
    animatingRef.current = true;
    stateRef.current.setAnimating(true);

    let idx = 0;
    const interval = setInterval(() => {
      if (idx >= results.length) {
        clearInterval(interval);
        animatingRef.current = false;
        stateRef.current.setAnimating(false);
        return;
      }

      const result = results[idx];
      const row = rowsRef.current.get(result.series);
      if (row) {
        const flashColor = result.isHidden ? 0xffd700 : 0x444466;
        row.bg.tint = flashColor;

        setTimeout(() => {
          if (row) {
            const isRestricted = stateRef.current.activeEvents.some(
              (e) => e.type === 'purchase_restriction' && e.targetSeries === result.series,
            );
            row.bg.tint = isRestricted ? 0xff6666 : 0xffffff;
          }
        }, 300);
      }

      idx++;
    }, 200);
  }

  return (
    <div className="rounded-xl overflow-hidden shadow-2xl border border-gray-700">
      <canvas ref={canvasRef} style={{ display: 'block' }} />
    </div>
  );
}
