import React from 'react';
import { soundEngine } from '../audio/soundEngine';

export default function MinigameHost({ title, subtitle, onClose, children }) {
  return (
    <div className="mg-backdrop fade-in" role="dialog" aria-modal="true" aria-label={title}>
      <div className="mg-frame slide-up">
        <div className="mg-header">
          <div className="mg-title-block">
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button
            className="btn-ghost"
            onClick={() => {
              soundEngine.playClick();
              onClose();
            }}
            aria-label="Return to Exploration"
          >
            ← Back to Explore
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
