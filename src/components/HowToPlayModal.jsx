import React from 'react';

export default function HowToPlayModal({ onClose }) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="How to Play">
      <div className="modal-panel slide-up">
        <div className="modal-header">
          <h2 className="modal-title">📖 How to Play</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close How to Play">✕</button>
        </div>

        <div className="card-grid two-col" style={{ marginBottom: 16 }}>
          <div className="info-card">
            <div className="card-icon">🧭</div>
            <h3 className="card-title">Explore</h3>
            <p className="card-desc">
              Use <span className="kbd">WASD</span> or <span className="kbd">Arrow Keys</span> to wander freely across five magical Diwali districts.
            </p>
          </div>
          <div className="info-card">
            <div className="card-icon">✨</div>
            <h3 className="card-title">Interact</h3>
            <p className="card-desc">
              Press <span className="kbd">E</span> near symbols, NPCs, secret chests, lanterns, and mini-game shrines to interact.
            </p>
          </div>
          <div className="info-card">
            <div className="card-icon">🧚</div>
            <h3 className="card-title">Ask Tara</h3>
            <p className="card-desc">
              Tap the 🧚 icon anytime! Tara points a glowing spark trail toward your next undiscovered clue or shrine.
            </p>
          </div>
          <div className="info-card">
            <div className="card-icon">🏆</div>
            <h3 className="card-title">Restore the Flame</h3>
            <p className="card-desc">
              Collect all four magical treasures, earn up to 3 stars per level, and awaken the Last Flame inside the Temple!
            </p>
          </div>
        </div>

        <div style={{ padding: '12px 14px', borderRadius: 12, background: 'rgba(255,209,102,0.1)', border: '1px solid rgba(255,209,102,0.3)', fontSize: '0.84rem', color: 'var(--text-soft)' }}>
          <strong>Bonus Tips:</strong> Every level hides a Secret Room/Relic (💎) and a Bonus Sky Lantern (🏮). Find them for extra points, unlocked diya designs, and a 3-star rating! Progress saves automatically in your browser.
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
          <button className="btn-primary" onClick={onClose}>Got It, Let’s Go!</button>
        </div>
      </div>
    </div>
  );
}
