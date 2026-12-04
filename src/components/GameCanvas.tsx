import React, { useEffect, useRef, useCallback } from 'react';
import { GameEngine } from '../game/engine';
import { ThreeRenderer } from '../game/threeRenderer';
import { AIManager } from '../game/ai';
import { LevelConfig, DispatchPercent, PermanentUpgrades, PowerUpType } from '../types/game';
import { DragState } from '../game/renderer';
import { CameraViewMode } from '../game/threeRenderer';

export interface ActivePowerUpTimers {
  haste: number;
  shield: number;
  freeze: number;
}

interface GameCanvasProps {
  level: LevelConfig;
  dispatchPercent: DispatchPercent;
  gameSpeed: number;
  cameraMode?: CameraViewMode;
  zoomPreset?: 'overview' | 'action';
  zoomFactor?: number;
  permanentUpgrades?: PermanentUpgrades;
  extraLives?: number;
  onConsumeExtraLife?: () => void;
  onEarnGold?: (amount: number, reason: string) => void;
  onZoomChange?: (preset: 'overview' | 'action', factor: number) => void;
  onZoomTrigger?: (fn: (action: 'toggle' | 'in' | 'out') => void) => void;
  onPowerUpTrigger?: (fn: (type: PowerUpType, targetTowerId?: string) => boolean) => void;
  isPaused: boolean;
  onGameOver: (result: 'victory' | 'defeat', stats: GameEngine['stats']) => void;
  onStatsUpdate: (
    stats: GameEngine['stats'],
    towers: GameEngine['towers'],
    timers: ActivePowerUpTimers
  ) => void;
  onUpgradeTrigger?: (fn: () => void) => void;
  onSelectAllTrigger?: (fn: () => void) => void;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  level,
  dispatchPercent,
  gameSpeed,
  cameraMode = 'isometric',
  zoomPreset = 'overview',
  zoomFactor = 1.0,
  permanentUpgrades,
  extraLives = 0,
  onConsumeExtraLife,
  onEarnGold,
  onZoomChange,
  onZoomTrigger,
  onPowerUpTrigger,
  isPaused,
  onGameOver,
  onStatsUpdate,
  onUpgradeTrigger,
  onSelectAllTrigger,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const engineRef = useRef<GameEngine | null>(null);
  const rendererRef = useRef<ThreeRenderer | null>(null);
  const aiRef = useRef<AIManager>(new AIManager());

  const dragStateRef = useRef<DragState>({
    isDragging: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    sourceTowerIds: [],
    hoveredTowerId: null,
    isBoxSelect: false,
  });

  const lastTimeRef = useRef<number>(performance.now());
  const reqIdRef = useRef<number | null>(null);
  const gameOverTriggeredRef = useRef<boolean>(false);

  // Pinch touch zoom tracking
  const touchDistanceRef = useRef<number | null>(null);

  // Keep mutable references for dynamic callbacks to prevent renderer recreations
  const onConsumeExtraLifeRef = useRef(onConsumeExtraLife);
  onConsumeExtraLifeRef.current = onConsumeExtraLife;
  const onEarnGoldRef = useRef(onEarnGold);
  onEarnGoldRef.current = onEarnGold;

  // Initialize or reinitialize 3D game engine and ThreeRenderer for the level
  const initGame = useCallback(() => {
    gameOverTriggeredRef.current = false;
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const w = rect.width || window.innerWidth || 800;
    const h = rect.height || window.innerHeight || 600;

    const engine = new GameEngine(level, 1000, 700, {
      permanentUpgrades,
      extraLives,
      onConsumeExtraLife: () => onConsumeExtraLifeRef.current?.(),
      onEarnGold: (amount, reason) => onEarnGoldRef.current?.(amount, reason),
    });
    engine.gameSpeed = gameSpeed;
    engine.isPaused = isPaused;
    engineRef.current = engine;
    (window as any).__ACTIVE_ENGINE__ = engine;

    // Do NOT dispose or recreate ThreeRenderer if WebGL context is already active on this canvas!
    if (!rendererRef.current) {
      const renderer = new ThreeRenderer(canvas, container, w, h);
      renderer.setCameraMode(cameraMode);
      renderer.setZoomPreset(zoomPreset);
      renderer.setZoomFactor(zoomFactor);
      rendererRef.current = renderer;
    } else {
      rendererRef.current.setDimensions(w, h);
      rendererRef.current.setCameraMode(cameraMode);
      rendererRef.current.setZoomPreset(zoomPreset);
      rendererRef.current.setZoomFactor(zoomFactor);
    }

    aiRef.current.reset();

    dragStateRef.current = {
      isDragging: false,
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
      sourceTowerIds: [],
      hoveredTowerId: null,
      isBoxSelect: false,
    };
  }, [level.id]); // Only recreate when mission changes!

