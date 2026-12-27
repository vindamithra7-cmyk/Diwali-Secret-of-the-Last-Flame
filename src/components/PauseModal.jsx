import React from 'react';
import { soundEngine } from '../audio/soundEngine';

export default function PauseModal({
  level,
  onResume,
  onRestartLevel,
  onOpenMap,
  onOpenJournal,
  onOpenSettings,
  onOpenHowToPlay,
  onQuitToTitle,
}) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Game Paused">
      <div className="modal-panel narrow slide-up" style={{ textAlign: 'center' }}>
        <div className="modal-header">
          <h2 className="modal-title">⏸ Paused</h2>
          <button className="modal-close" onClick={onResume} aria-label="Resume game">✕</button>
        </div>
        <p style={{ margin: '0 0 18px', color: 'var(--text-soft)', fontSize: '0.9rem' }}>
          Level {level.id}: <strong>{level.name}</strong>
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button
            className="btn-primary"
            onClick={() => {
              soundEngine.playClick();
              onResume();
            }}
          >
            ▶ Resume Adventure
          </button>
          <button
            className="btn-secondary"
            onClick={() => {
              soundEngine.playClick();
              onOpenMap();
            }}
          >
            🗺️ Mystery Map
          </button>
          <button
            className="btn-secondary"
            onClick={() => {
              soundEngine.playClick();
              onOpenJournal();
            }}
          >
            📔 Festival Journal
          </button>
          <button
            className="btn-secondary"
            onClick={() => {
              soundEngine.playClick();
              onOpenSettings();
            }}
          >
            ⚙️ Settings
          </button>
          <button
            className="btn-ghost"
            onClick={() => {
              soundEngine.playClick();
              onOpenHowToPlay();
            }}
          >
            📖 How to Play
          </button>
          <button
            className="btn-ghost"
            onClick={() => {
              soundEngine.playClick();
              onRestartLevel();
            }}
          >
            ↻ Restart Level
          </button>
          <button
            className="btn-danger"
            onClick={() => {
              soundEngine.playClick();
              onQuitToTitle();
            }}
          >
            🏠 Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
