import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

const W = 640;
const H = 380;
const CENTER_X = W / 2;
const CENTER_Y = H / 2;
const TARGET_DURATION = 18; // protect the central flame for 18 seconds

export default function FlameProtection({ onWin, onBack }) {
  const canvasRef = useRef(null);
  const [charge, setCharge] = useState(0);
  const [flameHP, setFlameHP] = useState(4);
  const [status, setStatus] = useState('playing'); // playing | won | lost
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setCharge(0);
    setFlameHP(4);
    setStatus('playing');

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let shieldAngle = 0;
    const keys = new Set();
    const gusts = [];
    let curCharge = 0;
    let curHP = 4;
    let spawnTimer = 0.7;
    let finished = false;
    let rafId = 0;
    let last = performance.now();

    function onPointerMove(e) {
      const rect = canvas.getBoundingClientRect();
      const px = ((e.clientX - rect.left) / rect.width) * W;
      const py = ((e.clientY - rect.top) / rect.height) * H;
      shieldAngle = Math.atan2(py - CENTER_Y, px - CENTER_X);
    }
    function onKeyDown(e) {
      if (['ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
      keys.add(e.code);
    }
    function onKeyUp(e) {
      keys.delete(e.code);
    }

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerMove);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    function finish(win) {
      if (finished) return;
      finished = true;
      setStatus(win ? 'won' : 'lost');
      if (win) {
        soundEngine.playVictory();
        onWin({ score: 500 + curHP * 75 });
      } else {
        soundEngine.playPuzzleFail();
      }
    }

    function normalizeAngle(a) {
      let res = a;
      while (res > Math.PI) res -= Math.PI * 2;
      while (res < -Math.PI) res += Math.PI * 2;
      return res;
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!finished) {
        if (keys.has('ArrowLeft') || keys.has('KeyA')) shieldAngle -= 3.8 * dt;
        if (keys.has('ArrowRight') || keys.has('KeyD')) shieldAngle += 3.8 * dt;

        curCharge = Math.min(100, curCharge + (100 / TARGET_DURATION) * dt);
        setCharge(Math.floor(curCharge));
        if (curCharge >= 100) {
          finish(true);
        }

        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          const ang = Math.random() * Math.PI * 2;
          const distStart = 290;
          gusts.push({
            x: CENTER_X + Math.cos(ang) * distStart,
            y: CENTER_Y + Math.sin(ang) * distStart,
            ang,
            dist: distStart,
            speed: 118 + Math.random() * 55 + curCharge * 0.45,
          });
          spawnTimer = Math.max(0.42, 0.92 - curCharge * 0.003);
        }

        const shieldRadius = 64;
        const shieldArcHalf = 0.62; // ~70 degrees wide golden arc

        for (let i = gusts.length - 1; i >= 0; i--) {
          const g = gusts[i];
          g.dist -= g.speed * dt;
          g.x = CENTER_X + Math.cos(g.ang) * g.dist;
          g.y = CENTER_Y + Math.sin(g.ang) * g.dist;

          if (g.dist <= shieldRadius + 10 && g.dist >= shieldRadius - 14) {
            const diff = Math.abs(normalizeAngle(g.ang - shieldAngle));
            if (diff <= shieldArcHalf) {
              soundEngine.playCollect();
              gusts.splice(i, 1);
              continue;
            }
          }

          if (g.dist <= 26) {
            curHP -= 1;
            setFlameHP(curHP);
            soundEngine.playPuzzleFail();
            gusts.splice(i, 1);
            if (curHP <= 0) finish(false);
          }
        }
      }

      // Draw grand temple chamber
      const bg = ctx.createRadialGradient(CENTER_X, CENTER_Y, 20, CENTER_X, CENTER_Y, W * 0.65);
      bg.addColorStop(0, `rgba(255, 190, 65, ${0.18 + (curCharge / 100) * 0.35})`);
      bg.addColorStop(0.5, '#261242');
      bg.addColorStop(1, '#0e071c');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Orbit ring
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(CENTER_X, CENTER_Y, 64, 0, Math.PI * 2);
      ctx.stroke();

      // Golden Shield Arc
      ctx.strokeStyle = '#ffe58a';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#ff9d2e';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(CENTER_X, CENTER_Y, 64, shieldAngle - 0.56, shieldAngle + 0.56);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Central Giant Diya Flame
      const flameScale = 1 + (curCharge / 100) * 0.45 + Math.sin(now / 120) * 0.06;
      ctx.save();
      ctx.translate(CENTER_X, CENTER_Y);
      ctx.scale(flameScale, flameScale);
      const fg = ctx.createRadialGradient(0, 0, 4, 0, 0, 38);
      fg.addColorStop(0, '#fff9d6');
      fg.addColorStop(0.55, '#ffb732');
      fg.addColorStop(1, 'rgba(255, 120, 20, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '32px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🔥', 0, -2);
      ctx.restore();

      // Dark Wind Gusts
      for (const g of gusts) {
        const wg = ctx.createRadialGradient(g.x, g.y, 2, g.x, g.y, 18);
        wg.addColorStop(0, '#8cf1ff');
        wg.addColorStop(0.6, '#384673');
        wg.addColorStop(1, 'rgba(20, 20, 50, 0)');
        ctx.fillStyle = wg;
        ctx.beginPath();
        ctx.arc(g.x, g.y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💨', g.x, g.y);
      }

      if (!finished) rafId = requestAnimationFrame(frame);
    }

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerMove);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [attempt, onWin]);

  return (
    <>
      <div className="mg-stats-bar">
        <span className="mg-chip">🔥 Awakening: {charge}%</span>
        <span className={`mg-chip ${flameHP === 1 ? 'warn' : ''}`}>❤️ Flame Strength: {flameHP} / 4</span>
      </div>
      <div className="mg-canvas-wrap">
        <canvas ref={canvasRef} width={W} height={H} className="mg-canvas" />
      </div>
      <p style={{ margin: 0, textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-soft)' }}>
        Rotate the golden barrier around the diya using your <strong>Mouse / Touch</strong> or <strong>A / D / Arrow Keys</strong> to block the dark wind gusts until the Last Flame reaches 100%!
      </p>
      {status === 'lost' && (
        <div className="mg-result-banner lose">
          <strong>The gusts weakened the central flame! Stand strong and protect it again.</strong>
          <button className="btn-primary" onClick={() => setAttempt((a) => a + 1)}>Retry Finale</button>
        </div>
      )}
      {status === 'won' && (
        <div className="mg-result-banner win">
          <strong>THE LAST FLAME IS FULLY AWAKENED! 👑🔥</strong>
          <button className="btn-primary" onClick={onBack}>Witness the Grand Celebration</button>
        </div>
      )}
    </>
  );
}
