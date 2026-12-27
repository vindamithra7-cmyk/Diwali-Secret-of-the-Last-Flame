import React, { useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { TREASURES } from '../data/collectibles';

const ICON_EMOJI = {
  flame: '🔥',
  prism: '💎',
  lantern: '🏮',
  spark: '✨',
};

export default function TreasureAltar({ onWin, onBack }) {
  const [selected, setSelected] = useState(TREASURES[0].id);
  const [placed, setPlaced] = useState({});
  const [won, setWon] = useState(false);

  function placeTreasure(slotId) {
    if (won || placed[slotId]) return;
    if (selected !== slotId) {
      soundEngine.playPuzzleFail();
      return;
    }
    soundEngine.playDiyaLight();
    const next = { ...placed, [slotId]: true };
    setPlaced(next);

    const nextUnplaced = TREASURES.find((t) => !next[t.id]);
    if (nextUnplaced) {
      setSelected(nextUnplaced.id);
    } else {
      soundEngine.playPuzzleSuccess();
      setWon(true);
      onWin({ score: 300 });
    }
  }

  return (
    <div className="altar-layout">
      <p style={{ margin: 0, textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-soft)' }}>
        Select each sacred treasure from your satchel and place it into its matching glowing socket around the Giant Diya!
      </p>

      <div className="altar-slots">
        {TREASURES.map((t) => {
          const isPlaced = Boolean(placed[t.id]);
          return (
            <button
              key={t.id}
              className={`altar-slot ${isPlaced ? 'placed' : ''}`}
              onClick={() => placeTreasure(t.id)}
            >
              <span style={{ fontSize: '2rem', opacity: isPlaced ? 1 : 0.4 }}>
                {ICON_EMOJI[t.icon]}
              </span>
              <strong style={{ fontSize: '0.88rem', color: isPlaced ? 'var(--gold-bright)' : 'var(--text-soft)' }}>
                {t.name}
              </strong>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                {isPlaced ? 'Placed ✓' : 'Click to place'}
              </span>
            </button>
          );
        })}
      </div>

      <div style={{ fontSize: '2.5rem', margin: '2px 0' }}>🪔</div>

      <div className="altar-tray">
        {TREASURES.filter((t) => !placed[t.id]).map((t) => (
          <button
            key={t.id}
            className={`deco-tool ${selected === t.id ? 'selected' : ''}`}
            onClick={() => {
              soundEngine.playClick();
              setSelected(t.id);
            }}
          >
            <span>{ICON_EMOJI[t.icon]}</span>
            <span>{t.name}</span>
          </button>
        ))}
      </div>

      {won && (
        <div className="mg-result-banner win">
          <strong>All Four Treasures resonate! The final two pillars unlock. ✨</strong>
          <button className="btn-primary" onClick={onBack}>Return to Temple</button>
        </div>
      )}
    </div>
  );
}
