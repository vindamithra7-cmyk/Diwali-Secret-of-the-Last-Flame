import React from 'react';
import { formatTime } from '../utils/math';
import { TREASURES } from '../data/collectibles';

export default function LevelCompleteModal({ level, stats, onNextLevel, onKeepExploring }) {
  const treasure = TREASURES.find((t) => t.id === level.treasureId);
  const emoji =
    treasure?.icon === 'flame'
      ? '🔥'
      : treasure?.icon === 'prism'
        ? '💎'
        : treasure?.icon === 'lantern'
          ? '🏮'
          : '✨';

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Level Complete">
      <div className="modal-panel narrow slide-up" style={{ textAlign: 'center' }}>
        <div style={{ fontSize: '2.8rem', marginBottom: 4 }}>{treasure ? emoji : '🪔'}</div>
        <h2 className="modal-title" style={{ marginBottom: 4 }}>
          {level.name} Illuminated!
        </h2>
        <p style={{ margin: '0 0 8px', color: 'var(--text-soft)', fontSize: '0.9rem' }}>
          {treasure ? `You recovered the ${treasure.name}!` : 'Light sweeps across the sanctuary!'}
        </p>

        <div className="stars-row" aria-label={`${stats.stars} out of 3 stars`}>
          {[1, 2, 3].map((s) => (
            <span key={s} className={s <= stats.stars ? 'star-on' : 'star-off'}>★</span>
          ))}
        </div>

        <div className="victory-stats" style={{ marginBottom: 18 }}>
          <div className="victory-stat">
            <strong>{stats.levelScore}</strong>
            <span>Level Score</span>
          </div>
          <div className="victory-stat">
            <strong>{formatTime(stats.elapsedSec)}</strong>
            <span>Clear Time</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {level.id < 5 && (
            <button className="btn-primary" onClick={onNextLevel}>
              ➜ Journey to Level {level.id + 1}
            </button>
          )}
          <button className="btn-secondary" onClick={onKeepExploring}>
            ✨ Explore Illuminated {level.shortName}
          </button>
        </div>
      </div>
    </div>
  );
}
