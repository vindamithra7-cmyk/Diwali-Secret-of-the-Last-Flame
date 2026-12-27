import React, { useMemo, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

const DIRS = [
  { dx: 1, dy: 0 }, // 0: right
  { dx: 0, dy: 1 }, // 1: down
  { dx: -1, dy: 0 }, // 2: left
  { dx: 0, dy: -1 }, // 3: up
];

const PUZZLES = {
  level3: {
    size: 5,
    maxMoves: 12,
    source: { x: 0, y: 2, dir: 0 },
    walls: ['3,2', '0,4', '1,0'],
    targets: ['2,1', '4,3'],
    initialMirrors: {
      '2,2': '\\', // needs '/'
      '2,0': '\\', // needs '/'
      '4,0': '/', // needs '\'
    },
  },
  final: {
    size: 6,
    maxMoves: 14,
    source: { x: 0, y: 1, dir: 0 },
    walls: ['4,1', '1,3', '2,5', '0,4'],
    targets: ['1,1', '5,1', '4,0'],
    initialMirrors: {
      '3,1': '/', // needs '\'
      '3,3': '/', // needs '\'
      '5,3': '\\', // needs '/'
      '5,0': '/', // needs '\'
    },
  },
};

function reflect(dir, mirrorType) {
  if (mirrorType === '/') {
    if (dir === 0) return 3;
    if (dir === 1) return 2;
    if (dir === 2) return 1;
    return 0;
  }
  // '\'
  if (dir === 0) return 1;
  if (dir === 1) return 0;
  if (dir === 2) return 3;
  return 2;
}

function traceBeam(puzzle, mirrors) {
  const segments = [];
  const litTargets = new Set();
  const visited = new Set();
  let x = puzzle.source.x;
  let y = puzzle.source.y;
  let dir = puzzle.source.dir;

  for (let step = 0; step < 64; step++) {
    const key = `${x},${y}`;
    const stateKey = `${x},${y},${dir}`;
    if (visited.has(stateKey)) break;
    visited.add(stateKey);

    if (puzzle.targets.includes(key)) {
      litTargets.add(key);
    }

    const nx = x + DIRS[dir].dx;
    const ny = y + DIRS[dir].dy;
    if (nx < 0 || ny < 0 || nx >= puzzle.size || ny >= puzzle.size) {
      break;
    }

    const nextKey = `${nx},${ny}`;
    if (puzzle.walls.includes(nextKey)) {
      break;
    }

    segments.push({ x1: x, y1: y, x2: nx, y2: ny });
    x = nx;
    y = ny;

    if (puzzle.targets.includes(nextKey)) {
      litTargets.add(nextKey);
    }

    if (mirrors[nextKey]) {
      dir = reflect(dir, mirrors[nextKey]);
    }
  }

  return { segments, litTargets };
}

export default function MirrorMagic({ variant = 'level3', onWin, onBack }) {
  const puzzle = PUZZLES[variant] || PUZZLES.level3;
  const [mirrors, setMirrors] = useState({ ...puzzle.initialMirrors });
  const [moves, setMoves] = useState(0);
  const [status, setStatus] = useState('playing'); // playing | won | lost

  const { segments, litTargets } = useMemo(() => traceBeam(puzzle, mirrors), [puzzle, mirrors]);
  const allLit = litTargets.size === puzzle.targets.length;

  function toggleMirror(key) {
    if (status !== 'playing' || !mirrors[key]) return;
    soundEngine.playClick();
    const next = { ...mirrors, [key]: mirrors[key] === '/' ? '\\' : '/' };
    const nextMoves = moves + 1;
    setMirrors(next);
    setMoves(nextMoves);

    const check = traceBeam(puzzle, next);
    if (check.litTargets.size === puzzle.targets.length) {
      soundEngine.playPuzzleSuccess();
      setStatus('won');
      onWin({ score: 260 + Math.max(0, puzzle.maxMoves - nextMoves) * 18 });
    } else if (nextMoves >= puzzle.maxMoves) {
      soundEngine.playPuzzleFail();
      setStatus('lost');
    }
  }

  function reset() {
    setMirrors({ ...puzzle.initialMirrors });
    setMoves(0);
    setStatus('playing');
  }

  const cellPx = puzzle.size === 6 ? 56 : 62;
  const totalPx = puzzle.size * cellPx;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      <div className="mg-stats-bar">
        <span className="mg-chip">🏮 Lanterns Lit: {litTargets.size} / {puzzle.targets.length}</span>
        <span className={`mg-chip ${puzzle.maxMoves - moves <= 3 ? 'warn' : ''}`}>
          Moves: {moves} / {puzzle.maxMoves}
        </span>
      </div>
      <p style={{ margin: 0, textAlign: 'center', fontSize: '0.84rem', color: 'var(--text-soft)' }}>
        Click the angled mirrors (<code>/</code> or <code>\</code>) to bounce the golden light beam through every trapped lantern!
      </p>

      <div
        style={{
          position: 'relative',
          width: totalPx,
          height: totalPx,
          maxWidth: '100%',
          borderRadius: 16,
          background: '#0b1526',
          border: '1.5px solid rgba(77,225,255,0.45)',
          overflow: 'hidden',
        }}
      >
        <svg viewBox={`0 0 ${totalPx} ${totalPx}`} style={{ width: '100%', height: '100%', display: 'block' }}>
          {/* Grid cells */}
          {Array.from({ length: puzzle.size * puzzle.size }).map((_, i) => {
            const x = i % puzzle.size;
            const y = Math.floor(i / puzzle.size);
            const key = `${x},${y}`;
            const isWall = puzzle.walls.includes(key);
            const isSource = puzzle.source.x === x && puzzle.source.y === y;
            const isTarget = puzzle.targets.includes(key);
            const isLit = litTargets.has(key);
            const mType = mirrors[key];

            return (
              <g
                key={key}
                onClick={() => toggleMirror(key)}
                style={{ cursor: mType && status === 'playing' ? 'pointer' : 'default' }}
              >
                <rect
                  x={x * cellPx + 2}
                  y={y * cellPx + 2}
                  width={cellPx - 4}
                  height={cellPx - 4}
                  rx="8"
                  fill={
                    isWall
                      ? '#1f293d'
                      : isLit
                        ? 'rgba(255, 209, 102, 0.28)'
                        : mType
                          ? 'rgba(42, 76, 118, 0.72)'
                          : 'rgba(24, 42, 68, 0.52)'
                  }
                  stroke={
                    isLit
                      ? '#ffd166'
                      : mType
                        ? '#4de1ff'
                        : 'rgba(130, 190, 240, 0.18)'
                  }
                  strokeWidth={mType || isLit ? 2 : 1}
                />
                {isWall && (
                  <text x={x * cellPx + cellPx / 2} y={y * cellPx + cellPx / 2 + 6} textAnchor="middle" fontSize="18">
                    🧱
                  </text>
                )}
                {isSource && (
                  <text x={x * cellPx + cellPx / 2} y={y * cellPx + cellPx / 2 + 7} textAnchor="middle" fontSize="22">
                    ☀️
                  </text>
                )}
                {isTarget && (
                  <text x={x * cellPx + cellPx / 2} y={y * cellPx + cellPx / 2 + 7} textAnchor="middle" fontSize="22">
                    {isLit ? '🏮' : '🕯️'}
                  </text>
                )}
                {mType && (
                  <line
                    x1={x * cellPx + 14}
                    y1={y * cellPx + (mType === '/' ? cellPx - 14 : 14)}
                    x2={x * cellPx + cellPx - 14}
                    y2={y * cellPx + (mType === '/' ? 14 : cellPx - 14)}
                    stroke="#8cf1ff"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                )}
              </g>
            );
          })}

          {/* Simulated Light Beam */}
          {segments.map((seg, idx) => (
            <line
              key={idx}
              x1={seg.x1 * cellPx + cellPx / 2}
              y1={seg.y1 * cellPx + cellPx / 2}
              x2={seg.x2 * cellPx + cellPx / 2}
              y2={seg.y2 * cellPx + cellPx / 2}
              stroke="#ffe066"
              strokeWidth="5"
              strokeLinecap="round"
              opacity="0.9"
              style={{ pointerEvents: 'none', filter: 'drop-shadow(0 0 8px #ff9d2e)' }}
            />
          ))}
        </svg>
      </div>

      <div className="mg-actions-row">
        <button className="btn-ghost" onClick={reset}>↻ Reset Mirrors</button>
      </div>

      {status === 'lost' && (
        <div className="mg-result-banner lose">
          <strong>Out of mirror turns! Reset and try a cleaner beam path.</strong>
          <button className="btn-primary" onClick={reset}>Retry Puzzle</button>
        </div>
      )}

      {(status === 'won' || allLit) && (
        <div className="mg-result-banner win">
          <strong>Every lantern glows in the golden beam! 🔦</strong>
          <button className="btn-primary" onClick={onBack}>Continue Adventure</button>
        </div>
      )}
    </div>
  );
}
