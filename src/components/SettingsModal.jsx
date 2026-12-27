import React from 'react';
import { soundEngine } from '../audio/soundEngine';

export default function SettingsModal({ settings, onUpdate, onResetProgress, onClose }) {
  function toggle(key) {
    soundEngine.playClick();
    onUpdate({ [key]: !settings[key] });
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Settings">
      <div className="modal-panel narrow slide-up">
        <div className="modal-header">
          <h2 className="modal-title">⚙️ Settings</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close settings">✕</button>
        </div>

        <div className="setting-row">
          <div>
            <strong>Sound Effects</strong>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Diyas, chimes, footsteps, fireworks</div>
          </div>
          <button
            role="switch"
            aria-checked={Boolean(settings.soundEnabled)}
            className={`toggle-switch ${settings.soundEnabled ? 'on' : ''}`}
            onClick={() => toggle('soundEnabled')}
            aria-label="Toggle sound effects"
          >
            <div className="toggle-knob" />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <strong>Festival Ambient Music</strong>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Soft procedural Raag-inspired plucks</div>
          </div>
          <button
            role="switch"
            aria-checked={Boolean(settings.musicEnabled)}
            className={`toggle-switch ${settings.musicEnabled ? 'on' : ''}`}
            onClick={() => toggle('musicEnabled')}
            aria-label="Toggle ambient music"
          >
            <div className="toggle-knob" />
          </button>
        </div>

        <div className="setting-row">
          <div>
            <strong>Reduced Motion</strong>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Gentler UI animations</div>
          </div>
          <button
            role="switch"
            aria-checked={Boolean(settings.reducedMotion)}
            className={`toggle-switch ${settings.reducedMotion ? 'on' : ''}`}
            onClick={() => toggle('reducedMotion')}
            aria-label="Toggle reduced motion"
          >
            <div className="toggle-knob" />
          </button>
        </div>

        <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid rgba(255,209,102,0.2)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button
            className="btn-danger"
            onClick={() => {
              if (window.confirm('Reset all saved progress, scores, and unlocked designs?')) {
                soundEngine.playClick();
                onResetProgress();
              }
            }}
          >
            🗑 Reset Saved Data
          </button>
          <button className="btn-primary" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}