  // Update engine options dynamically without recreating renderer
  useEffect(() => {
    if (engineRef.current) {
      if (permanentUpgrades) engineRef.current.permanentUpgrades = permanentUpgrades;
      if (extraLives !== undefined) engineRef.current.extraLives = extraLives;
    }
  }, [permanentUpgrades, extraLives]);

  // Hook up external triggers for upgrades, select all, zoom, and power-up activations
  useEffect(() => {
    if (onUpgradeTrigger) {
      onUpgradeTrigger(() => {
        if (engineRef.current) {
          engineRef.current.upgradeSelectedTowers();
        }
      });
    }
    if (onSelectAllTrigger) {
      onSelectAllTrigger(() => {
        if (engineRef.current) {
          engineRef.current.selectAllPlayerTowers();
        }
      });
    }
    if (onZoomTrigger) {
      onZoomTrigger((action: 'toggle' | 'in' | 'out') => {
        if (!rendererRef.current) return;
        if (action === 'toggle') {
          const next = rendererRef.current.toggleZoomPreset();
          if (onZoomChange) onZoomChange(next, rendererRef.current.zoomFactor);
        } else if (action === 'in') {
          const nextFactor = Math.min(1.85, rendererRef.current.zoomFactor + 0.15);
          rendererRef.current.setZoomFactor(nextFactor);
          if (onZoomChange) onZoomChange(rendererRef.current.zoomPreset, nextFactor);
        } else if (action === 'out') {
          const nextFactor = Math.max(0.75, rendererRef.current.zoomFactor - 0.15);
          rendererRef.current.setZoomFactor(nextFactor);
          if (onZoomChange) onZoomChange(rendererRef.current.zoomPreset, nextFactor);
        }
      });
    }
    if (onPowerUpTrigger) {
      onPowerUpTrigger((type: PowerUpType, targetTowerId?: string) => {
        const eng = engineRef.current;
        if (!eng) return false;
        if (type === 'reinforce') return eng.activateReinforce();
        if (type === 'haste') return eng.activateHaste(12);
        if (type === 'shield') return eng.activateShield(15);
        if (type === 'airstrike') return eng.activateAirstrike(targetTowerId);
        if (type === 'freeze') return eng.activateFreeze(8);
        return false;
      });
    }
  }, [onUpgradeTrigger, onSelectAllTrigger, onZoomTrigger, onZoomChange, onPowerUpTrigger]);

