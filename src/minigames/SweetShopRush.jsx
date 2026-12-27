import React, { useEffect, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

const SWEETS = [
  { id: 'laddoo', name: 'Laddoo', emoji: '🟡' },
  { id: 'jalebi', name: 'Jalebi', emoji: '🥨' },
  { id: 'barfi', name: 'Barfi', emoji: '🟨' },
  { id: 'modak', name: 'Modak', emoji: '🥟' },
  { id: 'rasgulla', name: 'Rasgulla', emoji: '⚪' },
  { id: 'gujiya', name: 'Gujiya', emoji: '🥐' },
];

const TARGET_ORDERS = 5;
const TIME_LIMIT = 45;

function makeOrder(orderIndex) {
  const count = Math.min(4, 2 + Math.floor(orderIndex / 2));
  const items = [];
  for (let i = 0; i < count; i++) {
    items.push(SWEETS[Math.floor(Math.random() * SWEETS.length)].id);
  }
  return items.map((id, i) => ({ id, key: `${orderIndex}-${i}`, done: false }));
}

export default function SweetShopRush({ onWin, onBack }) {
  const [order, setOrder] = useState(() => makeOrder(0));
  const [completed, setCompleted] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('playing'); // playing | won | lost
  const [feedback, setFeedback] = useState('Serve each customer’s sweet tray before time runs out!');

  useEffect(() => {
    if (status !== 'playing') return undefined;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          soundEngine.playPuzzleFail();
          setStatus('lost');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [status]);

  function pickSweet(sweetId) {
    if (status !== 'playing') return;
    const idx = order.findIndex((o) => !o.done && o.id === sweetId);
    if (idx === -1) {
      soundEngine.playPuzzleFail();
      setFeedback('Oops! That sweet is not on this order.');
      setTimeLeft((t) => Math.max(0, t - 2));
      return;
    }

    soundEngine.playCollect();
    const nextOrder = order.map((o, i) => (i === idx ? { ...o, done: true } : o));
    setOrder(nextOrder);
    setScore((s) => s + 25);

    if (nextOrder.every((o) => o.done)) {
      const nextDone = completed + 1;
      setCompleted(nextDone);
      if (nextDone >= TARGET_ORDERS) {
        soundEngine.playPuzzleSuccess();
        setStatus('won');
        onWin({ score: 260 + score + timeLeft * 5 });
      } else {
        setFeedback('Order served! Here comes the next joyful guest.');
        setOrder(makeOrder(nextDone));
      }
    } else {
      setFeedback('Sweet added! Keep going.');
    }
  }

  function restart() {
    setOrder(makeOrder(0));
    setCompleted(0);
    setTimeLeft(TIME_LIMIT);
    setScore(0);
    setStatus('playing');
    setFeedback('Serve each customer’s sweet tray before time runs out!');
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div className="mg-stats-bar">
        <span className="mg-chip">🧾 Orders: {completed} / {TARGET_ORDERS}</span>
        <span className={`mg-chip ${timeLeft <= 10 ? 'warn' : ''}`}>⏱ Time: {timeLeft}s</span>
        <span className="mg-chip">⭐ Score: {score}</span>
      </div>

      <div className="sweet-customer-box">
        <strong style={{ color: 'var(--gold-bright)', fontSize: '0.92rem' }}>
          Customer Order #{completed + 1}
        </strong>
        <div className="order-bubbles">
          {order.map((item) => {
            const info = SWEETS.find((s) => s.id === item.id);
            return (
              <span key={item.key} className={`order-item ${item.done ? 'done' : ''}`}>
                {info.emoji} {info.name}
              </span>
            );
          })}
        </div>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-soft)' }}>{feedback}</span>
      </div>

      <div className="sweet-tray">
        {SWEETS.map((s) => (
          <button key={s.id} className="sweet-btn" disabled={status !== 'playing'} onClick={() => pickSweet(s.id)}>
            <span className="emoji">{s.emoji}</span>
            <span>{s.name}</span>
          </button>
        ))}
      </div>

      {status === 'lost' && (
        <div className="mg-result-banner lose">
          <strong>The festival rush ran out of time!</strong>
          <button className="btn-primary" onClick={restart}>Retry Stall</button>
        </div>
      )}

      {status === 'won' && (
        <div className="mg-result-banner win">
          <strong>Every guest left smiling with sweets! 🍬</strong>
          <button className="btn-primary" onClick={onBack}>Continue Adventure</button>
        </div>
      )}
    </div>
  );
}
