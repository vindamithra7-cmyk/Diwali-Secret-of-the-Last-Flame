import React, { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

const ITEMS = [
  { id: 'marigold', label: 'Marigold', emoji: '🌼' },
  { id: 'lantern', label: 'Lantern', emoji: '🏮' },
  { id: 'diya', label: 'Diya', emoji: '🪔' },
  { id: 'sparkle', label: 'Lights', emoji: '✨' },
];

// 2 rows x 5 cols symmetrical Diwali entrance arch blueprint
const TARGET_SLOTS = [
  'lantern', 'marigold', 'sparkle', 'marigold', 'lantern',
  'diya', 'sparkle', 'diya', 'sparkle', 'diya',
];

export default function DecorationDesigner({ onWin, onBack }) {
  const [selectedTool, setSelectedTool] = useState('marigold');
  const [placed, setPlaced] = useState(Array(10).fill(null));
  const [status, setStatus] = useState('playing');

  const matchedCount = placed.filter((p, i) => p === TARGET_SLOTS[i]).length;

  function handleSlotClick(idx) {
    if (status !== 'playing') return;
    soundEngine.playClick();
    const next = placed.map((v, i) => (i === idx ? selectedTool : v));
    setPlaced(next);
    if (next.every((v, i) => v === TARGET_SLOTS[i])) {
      soundEngine.playPuzzleSuccess();
      setStatus('won');
      onWin({ score: 250 });
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="mg-stats-bar">
        <span className="mg-chip">Arch Matched: {matchedCount} / {TARGET_SLOTS.length}</span>
      </div>
      <p style={{ margin: 0, textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-soft)' }}>
        Pick a decoration below and click each glowing slot to match the faint blueprint icon on the entrance arch!
      </p>

      <div className="deco-palette">
        {ITEMS.map((item) => (
          <button
            key={item.id}
            className={`deco-tool ${selectedTool === item.id ? 'selected' : ''}`}
            onClick={() => {
              soundEngine.playClick();
              setSelectedTool(item.id);
            }}
          >
            <span>{item.emoji}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      <div className="deco-arch-grid">
        {TARGET_SLOTS.map((targetId, idx) => {
          const curId = placed[idx];
          const targetInfo = ITEMS.find((it) => it.id === targetId);
          const curInfo = curId ? ITEMS.find((it) => it.id === curId) : null;
          const isMatch = curId === targetId;
          return (
            <button
              key={idx}
              className={`deco-slot ${isMatch ? 'matched' : ''}`}
              onClick={() => handleSlotClick(idx)}
              aria-label={`Arch slot ${idx + 1}, target ${targetInfo.label}`}
            >
              {curInfo ? (
                <span>{curInfo.emoji}</span>
              ) : (
                <span style={{ opacity: 0.34, filter: 'grayscale(0.4)' }}>{targetInfo.emoji}</span>
              )}
            </button>
          );
        })}
      </div>

      {status === 'won' && (
        <div className="mg-result-banner win">
          <strong>The Bazaar Arch shines with festive beauty! 🌼</strong>
          <button className="btn-primary" onClick={onBack}>Continue Adventure</button>
        </div>
      )}
    </div>
  );
}
