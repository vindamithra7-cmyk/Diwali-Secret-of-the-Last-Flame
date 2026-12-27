import React, { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

// Sacred star-lotus order forming a glowing Diwali star
const NODES = [
  { id: 1, x: 190, y: 42, label: '1' },
  { id: 2, x: 302, y: 124, label: '2' },
  { id: 3, x: 258, y: 268, label: '3' },
  { id: 4, x: 122, y: 268, label: '4' },
  { id: 5, x: 78, y: 124, label: '5' },
  { id: 6, x: 190, y: 168, label: '6' },
];

const TARGET_ORDER = [1, 3, 5, 2, 4, 1, 6];

export default function SacredPath({ onWin, onBack }) {
  const [step, setStep] = useState(0);
  const [trail, setTrail] = useState([]);
  const [wrongId, setWrongId] = useState(null);
  const [status, setStatus] = useState('playing'); // playing | won | failed

  function handleNodeClick(node) {
    if (status !== 'playing') return;
    const expected = TARGET_ORDER[step];

    if (node.id === expected) {
      soundEngine.playTone(440 + step * 75, 0.25, 'sine', 0.11);
      const nextTrail = [...trail, node];
      setTrail(nextTrail);
      setWrongId(null);

      if (step + 1 >= TARGET_ORDER.length) {
        soundEngine.playPuzzleSuccess();
        setStatus('won');
        onWin({ score: 240 });
      } else {
        setStep(step + 1);
      }
    } else {
      soundEngine.playPuzzleFail();
      setWrongId(node.id);
      setStatus('failed');
    }
  }

  function retry() {
    setStep(0);
    setTrail([]);
    setWrongId(null);
    setStatus('playing');
  }

  return (
    <div className="sacred-path-box">
      <div className="mg-stats-bar">
        <span className="mg-chip">Step: {step} / {TARGET_ORDER.length}</span>
        <span className="mg-chip">
          Order: {TARGET_ORDER.map((id, i) => (i < step ? `✓${id}` : id)).join(' → ')}
        </span>
      </div>
      <p style={{ margin: 0, textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-soft)' }}>
        Click the glowing rangoli dots in the sacred star order to weave the light!
      </p>

      <svg viewBox="0 0 380 320" className="sacred-svg">
        {/* Subtle guide lines */}
        {TARGET_ORDER.slice(0, -1).map((fromId, idx) => {
          const a = NODES.find((n) => n.id === fromId);
          const b = NODES.find((n) => n.id === TARGET_ORDER[idx + 1]);
          return (
            <line
              key={idx}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="rgba(255,209,102,0.18)"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
          );
        })}

        {/* Active golden connected path */}
        {trail.slice(0, -1).map((a, idx) => {
          const b = trail[idx + 1];
          return (
            <line
              key={`t-${idx}`}
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="#ffd166"
              strokeWidth="5"
              strokeLinecap="round"
              style={{ filter: 'drop-shadow(0 0 8px #ff9d2e)' }}
            />
          );
        })}

        {NODES.map((node) => {
          const isNext = status === 'playing' && TARGET_ORDER[step] === node.id;
          const isWrong = wrongId === node.id;
          const isDone = trail.some((t) => t.id === node.id);
          return (
            <g
              key={node.id}
              onClick={() => handleNodeClick(node)}
              style={{ cursor: status === 'playing' ? 'pointer' : 'default' }}
            >
              {isNext && (
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="30"
                  fill="none"
                  stroke="#ffe999"
                  strokeWidth="2"
                  opacity="0.7"
                />
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r="22"
                fill={isWrong ? '#ff5c77' : isDone ? '#ff9d2e' : isNext ? '#6b2f8c' : '#2e1a4a'}
                stroke={isWrong ? '#fff' : isNext ? '#ffe999' : '#ffd166'}
                strokeWidth="3"
              />
              <text
                x={node.x}
                y={node.y + 6}
                textAnchor="middle"
                fill="#fff8dc"
                fontSize="16"
                fontWeight="700"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      {status === 'failed' && (
        <div className="mg-result-banner lose">
          <strong>That thread snapped! Follow the sacred order carefully.</strong>
          <button className="btn-primary" onClick={retry}>Retry Path</button>
        </div>
      )}

      {status === 'won' && (
        <div className="mg-result-banner win">
          <strong>The Sacred Star shines across the floor! ✨</strong>
          <button className="btn-primary" onClick={onBack}>Continue Adventure</button>
        </div>
      )}
    </div>
  );
}
