import React, { useEffect, useRef } from 'react';
import { soundEngine } from '../audio/soundEngine';
import { computeCompletionPercent } from '../utils/storage';

export default function VictoryScreen({ save, onExploreRestored, onReturnTitle }) {
  const canvasRef = useRef(null);
  const pct = computeCompletionPercent(save);

  useEffect(() => {
    soundEngine.playVictory();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    function onResize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', onResize);

    const fireworks = [];
    const lanterns = Array.from({ length: 24 }).map((_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      speed: 22 + Math.random() * 28,
      size: 6 + (i % 4) * 3,
      phase: Math.random() * Math.PI * 2,
    }));
    const palette = ['#ffd166', '#ff85c0', '#4de1ff', '#ff9d2e', '#9dff9e', '#fff3b8'];

    let fwTimer = 0.2;
    let t = 0;
    let last = performance.now();
    let rafId = 0;

    function launchFirework() {
      const cx = 80 + Math.random() * (w - 160);
      const cy = 60 + Math.random() * (h * 0.55);
      const color = palette[Math.floor(Math.random() * palette.length)];
      const sparks = [];
      for (let i = 0; i < 32; i++) {
        const a = (Math.PI * 2 * i) / 32;
        const spd = 65 + Math.random() * 140;
        sparks.push({ x: cx, y: cy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 1, size: 2 + Math.random() * 2.5 });
      }
      fireworks.push({ color, sparks });
      soundEngine.playFirework();
    }

    function loop(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;

      const bg = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, Math.max(w, h) * 0.72);
      bg.addColorStop(0, '#4a2346');
      bg.addColorStop(0.55, '#241240');
      bg.addColorStop(1, '#0e071f');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Rising sky lanterns
      lanterns.forEach((l) => {
        l.y -= l.speed * dt;
        l.x += Math.sin(t * 1.4 + l.phase) * 18 * dt;
        if (l.y < -30) {
          l.y = h + 20;
          l.x = Math.random() * w;
        }
        const g = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.size * 2.8);
        g.addColorStop(0, 'rgba(255, 228, 140, 0.8)');
        g.addColorStop(1, 'rgba(255, 140, 30, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.size * 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffc14d';
        ctx.fillRect(l.x - l.size * 0.45, l.y - l.size * 0.6, l.size * 0.9, l.size * 1.15);
      });

      // Fireworks
      fwTimer -= dt;
      if (fwTimer <= 0 && fireworks.length < 6) {
        launchFirework();
        fwTimer = 0.65 + Math.random() * 0.65;
      }

      for (let i = fireworks.length - 1; i >= 0; i--) {
        const fw = fireworks[i];
        let alive = false;
        fw.sparks.forEach((sp) => {
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vy += 58 * dt;
          sp.life -= dt * 0.7;
          if (sp.life > 0) {
            alive = true;
            ctx.globalAlpha = Math.max(0, sp.life);
            ctx.fillStyle = fw.color;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
            ctx.fill();
          }
        });
        ctx.globalAlpha = 1;
        if (!alive) fireworks.splice(i, 1);
      }

      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const totalStars = Object.values(save.completedLevels).reduce((sum, l) => sum + (l.stars || 0), 0);

  return (
    <div className="victory-screen">
      <canvas ref={canvasRef} className="victory-canvas" />
      <div className="victory-card slide-up">
        <div className="victory-badge">👑🪔🧚</div>
        <h1 className="victory-title">THE LAST FLAME HAS BEEN RESTORED!</h1>
        <p className="victory-subtitle">
          You didn’t just light a city. You awakened its magic.
        </p>

        <div className="victory-stats">
          <div className="victory-stat">
            <strong>{save.totalScore}</strong>
            <span>Total Score</span>
          </div>
          <div className="victory-stat">
            <strong>{totalStars} / 15 ★</strong>
            <span>Stars Earned</span>
          </div>
          <div className="victory-stat">
            <strong>{save.treasures.length} / 4</strong>
            <span>Treasures</span>
          </div>
          <div className="victory-stat">
            <strong>{pct}%</strong>
            <span>Completion</span>
          </div>
        </div>

        <p style={{ margin: '0 0 22px', fontSize: '0.88rem', color: 'var(--gold-bright)' }}>
          ✨ Tara now shines as a radiant star! Every street, palace, tower, bazaar, and temple glows with fireworks and lanterns.
        </p>

        <div className="mg-actions-row">
          <button
            className="btn-primary"
            onClick={() => {
              soundEngine.playClick();
              onExploreRestored();
            }}
          >
            🎆 Explore Restored City
          </button>
          <button
            className="btn-secondary"
            onClick={() => {
              soundEngine.playClick();
              onReturnTitle();
            }}
          >
            🏠 Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
