import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { clamp } from '../utils/math';

const W = 640;
const H = 360;
const TARGET_FLOWERS = 15;
const TIME_LIMIT = 35;

export default function FlowerCatch({ onWin, onBack }) {
  const canvasRef = useRef(null);
  const [caught, setCaught] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [lives, setLives] = useState(3);
  const [status, setStatus] = useState('playing');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setCaught(0);
    setTimeLeft(TIME_LIMIT);
    setLives(3);
    setStatus('playing');

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const keys = new Set();
    let pointerX = null;
    const basket = { x: W / 2, y: H - 40, w: 86, h: 28 };
    const falling = [];

    let curCaught = 0;
    let curTime = TIME_LIMIT;
    let curLives = 3;
    let spawnTimer = 0.2;
    let finished = false;
    let rafId = 0;
    let last = performance.now();

    function onKeyDown(e) {
      if (['ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      keys.add(e.code);
    }
    function onKeyUp(e) {
      keys.delete(e.code);
    }
    function onPointerMove(e) {
      const rect = canvas.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width) * W;
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerMove);

    function finish(win) {
      if (finished) return;
      finished = true;
      setStatus(win ? 'won' : 'lost');
      if (win) {
        soundEngine.playPuzzleSuccess();
        onWin({ score: 250 + curLives * 40 + Math.round(curTime * 5) });
      } else {
        soundEngine.playPuzzleFail();
      }
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!finished) {
        curTime -= dt;
        if (curTime <= 0) {
          curTime = 0;
          setTimeLeft(0);
          finish(false);
        } else {
          setTimeLeft(Math.ceil(curTime));
        }

        let dir = 0;
        if (keys.has('ArrowLeft') || keys.has('KeyA')) dir -= 1;
        if (keys.has('ArrowRight') || keys.has('KeyD')) dir += 1;
        if (dir !== 0) {
          basket.x += dir * 370 * dt;
          pointerX = null;
        } else if (pointerX !== null) {
          basket.x += (pointerX - basket.x) * Math.min(1, dt * 13);
        }
        basket.x = clamp(basket.x, basket.w / 2 + 8, W - basket.w / 2 - 8);

        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          const isBad = Math.random() < 0.28;
          falling.push({
            x: 34 + Math.random() * (W - 68),
            y: -18,
            vy: 140 + Math.random() * 90,
            bad: isBad,
            emoji: isBad ? (Math.random() < 0.5 ? '🪨' : '🌑') : (Math.random() < 0.5 ? '🌼' : '🌺'),
          });
          spawnTimer = 0.56;
        }

        for (let i = falling.length - 1; i >= 0; i--) {
          const f = falling[i];
          f.y += f.vy * dt;
          if (
            f.y >= basket.y - 16 &&
            f.y <= basket.y + 20 &&
            Math.abs(f.x - basket.x) < basket.w / 2 + 12
          ) {
            if (f.bad) {
              curLives -= 1;
              setLives(curLives);
              soundEngine.playPuzzleFail();
              if (curLives <= 0) finish(false);
            } else {
              curCaught += 1;
              setCaught(curCaught);
              soundEngine.playCollect();
              if (curCaught >= TARGET_FLOWERS) finish(true);
            }
            falling.splice(i, 1);
            continue;
          }
          if (f.y > H + 28) falling.splice(i, 1);
        }
      }

      // Draw background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#24102e');
      bg.addColorStop(1, '#3d1d33');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Marigold canopy glow
      ctx.fillStyle = 'rgba(255, 180, 50, 0.14)';
      ctx.fillRect(0, 0, W, 24);

      // Falling items
      ctx.font = '26px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      falling.forEach((f) => {
        ctx.fillText(f.emoji, f.x, f.y);
      });

      // Basket
      ctx.fillStyle = '#a85a26';
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(basket.x - basket.w / 2, basket.y - 10);
      ctx.lineTo(basket.x + basket.w / 2, basket.y - 10);
      ctx.lineTo(basket.x + basket.w / 2 - 12, basket.y + 18);
      ctx.lineTo(basket.x - basket.w / 2 + 12, basket.y + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.font = '18px sans-serif';
      ctx.fillText('🌼', basket.x, basket.y + 3);

      if (!finished) rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerMove);
    };
  }, [attempt, onWin]);

  return (
    <>
      <div className="mg-stats-bar">
        <span className="mg-chip">🌼 Flowers: {caught} / {TARGET_FLOWERS}</span>
        <span className={`mg-chip ${timeLeft <= 10 ? 'warn' : ''}`}>⏱ Time: {timeLeft}s</span>
        <span className={`mg-chip ${lives === 1 ? 'warn' : ''}`}>❤️ Hearts: {lives}</span>
      </div>
      <div className="mg-canvas-wrap">
        <canvas ref={canvasRef} width={W} height={H} className="mg-canvas" />
      </div>
      <p style={{ margin: 0, textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-soft)' }}>
        Slide the basket with <strong>Mouse / Touch</strong> or <strong>Left / Right Keys</strong>. Catch marigolds and dodge the falling stones!
      </p>
      {status === 'lost' && (
        <div className="mg-result-banner lose">
          <strong>Not enough flowers gathered in time.</strong>
          <button className="btn-primary" onClick={() => setAttempt((a) => a + 1)}>Retry Flower Catch</button>
        </div>
      )}
      {status === 'won' && (
        <div className="mg-result-banner win">
          <strong>Your basket overflows with golden marigolds! 🌼</strong>
          <button className="btn-primary" onClick={onBack}>Continue Adventure</button>
        </div>
      )}
    </>
  );
}
