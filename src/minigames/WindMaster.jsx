import React, { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

const SWITCHES = [
  { id: 'north', label: 'North Chime', icon: '🌬️', note: 523.25 },
  { id: 'east', label: 'East Flute', icon: '🎐', note: 659.25 },
  { id: 'south', label: 'South Bell', icon: '🔔', note: 392.0 },
  { id: 'west', label: 'West Fan', icon: '🍃', note: 783.99 },
];

// Correct sequence hinted by poetic breeze riddle
const CORRECT_ORDER = ['south', 'east', 'north', 'west'];

export default function WindMaster({ onWin, onBack }) {
  const [activated, setActivated] = useState([]);
  const [wrongId, setWrongId] = useState(null);
  const [status, setStatus] = useState('playing'); // playing | won | failed

  function pressSwitch(sw) {
    if (status !== 'playing') return;
    soundEngine.playTone(sw.note, 0.35, 'triangle', 0.12);
    const expected = CORRECT_ORDER[activated.length];

    if (sw.id === expected) {
      const next = [...activated, sw.id];
      setActivated(next);
      setWrongId(null);
      if (next.length === CORRECT_ORDER.length) {
        soundEngine.playPuzzleSuccess();
        setStatus('won');
        onWin({ score: 220 });
      }
    } else {
      soundEngine.playPuzzleFail();
      setWrongId(sw.id);
      setStatus('failed');
    }
  }

  function reset() {
    setActivated([]);
    setWrongId(null);
    setStatus('playing');
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
      <div className="mg-stats-bar">
        <span className="mg-chip">Activated: {activated.length} / {CORRECT_ORDER.length}</span>
      </div>
      <div
        style={{
          padding: '12px 18px',
          borderRadius: 14,
          background: 'rgba(18, 42, 72, 0.72)',
          border: '1px solid rgba(77, 225, 255, 0.38)',
          textAlign: 'center',
          fontSize: '0.88rem',
          color: '#d8f6ff',
          lineHeight: 1.45,
        }}
      >
        “First rings the <strong>South Bell</strong> to wake the breeze,<br />
        then sings the <strong>East Flute</strong> across the seas,<br />
        next calls the <strong>North Chime</strong> high and bright,<br />
        and the <strong>West Fan</strong> opens the path of light!”
      </div>

      <div className="wind-row">
        {SWITCHES.map((sw) => {
          const isOn = activated.includes(sw.id);
          const isWrong = wrongId === sw.id;
          return (
            <button
              key={sw.id}
              className={`wind-switch ${isOn ? 'active' : ''} ${isWrong ? 'wrong' : ''}`}
              disabled={isOn || status !== 'playing'}
              onClick={() => pressSwitch(sw)}
            >
              <span style={{ fontSize: '2rem' }}>{sw.icon}</span>
              <strong style={{ fontSize: '0.85rem' }}>{sw.label}</strong>
              <span style={{ fontSize: '0.72rem', opacity: 0.75 }}>{isOn ? 'Open ✓' : 'Activate'}</span>
            </button>
          );
        })}
      </div>

      {status === 'failed' && (
        <div className="mg-result-banner lose">
          <strong>The gusts swirled backward! Follow the riddle’s order.</strong>
          <button className="btn-primary" onClick={reset}>Reset Switches</button>
        </div>
      )}

      {status === 'won' && (
        <div className="mg-result-banner win">
          <strong>The Tower Wind Path is wide open! 🌬️</strong>
          <button className="btn-primary" onClick={onBack}>Continue Adventure</button>
        </div>
      )}
    </div>
  );
}
