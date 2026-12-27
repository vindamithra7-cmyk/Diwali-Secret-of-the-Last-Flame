import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { clamp } from '../utils/math';

const W = 640;
const H = 360;
const TIME_LIMIT = 40;

export default function LanternFlight({ onWin, onBack }) {
  const canvasRef = useRef(null);
  const windRef = useRef({ x: 0, y: 0 });
  const [status, setStatus] = useState('playing');
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [integrity, setIntegrity] = useState(3);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setStatus('playing');
    setTimeLeft(TIME_LIMIT);
    setIntegrity(3);
    windRef.current = { x: 0, y: 0 };

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const keys = new Set();
    const lantern = { x: 64, y: H / 2, vx: 0, vy: 0, r: 18 };
    const goal = { x: W - 62, y: 84, r: 34 };
    const obstacles = [
      { x: 185, y: 0, w: 36, h: 170, vy: 52 },
      { x: 335, y: 170, w: 36, h: 190, vy: -60 },
      { x: 470, y: 40, w: 36, h: 165, vy: 46 },
    ];
    const clouds = [
      { x: 120, y: 80, r: 32 },
      { x: 300, y: 60, r: 28 },
      { x: 520, y: 290, r: 36 },
    ];

    let curTime = TIME_LIMIT;
    let curHP = 3;
    let invuln = 0;
    let finished = false;
    let rafId = 0;
    let last = performance.now();

    function onKeyDown(e) {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      keys.add(e.code);
    }
    function onKeyUp(e) {
      keys.delete(e.code);
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    function finish(win) {
      if (finished) return;
      finished = true;
      setStatus(win ? 'won' : 'lost');
      if (win) {
        soundEngine.playLanternRelease();
        onWin({ score: 250 + Math.round(curTime * 6) + curHP * 30 });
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

        if (invuln > 0) invuln -= dt;

        let wx = windRef.current.x;
        let wy = windRef.current.y;
        if (keys.has('ArrowRight') || keys.has('KeyD')) wx += 1;
        if (keys.has('ArrowLeft') || keys.has('KeyA')) wx -= 1;
        if (keys.has('ArrowUp') || keys.has('KeyW')) wy -= 1;
        if (keys.has('ArrowDown') || keys.has('KeyS')) wy += 1;

        // Gentle buoyant upward breeze
        lantern.vx += (wx * 320 - lantern.vx * 2.2) * dt;
        lantern.vy += (wy * 320 - lantern.vy * 2.2) * dt;
        lantern.x = clamp(lantern.x + lantern.vx * dt, lantern.r + 10, W - lantern.r - 10);
        lantern.y = clamp(lantern.y + lantern.vy * dt, lantern.r + 10, H - lantern.r - 10);

        for (const obs of obstacles) {
          obs.y += obs.vy * dt;
          if (obs.y <= 0 || obs.y + obs.h >= H) {
            obs.vy *= -1;
            obs.y = clamp(obs.y, 0, H - obs.h);
          }

          const cx = clamp(lantern.x, obs.x, obs.x + obs.w);
          const cy = clamp(lantern.y, obs.y, obs.y + obs.h);
          if (invuln <= 0 && Math.hypot(lantern.x - cx, lantern.y - cy) < lantern.r - 2) {
            curHP -= 1;
            setIntegrity(curHP);
            invuln = 1.1;
            lantern.vx = -150;
            soundEngine.playPuzzleFail();
            if (curHP <= 0) finish(false);
          }
        }

        if (Math.hypot(lantern.x - goal.x, lantern.y - goal.y) < lantern.r + goal.r - 6) {
          finish(true);
        }
      }

      // Draw sky
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#07142b');
      sky.addColorStop(1, '#1d3154');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // Stars
      ctx.fillStyle = 'rgba(255, 245, 200, 0.7)';
      for (let i = 0; i < 24; i++) {
        ctx.beginPath();
        ctx.arc(((i * 97) % W), ((i * 53) % H), (i % 3 === 0 ? 1.8 : 1.1), 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft clouds
      ctx.fillStyle = 'rgba(130, 175, 220, 0.14)';
      clouds.forEach((c) => {
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.arc(c.x + c.r * 0.7, c.y + 8, c.r * 0.75, 0, Math.PI * 2);
        ctx.fill();
      });

      // Goal beacon ring
      const gg = ctx.createRadialGradient(goal.x, goal.y, 4, goal.x, goal.y, goal.r * 1.8);
      gg.addColorStop(0, 'rgba(77, 225, 255, 0.7)');
      gg.addColorStop(1, 'rgba(77, 225, 255, 0)');
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.r * 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, goal.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⭐', goal.x, goal.y);

      // Obstacles (moving dark wind gates)
      for (const obs of obstacles) {
        ctx.fillStyle = '#3b2447';
        ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
        ctx.strokeStyle = '#ff6b8b';
        ctx.lineWidth = 2;
        ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);
      }

      // Player Lantern
      ctx.save();
      ctx.translate(lantern.x, lantern.y);
      if (invuln > 0 && Math.floor(now / 85) % 2 === 0) ctx.globalAlpha = 0.45;
      const lg = ctx.createRadialGradient(0, 0, 4, 0, 0, 38);
      lg.addColorStop(0, 'rgba(255, 238, 160, 0.85)');
      lg.addColorStop(1, 'rgba(255, 150, 30, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = '28px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🏮', 0, 2);
      ctx.restore();

      if (!finished) {
        rafId = requestAnimationFrame(frame);
      }
    }

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [attempt, onWin]);

  function setWind(x, y) {
    windRef.current = { x, y };
  }

  return (
    <>
      <div className="mg-stats-bar">
        <span className={`mg-chip ${timeLeft <= 10 ? 'warn' : ''}`}>⏱ Time: {timeLeft}s</span>
        <span className={`mg-chip ${integrity === 1 ? 'warn' : ''}`}>🏮 Stability: {integrity} / 3</span>
      </div>
      <div className="mg-canvas-wrap">
        <canvas ref={canvasRef} width={W} height={H} className="mg-canvas" />
      </div>
      <div className="mg-actions-row">
        <button className="btn-ghost" onPointerDown={() => setWind(-1, 0)} onPointerUp={() => setWind(0, 0)} onPointerLeave={() => setWind(0, 0)}>⬅ West Wind</button>
        <button className="btn-ghost" onPointerDown={() => setWind(0, -1)} onPointerUp={() => setWind(0, 0)} onPointerLeave={() => setWind(0, 0)}>⬆ Updraft</button>
        <button className="btn-ghost" onPointerDown={() => setWind(0, 1)} onPointerUp={() => setWind(0, 0)} onPointerLeave={() => setWind(0, 0)}>⬇ Downdraft</button>
        <button className="btn-ghost" onPointerDown={() => setWind(1, 0)} onPointerUp={() => setWind(0, 0)} onPointerLeave={() => setWind(0, 0)}>➡ East Wind</button>
      </div>
      <p style={{ margin: 0, textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-soft)' }}>
        Use <strong>WASD / Arrow Keys</strong> or hold the wind buttons above to guide the lantern to the glowing star portal!
      </p>
      {status === 'lost' && (
        <div className="mg-result-banner lose">
          <strong>The lantern drifted into the storm gates.</strong>
          <button className="btn-primary" onClick={() => setAttempt((a) => a + 1)}>Retry Flight</button>
        </div>
      )}
      {status === 'won' && (
        <div className="mg-result-banner win">
          <strong>The Sky Lantern soared free above the tower! 🏮</strong>
          <button className="btn-primary" onClick={onBack}>Continue Adventure</button>
        </div>
      )}
    </>
  );
}
