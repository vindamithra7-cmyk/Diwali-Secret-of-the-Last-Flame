import React from 'react';
import { LEVELS } from '../data/levels';
import { soundEngine } from '../audio/soundEngine';

const LEVEL_ICONS = ['🏘️', '🪷', '🗼', '🎪', '🛕'];

export default function MysteryMap({ save, currentLevelId, onTravel, onClose }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Mystery Map">
      <div className="modal-panel wide slide-up">
        <div className="modal-header">
          <h2 className="modal-title">🗺️ Mystery Map of the Festival City</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close map">✕</button>
        </div>

        <p style={{ margin: '0 0 14px', fontSize: '0.88rem', color: 'var(--text-soft)' }}>
          As you restore each district, new glowing paths reveal the next sanctuary. Click any unlocked location to travel there!
        </p>

        <div className="mystery-map-box">
          {/* Glowing dashed journey lines */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
          >
            {LEVELS.slice(0, -1).map((lvl, idx) => {
              const next = LEVELS[idx + 1];
              const lit = save.unlockedLevel > lvl.id || save.cityRestored;
              return (
                <line
                  key={lvl.id}
                  x1={lvl.mapPos.x}
                  y1={lvl.mapPos.y}
                  x2={next.mapPos.x}
                  y2={next.mapPos.y}
                  stroke={lit ? '#ffd166' : 'rgba(255,209,102,0.22)'}
                  strokeWidth={lit ? 0.9 : 0.6}
                  strokeDasharray="2 2"
                />
              );
            })}
          </svg>

          {LEVELS.map((lvl, idx) => {
            const isUnlocked = lvl.id <= save.unlockedLevel || save.cityRestored;
            const completion = save.completedLevels[lvl.id];
            const isCompleted = Boolean(completion);
            const isCurrent = lvl.id === currentLevelId;

            return (
              <div
                key={lvl.id}
                className={`map-node ${isUnlocked ? 'unlocked' : ''} ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}
                style={{ left: `${lvl.mapPos.x}%`, top: `${lvl.mapPos.y}%` }}
                onClick={() => {
                  if (!isUnlocked) {
                    soundEngine.playPuzzleFail();
                    return;
                  }
                  soundEngine.playClick();
                  onTravel(lvl.id);
                }}
              >
                <div className="map-node-circle">
                  {isUnlocked ? LEVEL_ICONS[idx] : '🔒'}
                </div>
                <div className="map-node-label">
                  {isUnlocked ? lvl.shortName : 'Mystery Area'}
                </div>
                {isCompleted && (
                  <div className="map-node-stars">
                    {'★'.repeat(completion.stars)}{'☆'.repeat(3 - completion.stars)}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
          <button className="btn-secondary" onClick={onClose}>Close Map</button>
        </div>
      </div>
    </div>
  );
}
