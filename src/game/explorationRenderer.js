import { DIYA_DESIGNS, RANGOLI_DESIGNS } from '../data/collectibles';

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawRangoli(ctx, r, colors, glowStrength, time) {
  ctx.save();
  ctx.translate(r.x, r.y);
  const rot = time * (glowStrength > 0.5 ? 0.14 : 0.02);
  ctx.rotate(rot);

  const alpha = 0.28 + glowStrength * 0.68;
  ctx.globalAlpha = alpha;

  // Outer glow
  if (glowStrength > 0.2) {
    const grad = ctx.createRadialGradient(0, 0, r.radius * 0.1, 0, 0, r.radius * 1.18);
    grad.addColorStop(0, `${colors[1]}55`);
    grad.addColorStop(0.6, `${colors[0]}28`);
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, r.radius * 1.18, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer ring
  ctx.strokeStyle = colors[0];
  ctx.lineWidth = r.hero ? 5 : 3;
  ctx.beginPath();
  ctx.arc(0, 0, r.radius, 0, Math.PI * 2);
  ctx.stroke();

  // Outer petals
  const petals = r.hero ? 12 : 8;
  for (let i = 0; i < petals; i++) {
    const a = (Math.PI * 2 * i) / petals;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.ellipse(r.radius * 0.66, 0, r.radius * 0.25, r.radius * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff5d6';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  // Inner star petals
  for (let i = 0; i < petals; i++) {
    const a = (Math.PI * 2 * i) / petals + Math.PI / petals;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = colors[(i + 1) % colors.length];
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(r.radius * 0.42, -r.radius * 0.1);
    ctx.lineTo(r.radius * 0.54, 0);
    ctx.lineTo(r.radius * 0.42, r.radius * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Center lotus core
  ctx.fillStyle = colors[1];
  ctx.beginPath();
  ctx.arc(0, 0, r.radius * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff8dc';
  ctx.beginPath();
  ctx.arc(0, 0, r.radius * 0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawDiya(ctx, x, y, lit, giant, style, time) {
  const s = giant ? 2.1 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  if (lit) {
    const flicker = Math.sin(time * 9 + x * 0.2) * 0.08 + Math.cos(time * 13 + y * 0.3) * 0.05;
    const glowR = (giant ? 72 : 34) * (1 + flicker * 0.35);
    const g = ctx.createRadialGradient(0, -6, 2, 0, -4, glowR);
    g.addColorStop(0, 'rgba(255, 240, 160, 0.7)');
    g.addColorStop(0.45, 'rgba(255, 160, 42, 0.32)');
    g.addColorStop(1, 'rgba(255, 120, 20, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -4, glowR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(0, 7, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Clay base
  ctx.fillStyle = style.bodyColor;
  ctx.beginPath();
  ctx.moveTo(-12, 0);
  ctx.quadraticCurveTo(0, 13, 12, 0);
  ctx.lineTo(9, -3);
  ctx.lineTo(-9, -3);
  ctx.closePath();
  ctx.fill();

  // Rim
  ctx.fillStyle = style.rimColor;
  ctx.beginPath();
  ctx.ellipse(0, -1, 11.5, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Oil pool
  ctx.fillStyle = '#3b1f0d';
  ctx.beginPath();
  ctx.ellipse(0, -1, 8, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Flame
  if (lit) {
    const sway = Math.sin(time * 11 + x) * 1.4;
    const h = 16 + Math.sin(time * 15 + y) * 1.8;
    ctx.fillStyle = style.flameColor;
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.bezierCurveTo(-7, -8, -5 + sway, -h * 0.72, sway, -h);
    ctx.bezierCurveTo(5 + sway, -h * 0.72, 7, -8, 0, -1);
    ctx.fill();

    ctx.fillStyle = style.innerFlame;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.bezierCurveTo(-3.2, -6, -2 + sway * 0.6, -h * 0.5, sway * 0.5, -h * 0.66);
    ctx.bezierCurveTo(2 + sway * 0.6, -h * 0.5, 3.2, -6, 0, -2);
    ctx.fill();
  }

  ctx.restore();
}

function drawWallOrHouse(ctx, w, level, litAmount, time) {
  if (w.type === 'border') {
    ctx.fillStyle = level.palette.wallFront;
    ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.strokeStyle = `${level.palette.roofTrim}55`;
    ctx.lineWidth = 2;
    ctx.strokeRect(w.x + 2, w.y + 2, w.w - 4, w.h - 4);
    return;
  }

  if (w.type === 'planter') {
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    drawRoundedRect(ctx, w.x + 4, w.y + 8, w.w, w.h, 10);
    ctx.fill();

    ctx.fillStyle = '#5a3242';
    drawRoundedRect(ctx, w.x, w.y, w.w, w.h, 10);
    ctx.fill();
    ctx.strokeStyle = level.palette.roofTrim;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Marigold bush
    const cx = w.x + w.w / 2;
    const cy = w.y + w.h / 2;
    ctx.fillStyle = '#2b6e44';
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(w.w, w.h) * 0.34, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 + Math.sin(time + i) * 0.04;
      ctx.fillStyle = i % 2 === 0 ? '#ff9d2e' : '#ffd166';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 10, cy + Math.sin(a) * 9, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (w.type === 'pillar') {
    // Drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(w.x + 6, w.y + 10, w.w, w.h);

    // Front face
    ctx.fillStyle = level.palette.wallFront;
    ctx.fillRect(w.x, w.y, w.w, w.h);
    // Top cap
    ctx.fillStyle = level.palette.wallTop;
    ctx.fillRect(w.x + 4, w.y + 4, w.w - 8, w.h - 14);
    ctx.strokeStyle = level.palette.roofTrim;
    ctx.lineWidth = 2;
    ctx.strokeRect(w.x + 2, w.y + 2, w.w - 4, w.h - 4);
    return;
  }

  // House / Stall (2.5D top-down)
  const frontH = 26;
  ctx.fillStyle = 'rgba(0,0,0,0.46)';
  drawRoundedRect(ctx, w.x + 8, w.y + 12, w.w, w.h, 12);
  ctx.fill();

  // Front facade wall
  ctx.fillStyle = level.palette.wallFront;
  drawRoundedRect(ctx, w.x, w.y + w.h - frontH - 6, w.w, frontH + 6, 8);
  ctx.fill();

  // Roof top
  ctx.fillStyle = w.roofColor || level.palette.wallTop;
  drawRoundedRect(ctx, w.x, w.y, w.w, w.h - frontH + 4, 12);
  ctx.fill();

  // Decorative roof border
  ctx.strokeStyle = level.palette.roofTrim;
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, w.x + 6, w.y + 6, w.w - 12, w.h - frontH - 8, 8);
  ctx.stroke();

  // Inner roof ornament & district-specific architectural crown
  const roofCenterX = w.x + w.w / 2;
  const roofCenterY = w.y + (w.h - frontH) * 0.5;
  if (level.id === 4) {
    // Festive striped market canopy awning along front edge
    const stripes = Math.max(6, Math.floor(w.w / 24));
    const sw = w.w / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#f59f00' : '#d6336c';
      ctx.fillRect(w.x + i * sw, w.y + w.h - frontH - 12, sw, 14);
      ctx.beginPath();
      ctx.arc(w.x + i * sw + sw / 2, w.y + w.h - frontH + 2, sw / 2, 0, Math.PI);
      ctx.fill();
    }
  } else if (level.id === 2 || level.id === 5) {
    // Royal lotus roof dome medallion
    const domeR = Math.min(28, (w.h - frontH) * 0.28);
    const dg = ctx.createRadialGradient(roofCenterX - 6, roofCenterY - 6, 3, roofCenterX, roofCenterY, domeR);
    dg.addColorStop(0, '#ffe399');
    dg.addColorStop(0.55, level.palette.roofTrim);
    dg.addColorStop(1, level.palette.wallFront);
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(roofCenterX, roofCenterY, domeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 240, 190, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else {
    // Ridge lines for street houses
    ctx.strokeStyle = 'rgba(255,220,140,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w.x + 24, roofCenterY);
    ctx.lineTo(w.x + w.w - 24, roofCenterY);
    ctx.stroke();
  }

  // Full row of twinkling mini diyas lining the front roof ledge
  const ledgeY = w.y + w.h - frontH - 2;
  const diyaStep = Math.max(36, Math.floor(w.w / 6));
  for (let lx = w.x + 16; lx <= w.x + w.w - 14; lx += diyaStep) {
    const f = 0.8 + Math.sin(time * 9 + lx * 0.2) * 0.2;
    const glowR = (litAmount > 0.5 ? 16 : 11) * f;
    const lg = ctx.createRadialGradient(lx, ledgeY, 1, lx, ledgeY, glowR);
    lg.addColorStop(0, 'rgba(255, 240, 160, 0.92)');
    lg.addColorStop(1, 'rgba(255, 140, 30, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(lx, ledgeY, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff5be';
    ctx.beginPath();
    ctx.arc(lx, ledgeY, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Warm glowing arched jharokha windows on facade (soft amber at night, blazing gold when lit)
  const winCount = w.w > 220 ? 3 : 2;
  const gap = w.w / (winCount + 1);
  for (let i = 1; i <= winCount; i++) {
    const wx = w.x + gap * i;
    const wy = w.y + w.h - frontH + 2;
    const wf = 0.86 + Math.sin(time * 3.8 + wx + i) * 0.14;
    const winAlpha = litAmount > 0.5 ? 0.96 : 0.62 * wf;
    ctx.fillStyle = litAmount > 0.5 ? '#ffe794' : '#f5a93d';
    ctx.globalAlpha = winAlpha;
    ctx.beginPath();
    ctx.moveTo(wx - 10, wy + 15);
    ctx.lineTo(wx - 10, wy + 6);
    ctx.quadraticCurveTo(wx - 10, wy - 2, wx, wy - 4);
    ctx.quadraticCurveTo(wx + 10, wy - 2, wx + 10, wy + 6);
    ctx.lineTo(wx + 10, wy + 15);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    const wg = ctx.createRadialGradient(wx, wy + 7, 2, wx, wy + 7, litAmount > 0.5 ? 34 : 24);
    wg.addColorStop(0, `rgba(255, 210, 90, ${litAmount > 0.5 ? 0.58 : 0.3})`);
    wg.addColorStop(1, 'rgba(255, 160, 40, 0)');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(wx, wy + 7, litAmount > 0.5 ? 34 : 24, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle roof label
  if (w.label) {
    ctx.fillStyle = 'rgba(255, 244, 214, 0.8)';
    ctx.font = '700 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(w.label, w.x + w.w / 2, w.y + 24);
  }
}

function drawGarland(ctx, g, time) {
  const segs = 14;
  const dx = g.x2 - g.x1;
  const dy = g.y2 - g.y1;
  const len = Math.hypot(dx, dy);
  const sag = Math.min(26, len * 0.1);

  ctx.strokeStyle = '#3b6b35';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = g.x1 + dx * t;
    const sway = Math.sin(time * 2.2 + g.x1 * 0.02 + t * Math.PI) * 1.6;
    const y = g.y1 + dy * t + Math.sin(t * Math.PI) * sag + sway;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const x = g.x1 + dx * t;
    const sway = Math.sin(time * 2.2 + g.x1 * 0.02 + t * Math.PI) * 1.6;
    const y = g.y1 + dy * t + Math.sin(t * Math.PI) * sag + sway;
    ctx.fillStyle = i % 2 === 0 ? '#ff981a' : '#ffd447';
    ctx.beginPath();
    ctx.arc(x, y + 3, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDoor(ctx, door, isOpen, time) {
  if (isOpen) {
    // Open golden doorway shimmer
    ctx.save();
    ctx.fillStyle = 'rgba(255, 209, 102, 0.22)';
    ctx.fillRect(door.x, door.y, door.w, door.h);
    ctx.strokeStyle = 'rgba(255, 224, 130, 0.75)';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.strokeRect(door.x, door.y, door.w, door.h);
    ctx.restore();
    return;
  }

  ctx.save();
  ctx.fillStyle = '#471d38';
  ctx.fillRect(door.x, door.y, door.w, door.h);
  ctx.strokeStyle = '#ff9d2e';
  ctx.lineWidth = 3;
  ctx.strokeRect(door.x, door.y, door.w, door.h);

  // Pulsing seal icon
  const pulse = 0.8 + Math.sin(time * 4) * 0.2;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('🔒', door.x + door.w / 2, door.y + door.h / 2);
  ctx.restore();
}

function drawInteractable(ctx, item, state, time, isNearest) {
  const { isDone, isLocked } = state;
  const bob = Math.sin(time * 3.5 + item.x * 0.05) * 4;

  ctx.save();
  ctx.translate(item.x, item.y);

  // Crisp spinning targeting reticle under nearest interactable
  if (isNearest) {
    ctx.save();
    ctx.rotate(time * 1.4);
    ctx.strokeStyle = '#ffe999';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, (item.type === 'minigame' ? 50 : 34), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Pulse beacon ring
  if (!isDone) {
    const ringR = (item.type === 'minigame' ? 42 : 28) + Math.sin(time * 4 + item.y) * 5;
    ctx.strokeStyle = isLocked ? 'rgba(255, 110, 120, 0.4)' : isNearest ? 'rgba(255, 232, 120, 0.95)' : 'rgba(255, 200, 90, 0.52)';
    ctx.lineWidth = isNearest ? 3 : 2;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (item.type === 'symbol') {
    if (isDone) {
      ctx.globalAlpha = 0.45;
    }
    const g = ctx.createRadialGradient(0, bob, 4, 0, bob, 32);
    g.addColorStop(0, 'rgba(255, 224, 110, 0.72)');
    g.addColorStop(1, 'rgba(255, 140, 30, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, bob, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2d184d';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, bob, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe999';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.icon || '✦', 0, bob + 1);
  } else if (item.type === 'npc') {
    // NPC ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 14, 15, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Robe
    ctx.fillStyle = item.color || '#e6a23c';
    ctx.beginPath();
    ctx.ellipse(0, 3, 13, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head
    ctx.fillStyle = '#e8b68c';
    ctx.beginPath();
    ctx.arc(0, -13, 10, 0, Math.PI * 2);
    ctx.fill();

    // Turban / dupatta
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(0, -17, 10.5, Math.PI, 0);
    ctx.fill();

    // Speech dot indicator
    ctx.fillStyle = '#fff8dc';
    ctx.beginPath();
    ctx.arc(14, -24 + bob * 0.5, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b1d0a';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('...', 14, -24 + bob * 0.5);
  } else if (item.type === 'secret') {
    if (isDone) ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#753f24';
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, -16, -12 + bob * 0.3, 32, 24, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isDone ? '✓' : '💎', 0, bob * 0.3);
  } else if (item.type === 'bonus_lantern') {
    if (isDone) ctx.globalAlpha = 0.35;
    const g = ctx.createRadialGradient(0, bob, 2, 0, bob, 30);
    g.addColorStop(0, 'rgba(77, 225, 255, 0.72)');
    g.addColorStop(1, 'rgba(77, 225, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, bob, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isDone ? '✓' : '🏮', 0, bob);
  } else if (item.type === 'clue') {
    ctx.fillStyle = '#3d2c59';
    ctx.strokeStyle = '#c8a9ff';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, -14, -14, 28, 28, 6);
    ctx.fill();
    ctx.stroke();
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('📜', 0, 1);
  } else if (item.type === 'minigame') {
    const g = ctx.createRadialGradient(0, 0, 8, 0, 0, 48);
    if (isDone) {
      g.addColorStop(0, 'rgba(65, 226, 150, 0.5)');
      g.addColorStop(1, 'rgba(65, 226, 150, 0)');
    } else if (isLocked) {
      g.addColorStop(0, 'rgba(255, 92, 119, 0.35)');
      g.addColorStop(1, 'rgba(255, 92, 119, 0)');
    } else {
      g.addColorStop(0, 'rgba(255, 210, 90, 0.65)');
      g.addColorStop(1, 'rgba(255, 130, 30, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.fill();

    // Floating shrine icon badge
    ctx.fillStyle = isDone ? '#145a3d' : isLocked ? '#4a1d2c' : '#4a2159';
    ctx.strokeStyle = isDone ? '#41e296' : isLocked ? '#ff5c77' : '#ffd166';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, -10 + bob * 0.45, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const iconMap = {
      flame_catcher: '🔥',
      colour_memory: '🎨',
      colour_memory_final: '🌈',
      rangoli_rotation: '🪷',
      sacred_path: '✨',
      mirror_magic: '🪞',
      mirror_magic_final: '🔦',
      wind_master: '🌬️',
      lantern_flight: '🏮',
      sweet_shop_rush: '🍬',
      decoration_designer: '🌼',
      flower_catch: '🧺',
      treasure_altar: '🪔',
      flame_protection: '👑',
    };
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isDone ? '✓' : isLocked ? '🔒' : iconMap[item.minigameId] || '★', 0, -9 + bob * 0.45);
  }

  // Name tag above NPCs/shrines so the player sprite never covers it
  if (isNearest || item.type === 'minigame' || item.type === 'npc') {
    ctx.font = '700 11px Segoe UI, sans-serif';
    const label = isDone && item.type === 'minigame' ? `${item.name} ✓` : item.name;
    const tw = ctx.measureText(label).width + 14;
    const labelY = item.type === 'npc' ? -56 : item.type === 'minigame' ? -54 : -44;
    ctx.fillStyle = 'rgba(15, 9, 30, 0.88)';
    drawRoundedRect(ctx, -tw / 2, labelY, tw, 20, 10);
    ctx.fill();
    ctx.strokeStyle = isDone ? '#41e296' : 'rgba(255, 209, 102, 0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = isDone ? '#baffdf' : '#ffe999';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, labelY + 10);
  }

  ctx.restore();
}

function drawPlayer(ctx, player, time) {
  ctx.save();
  ctx.translate(player.x, player.y);

  // Player aura glow (rich layered hand lantern light)
  const aura = ctx.createRadialGradient(0, -10, 8, 0, -4, 118);
  aura.addColorStop(0, 'rgba(255, 236, 156, 0.44)');
  aura.addColorStop(0.45, 'rgba(255, 168, 48, 0.2)');
  aura.addColorStop(1, 'rgba(255, 140, 30, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -4, 118, 0, Math.PI * 2);
  ctx.fill();

  // Ground shadow
  const shadowScale = 1 - Math.min(0.4, player.z / 70);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 14 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  const walkBob = player.moving ? Math.abs(Math.sin(time * 12)) * 4 : Math.sin(time * 3) * 1.5;
  ctx.translate(0, -player.z - walkBob);

  // Trailing festive dupatta/scarf
  const scarfX = -player.facingX * 14 + Math.sin(time * 8) * 3;
  const scarfY = -player.facingY * 6;
  ctx.fillStyle = '#ff6b35';
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.quadraticCurveTo(scarfX * 0.6, scarfY + 4, scarfX, scarfY + 12);
  ctx.lineTo(scarfX * 0.7 - 4, scarfY + 2);
  ctx.closePath();
  ctx.fill();

  // Kurta body
  ctx.fillStyle = '#f29f24';
  ctx.strokeStyle = '#ffe594';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 2, 12, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = '#f2c197';
  ctx.beginPath();
  ctx.arc(0, -12, 9.5, 0, Math.PI * 2);
  ctx.fill();

  // Hair / festive headband
  ctx.fillStyle = '#291528';
  ctx.beginPath();
  ctx.arc(0, -15, 9.8, Math.PI * 0.92, Math.PI * 2.08);
  ctx.fill();

  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -14, 9.4, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();

  // Eyes facing direction
  const ex = player.facingX * 2.2;
  const ey = -11 + player.facingY * 1.2;
  ctx.fillStyle = '#1f0d1b';
  ctx.beginPath();
  ctx.arc(-3.2 + ex, ey, 1.4, 0, Math.PI * 2);
  ctx.arc(3.2 + ex, ey, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Small handheld glowing diya lantern
  const lx = player.facingX * 14 + (player.facingX === 0 ? 11 : 0);
  const ly = -2 + player.facingY * 6;
  ctx.fillStyle = '#ffd95a';
  ctx.beginPath();
  ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff9d6';
  ctx.beginPath();
  ctx.arc(lx, ly, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTara(ctx, tara, time, cityRestored, progressRatio) {
  const glowBoost = 1 + progressRatio * 0.5 + (cityRestored ? 0.6 : 0);

  // Sparkle trail
  tara.trail.forEach((p, idx) => {
    const a = (idx / tara.trail.length) * 0.55;
    ctx.fillStyle = `rgba(255, 228, 125, ${a})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 1.8 + (idx / tara.trail.length) * 2.8, 0, Math.PI * 2);
    ctx.fill();
  });

  // Subtle guiding spark line toward current objective if pointing
  if (tara.hintTarget) {
    const dx = tara.hintTarget.x - tara.x;
    const dy = tara.hintTarget.y - tara.y;
    const d = Math.hypot(dx, dy);
    if (d > 60) {
      const nx = dx / d;
      const ny = dy / d;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 232, 130, 0.42)';
      ctx.setLineDash([4, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(tara.x + nx * 16, tara.y + ny * 16);
      ctx.lineTo(tara.x + nx * Math.min(82, d - 16), tara.y + ny * Math.min(82, d - 16));
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.save();
  ctx.translate(tara.x, tara.y);

  // Halo
  const r = 24 * glowBoost;
  const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r);
  g.addColorStop(0, 'rgba(255, 250, 200, 0.95)');
  g.addColorStop(0.4, cityRestored ? 'rgba(130, 240, 255, 0.55)' : 'rgba(255, 200, 68, 0.55)');
  g.addColorStop(1, 'rgba(255, 160, 40, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Fluttering double iridescent wings (Tara upgrade)
  const flap = Math.sin(time * 26) * 0.55;
  ctx.fillStyle = 'rgba(185, 245, 255, 0.62)';
  ctx.save();
  ctx.rotate(-0.9 - flap * 0.65);
  ctx.beginPath();
  ctx.ellipse(-7, 3, 6.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.rotate(0.9 + flap * 0.65);
  ctx.beginPath();
  ctx.ellipse(7, 3, 6.5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = 'rgba(255, 252, 220, 0.9)';
  ctx.save();
  ctx.rotate(-0.45 + flap);
  ctx.beginPath();
  ctx.ellipse(-9, -3, 9, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.rotate(0.45 - flap);
  ctx.beginPath();
  ctx.ellipse(9, -3, 9, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Firefly core
  ctx.fillStyle = '#fff9d6';
  ctx.beginPath();
  ctx.arc(0, 0, cityRestored ? 6.5 : 5.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function renderExploration(ctx, width, height, state) {
  const {
    level,
    player,
    tara,
    camera,
    time,
    particles,
    fireworks,
    save,
    nearestInteractableId,
    levelCompleted,
    openedDoors,
  } = state;

  const diyaStyle = DIYA_DESIGNS.find((d) => d.id === save.settings.diyaStyle) || DIYA_DESIGNS[0];
  const cityLit = Boolean(levelCompleted || save.cityRestored);
  const progressRatio = Math.min(1, (save.treasures.length + Object.keys(save.completedLevels).length) / 9);
  const litAmount = cityLit ? 1 : 0.25 + progressRatio * 0.25;

  // Base background
  ctx.fillStyle = level.palette.bg;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.translate(-camera.x, -camera.y);

  // World ground base
  ctx.fillStyle = level.palette.ground;
  ctx.fillRect(0, 0, level.worldWidth, level.worldHeight);

  // Decorative district-specific floor texture & inlays
  const tile = 72;
  ctx.strokeStyle =
    level.id === 3
      ? 'rgba(130, 220, 255, 0.08)'
      : level.id === 2
        ? 'rgba(255, 165, 220, 0.07)'
        : 'rgba(255, 224, 150, 0.05)';
  ctx.lineWidth = 1;
  for (let x = 0; x < level.worldWidth; x += tile) {
    for (let y = 0; y < level.worldHeight; y += tile) {
      if ((Math.floor(x / tile) + Math.floor(y / tile)) % 2 === 0) {
        ctx.fillStyle = level.palette.groundAlt;
        ctx.fillRect(x, y, tile, tile);
      }
      ctx.strokeRect(x, y, tile, tile);
      // Subtle diamond marble inlay in Palace & Temple
      if ((level.id === 2 || level.id === 5) && (Math.floor(x / tile) + Math.floor(y / tile)) % 3 === 0) {
        ctx.fillStyle = level.id === 5 ? 'rgba(255, 209, 102, 0.07)' : 'rgba(244, 120, 195, 0.06)';
        ctx.beginPath();
        ctx.moveTo(x + tile / 2, y + 18);
        ctx.lineTo(x + tile - 18, y + tile / 2);
        ctx.lineTo(x + tile / 2, y + tile - 18);
        ctx.lineTo(x + 18, y + tile / 2);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  // Sky Tower starlight constellations beneath terrace
  if (level.id === 3) {
    ctx.fillStyle = 'rgba(180, 240, 255, 0.25)';
    for (let i = 0; i < 40; i++) {
      const sx = (i * 173) % level.worldWidth;
      const sy = (i * 131) % level.worldHeight;
      const pulse = 1.4 + Math.sin(time * 2.5 + i) * 0.9;
      ctx.beginPath();
      ctx.arc(sx, sy, pulse, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Pathways
  (level.paths || []).forEach((p) => {
    ctx.fillStyle = level.palette.path;
    drawRoundedRect(ctx, p.x, p.y, p.w, p.h, 14);
    ctx.fill();
    ctx.strokeStyle = `${level.palette.pathBorder}${cityLit ? 'bb' : '55'}`;
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Floor rangolis
  (level.rangolis || []).forEach((r) => {
    const design =
      RANGOLI_DESIGNS.find((d) => d.id === (cityLit ? save.settings.rangoliStyle : r.style)) ||
      RANGOLI_DESIGNS[0];
    drawRangoli(ctx, r, design.colors, cityLit ? 1 : 0.28, time);
  });

  // Ambient diyas
  (level.diyas || []).forEach((d) => {
    const isLit = d.lit || cityLit || (Math.hypot(player.x - d.x, player.y - d.y) < 135 && !d.giant);
    drawDiya(ctx, d.x, d.y, isLit, d.giant, diyaStyle, time);
  });

  // Walls and houses
  (level.walls || []).forEach((w) => {
    drawWallOrHouse(ctx, w, level, litAmount, time);
  });

  // Marigold garlands
  (level.garlands || []).forEach((g) => {
    drawGarland(ctx, g, time);
  });

  // Locked / Open doors
  (level.doors || []).forEach((door) => {
    const isOpen = openedDoors.includes(door.id) || cityLit;
    drawDoor(ctx, door, isOpen, time);
  });

  // Interactable objects
  (level.interactables || []).forEach((item) => {
    const itemState = state.getInteractableState(item);
    drawInteractable(ctx, item, itemState, time, item.id === nearestInteractableId);
  });

  // Player & Tara
  drawPlayer(ctx, player, time);
  drawTara(ctx, tara, time, save.cityRestored, progressRatio);

  // Floating golden petals / particles
  particles.forEach((p) => {
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Fireworks in restored mode
  fireworks.forEach((fw) => {
    fw.sparks.forEach((sp) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.fillStyle = fw.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  });

  ctx.restore();

  // Warm atmospheric twilight veil (softens dramatically once restored)
  const veilAlpha = cityLit ? level.palette.litAmbient : level.palette.ambientDarkness;
  if (veilAlpha > 0.02) {
    ctx.save();
    const px = player.x - camera.x;
    const py = player.y - camera.y;
    const veil = ctx.createRadialGradient(px, py, 95, px, py, Math.max(width, height) * 0.72);
    veil.addColorStop(0, 'rgba(18, 10, 34, 0)');
    veil.addColorStop(0.55, `rgba(18, 10, 34, ${(veilAlpha * 0.48).toFixed(3)})`);
    veil.addColorStop(1, `rgba(10, 6, 22, ${veilAlpha.toFixed(3)})`);
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // Golden warmth vignette when lit
  if (cityLit) {
    ctx.save();
    const warm = ctx.createRadialGradient(width / 2, height / 2, width * 0.25, width / 2, height / 2, width * 0.75);
    warm.addColorStop(0, 'rgba(255, 200, 80, 0.04)');
    warm.addColorStop(1, 'rgba(255, 145, 35, 0.14)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}
