import React, { useEffect, useRef } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { TREASURES } from '../data/collectibles';
import { computeCompletionPercent } from '../utils/storage';
import { createTitleSceneState, renderTitleScene } from '../game/titleSceneRenderer';

const RELIC_EMOJI = {
  flame: '🔥',
  prism: '💎',
  lantern: '🏮',
  spark: '✨',
};

function OrnateCrest() {
  return (
    <svg className="title-crest" viewBox="0 0 260 44" aria-hidden="true">
      <defs>
        <linearGradient id="crestGold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ff9d2e" stopOpacity="0" />
          <stop offset="28%" stopColor="#ffd166" />
          <stop offset="50%" stopColor="#fff7cc" />
          <stop offset="72%" stopColor="#ffd166" />
          <stop offset="100%" stopColor="#ff9d2e" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M8 22 H92 M168 22 H252" stroke="url(#crestGold)" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="96" cy="22" r="2.6" fill="#ffd166" />
      <circle cx="164" cy="22" r="2.6" fill="#ffd166" />
      {/* Sacred lotus emblem */}
      <path d="M130 6 C136 14 138 22 130 28 C122 22 124 14 130 6 Z" fill="#ffe58a" />
      <path d="M130 28 C121 26 112 20 110 13 C119 14 126 19 130 28 Z" fill="#ffb732" />
      <path d="M130 28 C139 26 148 20 150 13 C141 14 134 19 130 28 Z" fill="#ffb732" />
      <path d="M130 29 C118 30 108 28 103 23 C112 21 122 24 130 29 Z" fill="#ff8f2b" />
      <path d="M130 29 C142 30 152 28 157 23 C148 21 138 24 130 29 Z" fill="#ff8f2b" />
      <circle cx="130" cy="33" r="3" fill="#fff5be" />
      <path d="M116 34 Q130 40 144 34" stroke="url(#crestGold)" strokeWidth="1.4" fill="none" />
    </svg>
  );
}

function TitleDivider() {
  return (
    <svg className="title-divider" viewBox="0 0 320 18" aria-hidden="true">
      <defs>
        <linearGradient id="divGold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#ff9d2e" stopOpacity="0" />
          <stop offset="30%" stopColor="#ffd166" />
          <stop offset="50%" stopColor="#fff7cc" />
          <stop offset="70%" stopColor="#ffd166" />
          <stop offset="100%" stopColor="#ff9d2e" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M12 9 H132 M188 9 H308" stroke="url(#divGold)" strokeWidth="1.5" strokeLinecap="round" />
      <polygon points="160,2 168,9 160,16 152,9" fill="#ffd966" />
      <circle cx="140" cy="9" r="2.2" fill="#ffad33" />
      <circle cx="180" cy="9" r="2.2" fill="#ffad33" />
    </svg>
  );
}

export default function TitleScreen({
  save,
  onStartNew,
  onContinue,
  onOpenHowToPlay,
  onOpenSettings,
  onToggleSound,
}) {
  const canvasRef = useRef(null);
  const pct = computeCompletionPercent(save);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const sceneState = createTitleSceneState(w, h);

    function handleResize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }

    function handlePointerMove(e) {
      sceneState.targetPX = (e.clientX / Math.max(1, w) - 0.5) * 1.4;
      sceneState.targetPY = (e.clientY / Math.max(1, h) - 0.5) * 1.2;
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    let rafId = 0;
    let last = performance.now();

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      renderTitleScene(ctx, w, h, dt, sceneState);
      rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return (
    <div className="title-screen">
      <canvas ref={canvasRef} className="title-canvas" />

      <div className="title-vignette" aria-hidden="true" />

      <button
        className="hud-icon-btn title-sound-btn"
        onClick={onToggleSound}
        title={save.settings.soundEnabled ? 'Mute sound' : 'Unmute sound'}
        aria-label="Toggle sound"
      >
        {save.settings.soundEnabled ? '🔊' : '🔇'}
      </button>

      {/* Main Floating Title & Adventure Menu */}
      <div className="title-stage">
        <div className="title-emblem-block">
          <OrnateCrest />
          <h1 className="title-hero">DIWALI</h1>
          <p className="title-hero-sub">The Secret of the Last Flame</p>
          <TitleDivider />
          <p className="title-hero-tagline">Discover the Magic · Solve the Mysteries · Light Up Diwali</p>
        </div>

        <nav className="title-menu" aria-label="Main Menu">
          <button
            className="btn-hero-start"
            onClick={() => {
              soundEngine.ensureContext();
              soundEngine.playDiyaLight();
              onStartNew();
            }}
          >
            <span className="btn-hero-diamond">◆</span>
            <span className="btn-hero-label">Start Adventure</span>
            <span className="btn-hero-diamond">◆</span>
          </button>

          <div className="title-menu-row">
            {save.hasStarted && (
              <button
                className="btn-menu-ornate"
                onClick={() => {
                  soundEngine.ensureContext();
                  soundEngine.playClick();
                  onContinue();
                }}
              >
                <span>✦</span> Continue · Lvl {save.currentLevel}
              </button>
            )}
            <button
              className="btn-menu-ornate"
              onClick={() => {
                soundEngine.playClick();
                onOpenHowToPlay();
              }}
            >
              <span>📖</span> How to Play
            </button>
            <button
              className="btn-menu-ornate"
              onClick={() => {
                soundEngine.playClick();
                onOpenSettings();
              }}
            >
              <span>⚙️</span> Settings
            </button>
          </div>
        </nav>
      </div>

      {/* Bottom Sacred Treasure Medallion Dock */}
      <div className="title-relic-dock" aria-label="Treasure Progress">
        <div className="relic-row">
          {TREASURES.map((t) => {
            const has = save.treasures.includes(t.id);
            return (
              <div
                key={t.id}
                className={`relic-medallion ${has ? 'collected' : ''}`}
                title={has ? `${t.name} (Recovered)` : `${t.name} (Undiscovered)`}
              >
                <span className="relic-icon">{has ? RELIC_EMOJI[t.icon] : '◇'}</span>
                <span className="relic-label">{t.name.split(' ')[0]}</span>
              </div>
            );
          })}
        </div>
        {save.hasStarted && (
          <div className="relic-progress-meta">
            <span>{pct}% Restored</span>
            <span>•</span>
            <span>⭐ {save.totalScore}</span>
          </div>
        )}
      </div>
    </div>
  );
}
