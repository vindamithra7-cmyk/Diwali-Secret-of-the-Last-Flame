import React, { useEffect, useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { clamp } from '../utils/math';

const W = 640;
const H = 380;
const TARGET_SPARKS = 14;
const TIME_LIMIT = 35;

export default function FlameCatcher({ onWin, onBack }) {
  const canvasRef = useRef(null);
  const [status, setStatus] = useState('playing'); // playing | won | lost
  const [collected, setCollected] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT);
  const [lives, setLives] = useState(3);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setStatus('playing');
    setCollected(0);
    setTimeLeft(TIME_LIMIT);
    setLives(3);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const keys = new Set();
    let pointerX = null;
    let pointerY = null;

    const player = { x: W / 2, y: H - 56, r: 22 };
    const sparks = [];
    const shadows = [
      { x: 140, y: 120, vx: 115, vy: 82, r: 19 },
      { x: 480, y: 190, vx: -130, vy: 70, r: 19 },
    ];
    let burst = [];

    let sparkCount = 0;
    let remaining = TIME_LIMIT;
    let curLives = 3;
    let invuln = 0;
    let spawnTimer = 0.25;
    let finished = false;
    let rafId = 0;
    let last = performance.now();

    function spawnSpark() {
      const colors = ['#ffe066', '#ff9f1c', '#ffd166', '#fff3b0'];
      sparks.push({
        x: 42 + Math.random() * (W - 84),
        y: 42 + Math.random() * (H - 110),
        r: 12,
        life: 4.5,
        pulse: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    for (let i = 0; i < 4; i++) spawnSpark();

    function onKeyDown(e) {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      keys.add(e.code);
    }
    function onKeyUp(e) {
      keys.delete(e.code);
    }
    function onPointerMove(e) {
      const rect = canvas.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width) * W;
      pointerY = ((e.clientY - rect.top) / rect.height) * H;
    }
    function onPointerLeave() {
      pointerX = null;
      pointerY = null;
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);

    function finish(win) {
      if (finished) return;
      finished = true;
      setStatus(win ? 'won' : 'lost');
      if (win) {
        soundEngine.playPuzzleSuccess();
        onWin({ score: 250 + Math.round(remaining * 8) + curLives * 40 });
      } else {
        soundEngine.playPuzzleFail();
      }
    }

    function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!finished) {
        remaining -= dt;
        if (remaining <= 0) {
          remaining = 0;
          setTimeLeft(0);
          finish(false);
        } else {
          setTimeLeft(Math.ceil(remaining));
        }

        if (invuln > 0) invuln -= dt;

        // Player movement (keyboard or smooth pointer follow)
        let dx = 0;
        let dy = 0;
        if (keys.has('ArrowLeft') || keys.has('KeyA')) dx -= 1;
        if (keys.has('ArrowRight') || keys.has('KeyD')) dx += 1;
        if (keys.has('ArrowUp') || keys.has('KeyW')) dy -= 1;
        if (keys.has('ArrowDown') || keys.has('KeyS')) dy += 1;

        if (dx !== 0 || dy !== 0) {
          const l = Math.hypot(dx, dy);
          player.x += (dx / l) * 300 * dt;
          player.y += (dy / l) * 300 * dt;
        } else if (pointerX !== null && pointerY !== null) {
          player.x += (pointerX - player.x) * Math.min(1, dt * 11);
          player.y += (pointerY - player.y) * Math.min(1, dt * 11);
        }

        player.x = clamp(player.x, player.r + 8, W - player.r - 8);
        player.y = clamp(player.y, player.r + 8, H - player.r - 8);

        // Spawn sparks
        spawnTimer -= dt;
        if (spawnTimer <= 0 && sparks.length < 5) {
          spawnSpark();
          spawnTimer = 0.85;
        }

        // Update sparks & catch check
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.life -= dt;
          s.pulse += dt * 6;
          if (Math.hypot(player.x - s.x, player.y - s.y) < player.r + s.r + 6) {
            sparkCount += 1;
            setCollected(sparkCount);
            soundEngine.playCollect();
            for (let k = 0; k < 10; k++) {
              const a = (Math.PI * 2 * k) / 10;
              burst.push({ x: s.x, y: s.y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, life: 0.45, color: s.color });
            }
            sparks.splice(i, 1);
            if (sparkCount >= TARGET_SPARKS) {
              finish(true);
            }
            continue;
          }
          if (s.life <= 0) sparks.splice(i, 1);
        }

        // Moving dark shadow obstacles
        for (const sh of shadows) {
          sh.x += sh.vx * dt;
          sh.y += sh.vy * dt;
          if (sh.x < sh.r + 12 || sh.x > W - sh.r - 12) sh.vx *= -1;
          if (sh.y < sh.r + 12 || sh.y > H - sh.r - 12) sh.vy *= -1;

          if (invuln <= 0 && Math.hypot(player.x - sh.x, player.y - sh.y) < player.r + sh.r - 4) {
            curLives -= 1;
            setLives(curLives);
            invuln = 1.25;
            soundEngine.playPuzzleFail();
            if (curLives <= 0) {
              finish(false);
            }
          }
        }
      }

      // Burst particles
      for (let i = burst.length - 1; i >= 0; i--) {
        const b = burst[i];
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.life -= dt;
        if (b.life <= 0) burst.splice(i, 1);
      }

      // Draw scene
      const bg = ctx.createRadialGradient(W / 2, H / 2, 30, W / 2, H / 2, W * 0.65);
      bg.addColorStop(0, '#2a1647');
      bg.addColorStop(1, '#0e071d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle golden chamber ring
      ctx.strokeStyle = 'rgba(255, 209, 102, 0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(W / 2, H / 2, 130, 0, Math.PI * 2);
      ctx.stroke();

      // Sparks
      for (const s of sparks) {
        const pr = s.r + Math.sin(s.pulse) * 3;
        const g = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, pr * 2.1);
        g.addColorStop(0, '#fff9d6');
        g.addColorStop(0.5, s.color);
        g.addColorStop(1, 'rgba(255, 160, 20, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x, s.y, pr * 2.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff9e0';
        ctx.beginPath();
        ctx.arc(s.x, s.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dark shadows
      for (const sh of shadows) {
        const sg = ctx.createRadialGradient(sh.x, sh.y, 4, sh.x, sh.y, sh.r * 1.4);
        sg.addColorStop(0, '#120822');
        sg.addColorStop(0.7, '#3d154f');
        sg.addColorStop(1, 'rgba(90, 20, 120, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sh.x, sh.y, sh.r * 1.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ff5c77';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sh.x, sh.y, sh.r * 0.78, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ff7b93';
        ctx.beginPath();
        ctx.arc(sh.x - 5, sh.y - 2, 2.5, 0, Math.PI * 2);
        ctx.arc(sh.x + 5, sh.y - 2, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Player Lantern Collector
      ctx.save();
      ctx.translate(player.x, player.y);
      if (invuln > 0 && Math.floor(now / 90) % 2 === 0) ctx.globalAlpha = 0.45;
      const pg = ctx.createRadialGradient(0, 0, 4, 0, 0, 40);
      pg.addColorStop(0, 'rgba(255, 240, 150, 0.85)');
      pg.addColorStop(1, 'rgba(255, 160, 40, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(0, 0, 40, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ff9d2e';
      ctx.strokeStyle = '#ffe999';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, player.r - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fff9d6';
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🪔', 0, 1);
      ctx.restore();

      // Burst particles
      for (const b of burst) {
        ctx.globalAlpha = Math.max(0, b.life * 2);
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!finished) {
        rafId = requestAnimationFrame(frame);
      }
    }

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [attempt, onWin]);

  return (
    <>
      <div className="mg-stats-bar">
        <span className="mg-chip">✨ Sparks: {collected} / {TARGET_SPARKS}</span>
        <span className={`mg-chip ${timeLeft <= 10 ? 'warn' : ''}`}>⏱ Time: {timeLeft}s</span>
        <span className={`mg-chip ${lives === 1 ? 'warn' : ''}`}>❤️ Shields: {lives}</span>
      </div>
      <div className="mg-canvas-wrap">
        <canvas ref={canvasRef} width={W} height={H} className="mg-canvas" />
      </div>
      <p style={{ textAlign: 'center', margin: 0, fontSize: '0.82rem', color: 'var(--text-soft)' }}>
        Move your diya lantern with <strong>Mouse / Touch</strong> or <strong>WASD / Arrow Keys</strong>. Catch {TARGET_SPARKS} golden sparks and dodge the dark shadows!
      </p>
      {status === 'lost' && (
        <div className="mg-result-banner lose">
          <strong>The chamber shadows blew out your lantern!</strong>
          <div className="mg-actions-row">
            <button className="btn-primary" onClick={() => setAttempt((a) => a + 1)}>Retry Challenge</button>
            <button className="btn-secondary" onClick={onBack}>Back to Street</button>
          </div>
        </div>
      )}
      {status === 'won' && (
        <div className="mg-result-banner win">
          <strong>The First Flame blazes bright! 🔥</strong>
          <button className="btn-primary" onClick={onBack}>Claim the Ember of Hope</button>
        </div>
      )}
    </>
  );
}
