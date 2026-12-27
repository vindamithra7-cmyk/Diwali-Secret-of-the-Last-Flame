import React, { useState } from 'react';
import {
  BONUS_LANTERNS_INFO,
  DIYA_DESIGNS,
  RANGOLI_DESIGNS,
  SECRETS_INFO,
  SYMBOLS_INFO,
  TREASURES,
} from '../data/collectibles';
import { computeCompletionPercent } from '../utils/storage';
import { soundEngine } from '../audio/soundEngine';

const TABS = [
  { id: 'treasures', label: '🏆 Treasures' },
  { id: 'symbols', label: '✦ Symbols & Secrets' },
  { id: 'lanterns', label: '🏮 Lanterns' },
  { id: 'styles', label: '🪔 Unlocked Styles' },
];

export default function FestivalJournal({ save, onSelectDiya, onSelectRangoli, onClose }) {
  const [tab, setTab] = useState('treasures');
  const pct = computeCompletionPercent(save);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Festival Journal">
      <div className="modal-panel wide slide-up">
        <div className="modal-header">
          <div>
            <h2 className="modal-title">📔 Festival Journal</h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: 'var(--text-soft)' }}>
              Completion: <strong>{pct}%</strong> • Challenges Solved: <strong>{save.completedChallenges.length}</strong> • Score: <strong>{save.totalScore}</strong>
            </p>
          </div>
          <button className="modal-close" onClick={onClose} aria-label="Close journal">✕</button>
        </div>

        <div className="tabs-row">
          {TABS.map((t) => (
            <button
              key={t.id}
              className={`tab-btn ${tab === t.id ? 'active' : ''}`}
              onClick={() => {
                soundEngine.playClick();
                setTab(t.id);
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'treasures' && (
          <div className="card-grid">
            {TREASURES.map((t) => {
              const has = save.treasures.includes(t.id);
              const emoji = t.icon === 'flame' ? '🔥' : t.icon === 'prism' ? '💎' : t.icon === 'lantern' ? '🏮' : '✨';
              return (
                <div key={t.id} className={`info-card ${has ? 'unlocked' : 'locked'}`}>
                  <div className="card-icon">{has ? emoji : '❓'}</div>
                  <h3 className="card-title">{has ? t.name : 'Undiscovered Treasure'}</h3>
                  <p className="card-desc">{has ? t.description : `Hidden inside Level ${t.levelId}.`}</p>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'symbols' && (
          <>
            <h3 style={{ margin: '0 0 8px', fontSize: '0.96rem', color: 'var(--gold)' }}>Ancient Symbols</h3>
            <div className="card-grid" style={{ marginBottom: 16 }}>
              {SYMBOLS_INFO.map((s) => {
                const has = save.symbols.includes(s.id);
                return (
                  <div key={s.id} className={`info-card ${has ? 'unlocked' : 'locked'}`}>
                    <div className="card-icon">{has ? s.icon : '❔'}</div>
                    <h3 className="card-title">{s.name}</h3>
                    <p className="card-desc">{has ? 'Discovered!' : s.clue}</p>
                  </div>
                );
              })}
            </div>
            <h3 style={{ margin: '0 0 8px', fontSize: '0.96rem', color: 'var(--gold)' }}>Secret Rooms & Relics</h3>
            <div className="card-grid">
              {SECRETS_INFO.map((sec) => {
                const has = save.secrets.includes(sec.id);
                return (
                  <div key={sec.id} className={`info-card ${has ? 'unlocked' : 'locked'}`}>
                    <div className="card-icon">{has ? sec.icon : '🔒'}</div>
                    <h3 className="card-title">{has ? sec.name : `Secret in Level ${sec.levelId}`}</h3>
                    <p className="card-desc">{has ? sec.desc : 'Explore shadowy corners to uncover this hidden room.'}</p>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === 'lanterns' && (
          <div className="card-grid">
            {BONUS_LANTERNS_INFO.map((bl) => {
              const has = save.bonusLanterns.includes(bl.id);
              return (
                <div key={bl.id} className={`info-card ${has ? 'unlocked' : 'locked'}`}>
                  <div className="card-icon">{has ? '🏮' : '🕯️'}</div>
                  <h3 className="card-title">{bl.name}</h3>
                  <p className="card-desc">{has ? 'Rescued and soaring high!' : `Hidden somewhere in Level ${bl.levelId}.`}</p>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'styles' && (
          <>
            <h3 style={{ margin: '0 0 8px', fontSize: '0.96rem', color: 'var(--gold)' }}>Diya Designs</h3>
            <div className="card-grid" style={{ marginBottom: 16 }}>
              {DIYA_DESIGNS.map((d) => {
                const unlocked = save.unlockedDiyas.includes(d.id);
                const active = save.settings.diyaStyle === d.id;
                return (
                  <button
                    key={d.id}
                    className={`info-card ${unlocked ? 'unlocked' : 'locked'}`}
                    style={{ textAlign: 'left', borderWidth: active ? 2 : 1 }}
                    disabled={!unlocked}
                    onClick={() => {
                      soundEngine.playDiyaLight();
                      onSelectDiya(d.id);
                    }}
                  >
                    <div style={{ width: 28, height: 14, borderRadius: 99, background: d.bodyColor, border: `2px solid ${d.rimColor}` }} />
                    <h3 className="card-title">{d.name} {active ? '✓' : ''}</h3>
                    <p className="card-desc">{unlocked ? (active ? 'Equipped' : 'Click to equip') : d.unlockHint}</p>
                  </button>
                );
              })}
            </div>

            <h3 style={{ margin: '0 0 8px', fontSize: '0.96rem', color: 'var(--gold)' }}>Rangoli Designs</h3>
            <div className="card-grid">
              {RANGOLI_DESIGNS.map((r) => {
                const unlocked = save.unlockedRangolis.includes(r.id);
                const active = save.settings.rangoliStyle === r.id;
                return (
                  <button
                    key={r.id}
                    className={`info-card ${unlocked ? 'unlocked' : 'locked'}`}
                    style={{ textAlign: 'left', borderWidth: active ? 2 : 1 }}
                    disabled={!unlocked}
                    onClick={() => {
                      soundEngine.playClick();
                      onSelectRangoli(r.id);
                    }}
                  >
                    <div style={{ display: 'flex', gap: 4 }}>
                      {r.colors.map((c, idx) => (
                        <span key={idx} style={{ width: 16, height: 16, borderRadius: '50%', background: c }} />
                      ))}
                    </div>
                    <h3 className="card-title">{r.name} {active ? '✓' : ''}</h3>
                    <p className="card-desc">{unlocked ? (active ? 'Equipped' : 'Click to equip') : r.unlockHint}</p>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
