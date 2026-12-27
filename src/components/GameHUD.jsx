import React from 'react';
import { TREASURES } from '../data/collectibles';
import { soundEngine } from '../audio/soundEngine';

const TREASURE_EMOJI = {
  flame: '🔥',
  prism: '💎',
  lantern: '🏮',
  spark: '✨',
};

export default function GameHUD({
  level,
  save,
  playerPos,
  onAskTara,
  onOpenJournal,
  onOpenMap,
  onOpenPause,
  onToggleSound,
}) {
  return (
    <>
      <div className="hud-top">
        <div className="hud-mission-card">
          <div className="hud-level-row">
            <span className="hud-level-badge">Level {level.id} / 5</span>
            <span className="hud-level-name">{level.name}</span>
          </div>
          <p className="hud-objective">{level.objectiveText}</p>
        </div>

        <div className="hud-stats-cluster">
          <div className="hud-pill" title="Total Score">
            ⭐ {save.totalScore}
          </div>

          <div className="hud-treasures" title="Collected Treasures">
            {TREASURES.map((t) => {
              const has = save.treasures.includes(t.id);
              return (
                <div
                  key={t.id}
                  className={`hud-treasure-dot ${has ? 'collected' : ''}`}
                  title={has ? t.name : `${t.name} (Undiscovered)`}
                >
                  {TREASURE_EMOJI[t.icon]}
                </div>
              );
            })}
          </div>

          <button
            className="hud-icon-btn"
            onClick={() => {
              soundEngine.playClick();
              onAskTara();
            }}
            title="Ask Tara for a hint"
            aria-label="Ask Tara for a hint"
          >
            🧚
          </button>
          <button
            className="hud-icon-btn"
            onClick={() => {
              soundEngine.playClick();
              onOpenMap();
            }}
            title="Mystery Map"
            aria-label="Open Mystery Map"
          >
            🗺️
          </button>
          <button
            className="hud-icon-btn"
            onClick={() => {
              soundEngine.playClick();
              onOpenJournal();
            }}
            title="Festival Journal"
            aria-label="Open Festival Journal"
          >
            📔
          </button>
          <button
            className="hud-icon-btn"
            onClick={onToggleSound}
            title={save.settings.soundEnabled ? 'Mute sound' : 'Unmute sound'}
            aria-label="Toggle sound"
          >
            {save.settings.soundEnabled ? '🔊' : '🔇'}
          </button>
          <button
            className="hud-icon-btn"
            onClick={() => {
              soundEngine.playClick();
              onOpenPause();
            }}
            title="Pause (Esc)"
            aria-label="Pause game"
          >
            ⏸
          </button>
        </div>
      </div>

      <div className="hud-bottom">
        <div className="hud-controls-hint">
          <span><span className="kbd">WASD</span> / <span className="kbd">Arrows</span> Move</span>
          <span><span className="kbd">E</span> Interact</span>
          <span><span className="kbd">Space</span> Jump</span>
          <span><span className="kbd">Esc</span> Pause</span>
        </div>

        {/* Mini-map */}
        <div className="hud-minimap" aria-label="Level mini-map">
          <svg viewBox={`0 0 ${level.worldWidth} ${level.worldHeight}`}>
            <rect x="0" y="0" width={level.worldWidth} height={level.worldHeight} fill={level.palette.ground} rx="24" />
            {(level.walls || []).map((w, i) =>
              w.type === 'border' ? null : (
                <rect key={i} x={w.x} y={w.y} width={w.w} height={w.h} fill="rgba(255,209,102,0.22)" rx="8" />
              )
            )}
            {(level.interactables || []).map((item) => {
              const color =
                item.type === 'minigame'
                  ? '#ffd166'
                  : item.type === 'symbol'
                    ? '#ff9d2e'
                    : item.type === 'secret'
                      ? '#f451a8'
                      : item.type === 'bonus_lantern'
                        ? '#4de1ff'
                        : '#ffffff';
              return <circle key={item.id} cx={item.x} cy={item.y} r={item.type === 'minigame' ? 28 : 18} fill={color} opacity="0.88" />;
            })}
            <circle cx={playerPos.x} cy={playerPos.y} r="32" fill="#41e296" stroke="#fff" strokeWidth="10" />
          </svg>
        </div>
      </div>
    </>
  );
}