  // Update game speed and pause state
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.gameSpeed = gameSpeed;
      engineRef.current.isPaused = isPaused;
    }
  }, [gameSpeed, isPaused]);

  // Update 3D Camera Mode
  useEffect(() => {
    if (rendererRef.current && cameraMode) {
      rendererRef.current.setCameraMode(cameraMode);
    }
  }, [cameraMode]);

  // Update Zoom Preset / Factor
  useEffect(() => {
    if (rendererRef.current) {
      if (zoomPreset !== rendererRef.current.zoomPreset) {
        rendererRef.current.setZoomPreset(zoomPreset);
      }
      if (Math.abs(zoomFactor - rendererRef.current.zoomFactor) > 0.04) {
        rendererRef.current.setZoomFactor(zoomFactor);
      }
    }
  }, [zoomPreset, zoomFactor]);

  // Handle Resize
  const handleResize = useCallback(() => {
    const container = containerRef.current;
    if (!container || !rendererRef.current) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    rendererRef.current.setDimensions(width, height);
  }, []);

  // Set up resize observer
  useEffect(() => {
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [handleResize]);

  // Initialize level
  useEffect(() => {
    initGame();
    handleResize();

    return () => {
      if (rendererRef.current) {
        rendererRef.current.dispose();
        rendererRef.current = null;
      }
    };
  }, [initGame, handleResize]);

  // Main 60fps Game Loop
  useEffect(() => {
    let statsTimer = 0;

    const loop = (now: number) => {
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.1);
      lastTimeRef.current = now;

      const engine = engineRef.current;
      const renderer = rendererRef.current;

      if (engine && renderer) {
        // AI update
        if (!engine.isPaused && !engine.isGameOver) {
          aiRef.current.update(
            dt,
            engine.stats.timeElapsed,
            engine.levelConfig.difficulty,
            engine.towers,
            engine.units,
            (sources, target, pct, faction) => {
              engine.dispatchUnits(sources, target, pct, faction);
            },
            towerId => {
              engine.upgradeTower(towerId);
            }
          );
        }

        // Engine physics & simulation update
        engine.update(dt);

        // 3D Render frame
        renderer.render(engine, dragStateRef.current, dispatchPercent);

        // Stats update throttling (~10 times/sec)
        statsTimer += dt;
        if (statsTimer >= 0.1) {
          statsTimer = 0;
          onStatsUpdate(engine.stats, engine.towers, {
            haste: engine.activeHasteTimer,
            shield: engine.activeShieldTimer,
            freeze: engine.activeFreezeTimer,
          });
        }

        // Check game over
        if (engine.isGameOver && engine.gameResult && !gameOverTriggeredRef.current) {
          gameOverTriggeredRef.current = true;
          const finalSnapshot = { ...engine.stats };
          onGameOver(engine.gameResult, finalSnapshot);
        }
      }

      reqIdRef.current = requestAnimationFrame(loop);
    };

    reqIdRef.current = requestAnimationFrame(loop);

    return () => {
      if (reqIdRef.current) {
        cancelAnimationFrame(reqIdRef.current);
      }
    };
  }, [dispatchPercent, onGameOver, onStatsUpdate]);

  // Helper to convert screen pointer coordinates to 3D world coordinates & precise 3D tower pick
  const getPointerInfo = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const renderer = rendererRef.current;
    const engine = engineRef.current;
    if (!canvas || !renderer || !engine) return null;

    const rect = canvas.getBoundingClientRect();
    const screenX = clientX - rect.left;
    const screenY = clientY - rect.top;

    const ground = renderer.screenToWorldCoords(screenX, screenY, rect.width, rect.height);
    const hitTower =
      renderer.pickTower(screenX, screenY, engine.towers, rect.width, rect.height) ||
      (ground ? engine.towers.find(t => Math.hypot(t.x - ground.x, t.y - ground.y) <= t.radius + 24) : null);

    return {
      screenX,
      screenY,
      groundX: ground ? ground.x : 0,
      groundY: ground ? ground.y : 0,
      hitTower,
    };
  };

  // Mouse wheel zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    if (!rendererRef.current) return;

    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    const nextFactor = Math.max(0.75, Math.min(1.85, rendererRef.current.zoomFactor + delta));
    rendererRef.current.setZoomFactor(nextFactor);
    if (onZoomChange) {
      onZoomChange(rendererRef.current.zoomPreset, nextFactor);
    }
  };

  // Touch Pinch Zoom Tracking
  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && rendererRef.current) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);

      if (touchDistanceRef.current !== null) {
        const delta = (dist - touchDistanceRef.current) * 0.005;
        const nextFactor = Math.max(0.75, Math.min(1.85, rendererRef.current.zoomFactor + delta));
        rendererRef.current.setZoomFactor(nextFactor);
        if (onZoomChange) {
          onZoomChange(rendererRef.current.zoomPreset, nextFactor);
        }
      }
      touchDistanceRef.current = dist;
    }
  };

  const handleTouchEnd = () => {
    touchDistanceRef.current = null;
  };

  // Pointer Down (Mouse & Touch)
  const handlePointerDown = (e: React.PointerEvent) => {
    const engine = engineRef.current;
    if (!engine || engine.isPaused || engine.isGameOver) return;

    const pointer = getPointerInfo(e.clientX, e.clientY);
    if (!pointer) return;

    try {
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    const { groundX, groundY, hitTower } = pointer;

    if (hitTower) {
      if (hitTower.owner === 'player') {
        const selectedTowers = engine.towers.filter(t => t.owner === 'player' && t.selected);
        const sourceIds =
          selectedTowers.length > 0 && selectedTowers.some(t => t.id === hitTower.id)
            ? selectedTowers.map(t => t.id)
            : [hitTower.id];

        if (!hitTower.selected && selectedTowers.length === 0) {
          hitTower.selected = true;
        }

        dragStateRef.current = {
          isDragging: true,
          startX: groundX,
          startY: groundY,
          currentX: groundX,
          currentY: groundY,
          sourceTowerIds: sourceIds,
          hoveredTowerId: null,
          isBoxSelect: false,
        };
      } else {
        const selectedTowers = engine.towers.filter(t => t.owner === 'player' && t.selected);
        if (selectedTowers.length > 0) {
          engine.dispatchUnits(selectedTowers.map(t => t.id), hitTower.id, dispatchPercent);
        } else {
          // If no player towers selected, select this node so player can inspect it in Base Node menu!
          engine.clearSelection();
          hitTower.selected = true;
        }
      }
    } else {
      dragStateRef.current = {
        isDragging: true,
        startX: groundX,
        startY: groundY,
        currentX: groundX,
        currentY: groundY,
        sourceTowerIds: [],
        hoveredTowerId: null,
        isBoxSelect: true,
      };
    }
  };

  // Pointer Move
  const handlePointerMove = (e: React.PointerEvent) => {
    const engine = engineRef.current;
    if (!engine) return;

    const pointer = getPointerInfo(e.clientX, e.clientY);
    if (!pointer) return;

    const drag = dragStateRef.current;
    drag.currentX = pointer.groundX;
    drag.currentY = pointer.groundY;

    if (!drag.isDragging) return;

    drag.hoveredTowerId = pointer.hitTower ? pointer.hitTower.id : null;

    // Multi-tower sweeping drag
    if (!drag.isBoxSelect && pointer.hitTower && pointer.hitTower.owner === 'player') {
      if (!drag.sourceTowerIds.includes(pointer.hitTower.id)) {
        drag.sourceTowerIds.push(pointer.hitTower.id);
        pointer.hitTower.selected = true;
      }
    }

    // Box selection
    if (drag.isBoxSelect) {
      const minX = Math.min(drag.startX, drag.currentX);
      const maxX = Math.max(drag.startX, drag.currentX);
      const minY = Math.min(drag.startY, drag.currentY);
      const maxY = Math.max(drag.startY, drag.currentY);

      engine.towers.forEach(t => {
        if (t.owner === 'player') {
          t.selected = t.x >= minX && t.x <= maxX && t.y >= minY && t.y <= maxY;
        }
      });
    }
  };

  // Pointer Up
  const handlePointerUp = (e: React.PointerEvent) => {
    const engine = engineRef.current;
    if (!engine) return;

    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    const drag = dragStateRef.current;
    const pointer = getPointerInfo(e.clientX, e.clientY);
    const endX = pointer ? pointer.groundX : drag.currentX;
    const endY = pointer ? pointer.groundY : drag.currentY;
    const dragDistance = Math.hypot(endX - drag.startX, endY - drag.startY);

    // Final target detection (prefer hoveredTowerId, then pointer hitTower)
    const targetTowerId =
      drag.hoveredTowerId || (pointer?.hitTower ? pointer.hitTower.id : null);

    if (drag.isDragging) {
      if (drag.isBoxSelect) {
        if (dragDistance < 15) {
          engine.clearSelection();
        }
      } else if (drag.sourceTowerIds.length > 0) {
        if (targetTowerId && !drag.sourceTowerIds.includes(targetTowerId)) {
          engine.dispatchUnits(drag.sourceTowerIds, targetTowerId, dispatchPercent);
        } else if (dragDistance < 20 && drag.sourceTowerIds.length === 1) {
          const singleTower = engine.towers.find(t => t.id === drag.sourceTowerIds[0]);
          if (singleTower) {
            singleTower.selected = true;
          }
        }
      }
    }

    dragStateRef.current = {
      isDragging: false,
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
      sourceTowerIds: [],
      hoveredTowerId: null,
      isBoxSelect: false,
    };
  };

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      className="relative w-full h-full overflow-hidden select-none touch-none"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="block w-full h-full cursor-crosshair touch-none"
      />
    </div>
  );
};
