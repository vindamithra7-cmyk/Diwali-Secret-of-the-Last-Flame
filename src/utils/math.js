export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function dist(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? '0' : ''}${rem}`;
}

export function circleIntersectsRect(cx, cy, r, rect) {
  const closestX = clamp(cx, rect.x, rect.x + rect.w);
  const closestY = clamp(cy, rect.y, rect.y + rect.h);
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < r * r;
}

export function resolveCircleRect(cx, cy, r, rect) {
  const closestX = clamp(cx, rect.x, rect.x + rect.w);
  const closestY = clamp(cy, rect.y, rect.y + rect.h);
  let dx = cx - closestX;
  let dy = cy - closestY;
  const dSq = dx * dx + dy * dy;

  if (dSq >= r * r) {
    return { x: cx, y: cy, hit: false };
  }

  if (dSq > 0.0001) {
    const d = Math.sqrt(dSq);
    const push = r - d;
    return {
      x: cx + (dx / d) * push,
      y: cy + (dy / d) * push,
      hit: true,
    };
  }

  // Center is inside rectangle: push out via nearest edge
  const left = cx - rect.x;
  const right = rect.x + rect.w - cx;
  const top = cy - rect.y;
  const bottom = rect.y + rect.h - cy;
  const minEdge = Math.min(left, right, top, bottom);
  if (minEdge === left) return { x: rect.x - r, y: cy, hit: true };
  if (minEdge === right) return { x: rect.x + rect.w + r, y: cy, hit: true };
  if (minEdge === top) return { x: cx, y: rect.y - r, hit: true };
  return { x: cx, y: rect.y + rect.h + r, hit: true };
}
