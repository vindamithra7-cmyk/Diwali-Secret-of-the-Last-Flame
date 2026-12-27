import React, { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

const RING_CONFIG = [
  { id: 0, label: 'Outer Lotus', rOuter: 158, rInner: 112, color1: '#ff6b35', color2: '#ffd166', initialSteps: 2 },
  { id: 1, label: 'Middle Garland', rOuter: 110, rInner: 66, color1: '#f451a8', color2: '#9b5de5', initialSteps: 3 },
  { id: 2, label: 'Inner Star', rOuter: 64, rInner: 24, color1: '#4de1ff', color2: '#ffe999', initialSteps: 1 },
];

const MAX_MOVES = 18;

export default function RangoliRotation({ onWin, onBack }) {
  const [rotations, setRotations] = useState(RING_CONFIG.map((r) => r.initialSteps));
  const [moves, setMoves] = useState(0);
  const [status, setStatus] = useState('playing'); // playing | won | lost

  function rotateRing(idx) {
    if (status !== 'playing') return;
    soundEngine.playClick();
    const next = rotations.map((v, i) => (i === idx ? (v + 1) % 4 : v));
    const nextMoves = moves + 1;
    setRotations(next);
    setMoves(nextMoves);

    if (next.every((v) => v === 0)) {
      soundEngine.playPuzzleSuccess();
      setStatus('won');
      onWin({ score: 260 + Math.max(0, MAX_MOVES - nextMoves) * 15 });
    } else if (nextMoves >= MAX_MOVES) {
      soundEngine.playPuzzleFail();
      setStatus('lost');
    }
  }

  function resetPuzzle() {
    setRotations(RING_CONFIG.map((r) => r.initialSteps));
    setMoves(0);
    setStatus('playing');
  }

  return (
    <div className="rotation-ring-wrap">
      <div className="mg-stats-bar">
        <span className={`mg-chip ${MAX_MOVES - moves <= 4 ? 'warn' : ''}`}>
          Moves: {moves} / {MAX_MOVES}
        </span>
        <span className="mg-chip">
          Aligned: {rotations.filter((v) => v === 0).length} / 3 Rings
        </span>
      </div>

      <p style={{ margin: 0, textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-soft)' }}>
        Click each ring to rotate it by 90° until all three golden alignment markers point straight up to the top lotus!
      </p>

      <svg viewBox="-180 -180 360 360" className="rotation-svg" role="img" aria-label="Rotating rangoli mandala">
        {/* Top guide arrow */}
        <polygon points="0,-166 -10,-180 10,-180" fill="#ffe58a" />
        <line x1="0" y1="-166" x2="0" y2="-15" stroke="rgba(255,230,130,0.28)" strokeWidth="2" strokeDasharray="4 4" />

        {RING_CONFIG.map((ring, idx) => {
          const deg = rotations[idx] * 90;
          const aligned = rotations[idx] === 0;
          const rMid = (ring.rOuter + ring.rInner) / 2;
          return (
            <g
              key={ring.id}
              onClick={() => rotateRing(idx)}
              style={{
                transform: `rotate(${deg}deg)`,
                transformOrigin: '0px 0px',
                transition: 'transform 0.28s cubic-bezier(0.25, 0.85, 0.3, 1)',
                cursor: status === 'playing' ? 'pointer' : 'default',
              }}
            >
              <circle
                cx="0"
                cy="0"
                r={ring.rOuter}
                fill={ring.id % 2 === 0 ? '#2b1647' : '#3a1d57'}
                stroke={aligned ? '#41e296' : '#ffd166'}
                strokeWidth={aligned ? 4 : 2.5}
              />
              {/* Decorative mandala petals */}
              {[0, 1, 2, 3, 4, 5, 6, 7].map((p) => {
                const ang = (p * Math.PI) / 4;
                const px = Math.cos(ang) * rMid;
                const py = Math.sin(ang) * rMid;
                return (
                  <g key={p} transform={`translate(${px}, ${py}) rotate(${(p * 45) + 90})`}>
                    <ellipse
                      cx="0"
                      cy="0"
                      rx={ring.id === 2 ? 9 : 13}
                      ry={ring.id === 2 ? 14 : 18}
                      fill={p % 2 === 0 ? ring.color1 : ring.color2}
                      opacity={aligned ? 0.96 : 0.78}
                    />
                  </g>
                );
              })}
              {/* Golden North Alignment Marker */}
              <circle
                cx="0"
                cy={-rMid}
                r="10"
                fill={aligned ? '#41e296' : '#ffe999'}
                stroke="#220c33"
                strokeWidth="2.5"
              />
              <circle cx="0" cy={-rMid} r="4" fill="#220c33" />
            </g>
          );
        })}

        {/* Center diya core */}
        <circle cx="0" cy="0" r="24" fill="#ff9d2e" stroke="#fff3b8" strokeWidth="3" />
        <text x="0" y="6" textAnchor="middle" fontSize="18">🪔</text>
      </svg>

      <div className="mg-actions-row">
        {RING_CONFIG.map((ring, idx) => (
          <button
            key={ring.id}
            className={`btn-ghost ${rotations[idx] === 0 ? '' : ''}`}
            disabled={status !== 'playing'}
            onClick={() => rotateRing(idx)}
          >
            ↻ {ring.label} {rotations[idx] === 0 ? '✓' : ''}
          </button>
        ))}
      </div>

      {status === 'lost' && (
        <div className="mg-result-banner lose">
          <strong>Out of moves! Reset the rings and try again.</strong>
          <button className="btn-primary" onClick={resetPuzzle}>Retry Rotation</button>
        </div>
      )}

      {status === 'won' && (
        <div className="mg-result-banner win">
          <strong>The Grand Rangoli glows in perfect symmetry! 🪷</strong>
          <button className="btn-primary" onClick={onBack}>Continue Adventure</button>
        </div>
      )}
    </div>
  );
}
