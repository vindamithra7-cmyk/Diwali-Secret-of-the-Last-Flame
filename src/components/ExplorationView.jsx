import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  createInitialParticles,
  createInitialPlayer,
  createInitialTara,
  findNearestInteractable,
  updateExplorationStep,
} from '../game/explorationEngine';
import { renderExploration } from '../game/explorationRenderer';
import { soundEngine } from '../audio/soundEngine';
import GameHUD from './GameHUD';

export default function ExplorationView({
  level,
  save,
  paused,
  taraMessage,
  onInteract,
  onAskTara,
  onOpenJournal,
  onOpenMap,
  onOpenPause,
  onToggleSound,
  getInteractableState,
  openedDoors,
  levelCompleted,
  hintRequestTick,
  hintTargetPos,
}) {
  const canvasRef = useRef(null);
  const keysRef = useRef(new Set());
  const worldRef = useRef(null);
  const nearestRef = useRef(null);
  const stateRef = useRef({
    paused,
    save,
    openedDoors,
    levelCompleted,
    getInteractableState,
  });
  const [nearest, setNearest] = useState(null);
  const [playerPos, setPlayerPos] = useState({ x: level.spawn.x, y: level.spawn.y });

  // Keep latest reactive props in a ref so the 60fps canvas loop never restarts
  useEffect(() => {
    stateRef.current = {
      paused,
      save,
      openedDoors,
      levelCompleted,
      getInteractableState,
    };
  }, [getInteractableState, levelCompleted, openedDoors, paused, save]);

  // Reset world state when level changes
  useEffect(() => {
    worldRef.current = {
      player: createInitialPlayer(level),
      tara: createInitialTara(level),
      camera: { x: 0, y: 0 },
      particles: createInitialParticles(level, 46),
      fireworks: [],
      time: 0,
    };
    setPlayerPos({ x: level.spawn.x, y: level.spawn.y });
    setNearest(null);
  }, [level]);

  // Apply Tara hint target beam when user clicks hint button
  useEffect(() => {
    if (hintRequestTick > 0 && hintTargetPos && worldRef.current) {
      worldRef.current.tara.hintTarget = hintTargetPos;
      worldRef.current.tara.hintTimer = 5.5;
    }
  }, [hintRequestTick, hintTargetPos]);

  const triggerInteract = useCallback(() => {
    if (!worldRef.current || paused) return;
    const target = findNearestInteractable(level, worldRef.current.player);
    if (target) {
      onInteract(target);
    }
  }, [level, onInteract, paused]);

  const triggerJump = useCallback(() => {
    if (!worldRef.current || paused) return;
    const p = worldRef.current.player;
    if (p.z === 0) {
      p.vz = 265;
      soundEngine.playHop();
    }
  }, [paused]);

  // Keyboard handlers
  useEffect(() => {
    function onKeyDown(e) {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === 'Escape') {
        if (!paused) onOpenPause();
        return;
      }
      if (paused) return;

      soundEngine.ensureContext();
      keysRef.current.add(e.code);
      if (e.code === 'KeyE' && !e.repeat) {
        triggerInteract();
      }
      if (e.code === 'Space' && !e.repeat) {
        triggerJump();
      }
    }
    function onKeyUp(e) {
      keysRef.current.delete(e.code);
    }
    function onBlur() {
      keysRef.current.clear();
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [onOpenPause, paused, triggerInteract, triggerJump]);

  // Main Canvas Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let viewportW = (canvas.width = window.innerWidth);
    let viewportH = (canvas.height = window.innerHeight);

    function handleResize() {
      viewportW = canvas.width = window.innerWidth;
      viewportH = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let last = performance.now();
    let hudTimer = 0;

    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const world = worldRef.current;
      const cur = stateRef.current;

      if (world) {
        if (!cur.paused) {
          world.time += dt;
          updateExplorationStep({
            dt,
            time: world.time,
            level,
            player: world.player,
            tara: world.tara,
            camera: world.camera,
            keys: keysRef.current,
            openedDoors: cur.openedDoors,
            particles: world.particles,
            fireworks: world.fireworks,
            viewportW,
            viewportH,
            cityLit: Boolean(cur.levelCompleted || cur.save.cityRestored),
            onStepSound: () => soundEngine.playStep(),
          });

          hudTimer -= dt;
          if (hudTimer <= 0) {
            hudTimer = 0.1;
            const n = findNearestInteractable(level, world.player);
            nearestRef.current = n;
            setNearest((prev) => (prev?.id === n?.id ? prev : n));
            setPlayerPos({ x: world.player.x, y: world.player.y });
          }
        }

        renderExploration(ctx, viewportW, viewportH, {
          level,
          player: world.player,
          tara: world.tara,
          camera: world.camera,
          time: world.time,
          particles: world.particles,
          fireworks: world.fireworks,
          save: cur.save,
          nearestInteractableId: nearestRef.current?.id || null,
          levelCompleted: cur.levelCompleted,
          openedDoors: cur.openedDoors,
          getInteractableState: cur.getInteractableState,
        });
      }

      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [level]);

  function bindTouchKey(code) {
    return {
      onPointerDown: (e) => {
        e.preventDefault();
        soundEngine.ensureContext();
        keysRef.current.add(code);
      },
      onPointerUp: () => keysRef.current.delete(code),
      onPointerLeave: () => keysRef.current.delete(code),
      onPointerCancel: () => keysRef.current.delete(code),
    };
  }

  return (
    <div className="exploration-wrapper">
      <canvas ref={canvasRef} className="exploration-canvas" />

      <GameHUD
        level={level}
        save={save}
        playerPos={playerPos}
        onAskTara={onAskTara}
        onOpenJournal={onOpenJournal}
        onOpenMap={onOpenMap}
        onOpenPause={onOpenPause}
        onToggleSound={onToggleSound}
      />

      {nearest && !paused && (
        <button className="interact-prompt" onClick={triggerInteract}>
          <span>✦</span> {nearest.prompt || `Press E to inspect ${nearest.name}`}
        </button>
      )}

      {taraMessage && !paused && (
        <div className="tara-toast" role="status">
          <div className="tara-avatar">🧚</div>
          <div className="tara-text">{taraMessage}</div>
        </div>
      )}

      {/* Touch Controls for small screens */}
      <div className="touch-controls">
        <div className="touch-dpad">
          <div />
          <button className="touch-btn" {...bindTouchKey('ArrowUp')} aria-label="Move Up">↑</button>
          <div />
          <button className="touch-btn" {...bindTouchKey('ArrowLeft')} aria-label="Move Left">←</button>
          <div />
          <button className="touch-btn" {...bindTouchKey('ArrowRight')} aria-label="Move Right">→</button>
          <div />
          <button className="touch-btn" {...bindTouchKey('ArrowDown')} aria-label="Move Down">↓</button>
          <div />
        </div>
        <div className="touch-action-group">
          <button className="touch-action-btn" onClick={triggerInteract}>USE</button>
        </div>
      </div>
    </div>
  );
}
