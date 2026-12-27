import React, { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

const TILES = [
  { id: 0, label: 'Marigold', color: '#ff9d2e', symbol: '🌼', note: 392 },
  { id: 1, label: 'Lotus', color: '#f451a8', symbol: '🪷', note: 493.88 },
  { id: 2, label: 'Peacock', color: '#4de1ff', symbol: '🦚', note: 587.33 },
  { id: 3, label: 'Emerald', color: '#41e296', symbol: '✨', note: 659.25 },
];

export default function ColourMemory({ rounds = 3, startLen = 3, speedMs = 520, onWin, onBack }) {
  const [phase, setPhase] = useState('idle'); // idle | showing | input | wrong | won
  const [round, setRound] = useState(1);
  const [sequence, setSequence] = useState([]);
  const [inputIdx, setInputIdx] = useState(0);
  const [litTile, setLitTile] = useState(null);
  const [message, setMessage] = useState('Watch the glowing lotus sequence, then repeat it!');
  const timersRef = useRef([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const playSequence = useCallback(
    (seq) => {
      clearTimers();
      setPhase('showing');
      setInputIdx(0);
      setMessage('Watch carefully...');

      seq.forEach((tileId, idx) => {
        const startDelay = 450 + idx * (speedMs + 220);
        timersRef.current.push(
          window.setTimeout(() => {
            setLitTile(tileId);
            soundEngine.playTone(TILES[tileId].note, 0.34, 'triangle', 0.12);
          }, startDelay)
        );
        timersRef.current.push(
          window.setTimeout(() => {
            setLitTile(null);
          }, startDelay + speedMs)
        );
      });

      const endDelay = 450 + seq.length * (speedMs + 220) + 120;
      timersRef.current.push(
        window.setTimeout(() => {
          setPhase('input');
          setMessage('Your turn! Repeat the glowing pattern.');
        }, endDelay)
      );
    },
    [clearTimers, speedMs]
  );

  const startRound = useCallback(
    (targetRound) => {
      const len = startLen + (targetRound - 1);
      const nextSeq = [];
      for (let i = 0; i < len; i++) {
        nextSeq.push(Math.floor(Math.random() * TILES.length));
      }
      setRound(targetRound);
      setSequence(nextSeq);
      playSequence(nextSeq);
    },
    [playSequence, startLen]
  );

  useEffect(() => {
    startRound(1);
    return () => clearTimers();
  }, [clearTimers, startRound]);

  function handleTileClick(tileId) {
    if (phase !== 'input') return;
    setLitTile(tileId);
    soundEngine.playTone(TILES[tileId].note, 0.25, 'triangle', 0.12);
    timersRef.current.push(window.setTimeout(() => setLitTile(null), 220));

    if (sequence[inputIdx] !== tileId) {
      soundEngine.playPuzzleFail();
      setPhase('wrong');
      setMessage('Not quite! Try watching the pattern again.');
      return;
    }

    const nextIdx = inputIdx + 1;
    if (nextIdx === sequence.length) {
      if (round >= rounds) {
        soundEngine.playPuzzleSuccess();
        setPhase('won');
        setMessage('Perfect harmony! The shrine glows with living colours.');
        onWin({ score: 220 + rounds * 50 });
      } else {
        soundEngine.playCollect();
        setMessage(`Round ${round} complete! Next pattern is longer...`);
        timersRef.current.push(window.setTimeout(() => startRound(round + 1), 900));
      }
    } else {
      setInputIdx(nextIdx);
    }
  }

  return (
    <>
      <div className="mg-stats-bar">
        <span className="mg-chip">Round: {round} / {rounds}</span>
        <span className="mg-chip">Progress: {inputIdx} / {sequence.length}</span>
      </div>

      <p style={{ textAlign: 'center', margin: 0, color: 'var(--text-soft)', fontSize: '0.9rem' }}>
        {message}
      </p>

      <div className="memory-grid">
        {TILES.map((t) => (
          <button
            key={t.id}
            className={`memory-tile ${litTile === t.id ? 'lit' : ''}`}
            disabled={phase !== 'input'}
            style={{
              background: `radial-gradient(circle, ${t.color}cc 0%, ${t.color}55 100%)`,
              color: t.color,
            }}
            onClick={() => handleTileClick(t.id)}
          >
            <span className="tile-symbol">{t.symbol}</span>
            <span style={{ color: '#fff' }}>{t.label}</span>
          </button>
        ))}
      </div>

      {phase === 'wrong' && (
        <div className="mg-result-banner lose">
          <strong>Oops, the petals fell out of rhythm.</strong>
          <div className="mg-actions-row">
            <button className="btn-primary" onClick={() => playSequence(sequence)}>Replay Pattern</button>
            <button className="btn-secondary" onClick={() => startRound(1)}>Restart</button>
          </div>
        </div>
      )}

      {phase === 'won' && (
        <div className="mg-result-banner win">
          <strong>Colour Memory Mastered! 🎨</strong>
          <button className="btn-primary" onClick={onBack}>Continue Adventure</button>
        </div>
      )}
    </>
  );
}
