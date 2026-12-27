import { clamp, dist, lerp, resolveCircleRect } from '../utils/math';

export function createInitialPlayer(level) {
  return {
    x: level.spawn.x,
    y: level.spawn.y,
    z: 0,
    vz: 0,
    vx: 0,
    vy: 0,
    radius: 17,
    facingX: 1,
    facingY: 0,
    moving: false,
    stepTimer: 0,
  };
}

export function createInitialTara(level) {
  return {
    x: level.spawn.x - 36,
    y: level.spawn.y - 26,
    trail: [],
    hintTarget: null,
    hintTimer: 0,
  };
}

export function createInitialParticles(level, count = 42) {
  const colors = ['#ffd966', '#ff9f1c', '#ff85c0', '#ffeeb3', '#70e1ff'];
  const list = [];
  for (let i = 0; i < count; i++) {
    list.push({
      x: Math.random() * level.worldWidth,
      y: Math.random() * level.worldHeight,
      vx: (Math.random() - 0.5) * 14,
      vy: -6 - Math.random() * 14,
      size: 1.5 + Math.random() * 2.8,
      alpha: 0.25 + Math.random() * 0.55,
      color: colors[i % colors.length],
    });
  }
  return list;
}

export function updateExplorationStep({
  dt,
  time,
  level,
  player,
  tara,
  camera,
  keys,
  openedDoors,
  particles,
  fireworks,
  viewportW,
  viewportH,
  cityLit,
  onStepSound,
}) {
  // Movement input
  let ix = 0;
  let iy = 0;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) ix -= 1;
  if (keys.has('ArrowRight') || keys.has('KeyD')) ix += 1;
  if (keys.has('ArrowUp') || keys.has('KeyW')) iy -= 1;
  if (keys.has('ArrowDown') || keys.has('KeyS')) iy += 1;

  if (ix !== 0 || iy !== 0) {
    const len = Math.hypot(ix, iy);
    ix /= len;
    iy /= len;
    player.facingX = ix;
    player.facingY = iy;
    player.moving = true;
  } else {
    player.moving = false;
  }

  const speed = 235;
  player.vx = lerp(player.vx, ix * speed, Math.min(1, dt * 14));
  player.vy = lerp(player.vy, iy * speed, Math.min(1, dt * 14));

  player.x += player.vx * dt;
  player.y += player.vy * dt;

  // Jump physics (Space)
  if (player.z > 0 || player.vz > 0) {
    player.z += player.vz * dt;
    player.vz -= 680 * dt;
    if (player.z <= 0) {
      player.z = 0;
      player.vz = 0;
    }
  }

  // Footstep sound cadence
  if (player.moving && player.z === 0) {
    player.stepTimer -= dt;
    if (player.stepTimer <= 0) {
      player.stepTimer = 0.28;
      if (onStepSound) onStepSound();
    }
  }

  // Collisions against walls
  for (const w of level.walls || []) {
    const res = resolveCircleRect(player.x, player.y, player.radius, w);
    if (res.hit) {
      player.x = res.x;
      player.y = res.y;
    }
  }

  // Collisions against closed doors
  for (const door of level.doors || []) {
    if (!openedDoors.includes(door.id) && !cityLit) {
      const res = resolveCircleRect(player.x, player.y, player.radius, door);
      if (res.hit) {
        player.x = res.x;
        player.y = res.y;
      }
    }
  }

  // Clamp to world
  player.x = clamp(player.x, 56, level.worldWidth - 56);
  player.y = clamp(player.y, 56, level.worldHeight - 56);

  // Smooth camera following player
  const targetCamX = clamp(player.x - viewportW / 2, 0, Math.max(0, level.worldWidth - viewportW));
  const targetCamY = clamp(player.y - viewportH / 2, 0, Math.max(0, level.worldHeight - viewportH));
  if (level.worldWidth < viewportW) {
    camera.x = (level.worldWidth - viewportW) / 2;
  } else {
    camera.x = lerp(camera.x, targetCamX, Math.min(1, dt * 7));
  }
  if (level.worldHeight < viewportH) {
    camera.y = (level.worldHeight - viewportH) / 2;
  } else {
    camera.y = lerp(camera.y, targetCamY, Math.min(1, dt * 7));
  }

  // Tara companion gentle orbiting follow
  const hoverOffsetX = -player.facingX * 32 + Math.cos(time * 2.2) * 18;
  const hoverOffsetY = -player.facingY * 22 - 22 + Math.sin(time * 3.1) * 12;
  let tx = player.x + hoverOffsetX;
  let ty = player.y + hoverOffsetY;
  if (tara.hintTarget && tara.hintTimer > 0) {
    tara.hintTimer -= dt;
    const dx = tara.hintTarget.x - player.x;
    const dy = tara.hintTarget.y - player.y;
    const d = Math.hypot(dx, dy);
    if (d > 20) {
      tx = player.x + (dx / d) * Math.min(72, d * 0.6);
      ty = player.y + (dy / d) * Math.min(72, d * 0.6);
    }
    if (tara.hintTimer <= 0) {
      tara.hintTarget = null;
    }
  }
  tara.x = lerp(tara.x, tx, Math.min(1, dt * 4.2));
  tara.y = lerp(tara.y, ty, Math.min(1, dt * 4.2));
  tara.trail.push({ x: tara.x, y: tara.y });
  if (tara.trail.length > 14) tara.trail.shift();

  // Floating particles
  for (const p of particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.y < 10) {
      p.y = level.worldHeight - 10;
      p.x = Math.random() * level.worldWidth;
    }
    if (p.x < 10) p.x = level.worldWidth - 10;
    if (p.x > level.worldWidth - 10) p.x = 10;
  }

  // Fireworks updates when level is illuminated
  if (cityLit && Math.random() < dt * 1.1 && fireworks.length < 5) {
    const palette = ['#ffd166', '#ff85c0', '#4de1ff', '#ff9d2e', '#9dff9e'];
    const cx = clamp(camera.x + Math.random() * viewportW, 120, level.worldWidth - 120);
    const cy = clamp(camera.y + Math.random() * viewportH * 0.75, 100, level.worldHeight - 140);
    const color = palette[Math.floor(Math.random() * palette.length)];
    const sparks = [];
    for (let i = 0; i < 20; i++) {
      const a = (Math.PI * 2 * i) / 20;
      const spd = 45 + Math.random() * 85;
      sparks.push({ x: cx, y: cy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 1, size: 2 + Math.random() * 2 });
    }
    fireworks.push({ color, sparks });
  }

  for (let i = fireworks.length - 1; i >= 0; i--) {
    const fw = fireworks[i];
    let alive = false;
    for (const sp of fw.sparks) {
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 32 * dt;
      sp.life -= dt * 0.9;
      if (sp.life > 0) alive = true;
    }
    if (!alive) fireworks.splice(i, 1);
  }
}

export function findNearestInteractable(level, player) {
  let best = null;
  let bestDist = Infinity;
  for (const item of level.interactables || []) {
    const d = dist(player.x, player.y, item.x, item.y);
    if (d <= (item.radius || 52) + player.radius && d < bestDist) {
      bestDist = d;
      best = item;
    }
  }
  return best;
}
