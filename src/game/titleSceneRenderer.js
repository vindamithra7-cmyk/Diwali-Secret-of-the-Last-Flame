// Cinematic multi-layer illustrated Diwali palace scene for the Title Screen

export function createTitleSceneState(w, h) {
  const stars = Array.from({ length: 130 }).map(() => ({
    x: Math.random(),
    y: Math.random() * 0.56,
    r: 0.6 + Math.random() * 1.9,
    phase: Math.random() * Math.PI * 2,
    speed: 1.2 + Math.random() * 2.4,
    tint: Math.random() > 0.7 ? '#ffe9b8' : Math.random() > 0.4 ? '#d9e8ff' : '#ffffff',
  }));

  const skyLanterns = Array.from({ length: 24 }).map((_, i) => ({
    x: Math.random() * w,
    y: Math.random() * h * 0.78,
    speed: 12 + Math.random() * 24,
    size: 7 + (i % 5) * 2.6,
    depth: 0.45 + (i % 4) * 0.18,
    swayOffset: Math.random() * Math.PI * 2,
    hue: i % 3 === 0 ? '#ffd166' : i % 3 === 1 ? '#ff9e3d' : '#ff758f',
  }));

  const embers = Array.from({ length: 58 }).map(() => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vy: 18 + Math.random() * 44,
    vx: (Math.random() - 0.5) * 22,
    r: 1 + Math.random() * 2.8,
    alpha: 0.35 + Math.random() * 0.6,
    phase: Math.random() * Math.PI * 2,
    color: Math.random() > 0.35 ? '#ffd466' : Math.random() > 0.5 ? '#ff922b' : '#fff6c2',
  }));

  const clouds = Array.from({ length: 6 }).map((_, i) => ({
    x: (i / 6) * w,
    y: h * (0.14 + (i % 3) * 0.11),
    rx: 130 + (i % 3) * 65,
    ry: 24 + (i % 2) * 14,
    speed: 6 + (i % 3) * 4,
  }));

  return {
    t: 0,
    stars,
    skyLanterns,
    embers,
    clouds,
    fireworks: [],
    fwTimer: 0.4,
    taraTrail: [],
    dustBursts: [],
    parallaxX: 0,
    parallaxY: 0,
    targetPX: 0,
    targetPY: 0,
  };
}

function drawOnionDome(ctx, cx, baseY, rx, height, fill, rim, finialColor) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(cx - rx, baseY);
  ctx.bezierCurveTo(cx - rx * 1.28, baseY - height * 0.44, cx - rx * 0.38, baseY - height * 0.78, cx, baseY - height);
  ctx.bezierCurveTo(cx + rx * 0.38, baseY - height * 0.78, cx + rx * 1.28, baseY - height * 0.44, cx + rx, baseY);
  ctx.closePath();
  ctx.fill();

  if (rim) {
    ctx.strokeStyle = rim;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Golden kalash spire
  if (finialColor) {
    const tipY = baseY - height;
    ctx.strokeStyle = finialColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, tipY + 2);
    ctx.lineTo(cx, tipY - height * 0.28);
    ctx.stroke();
    ctx.fillStyle = finialColor;
    ctx.beginPath();
    ctx.arc(cx, tipY - height * 0.08, Math.max(2.5, rx * 0.14), 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, tipY - height * 0.2, Math.max(1.8, rx * 0.09), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawArchedWindow(ctx, x, y, w, h, litStrength, t, seed) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y + h);
  ctx.lineTo(x - w / 2, y + h * 0.38);
  ctx.quadraticCurveTo(x - w / 2, y, x, y - h * 0.16);
  ctx.quadraticCurveTo(x + w / 2, y, x + w / 2, y + h * 0.38);
  ctx.lineTo(x + w / 2, y + h);
  ctx.closePath();

  const flicker = 0.85 + Math.sin(t * 3.1 + seed) * 0.12 + Math.cos(t * 5.2 + seed * 1.7) * 0.06;
  const g = ctx.createLinearGradient(x, y - h * 0.1, x, y + h);
  g.addColorStop(0, `rgba(255, 240, 175, ${litStrength * flicker})`);
  g.addColorStop(0.6, `rgba(255, 165, 52, ${litStrength * flicker * 0.92})`);
  g.addColorStop(1, `rgba(180, 74, 24, ${litStrength * 0.8})`);
  ctx.fillStyle = g;
  ctx.fill();

  if (litStrength > 0.5) {
    const aura = ctx.createRadialGradient(x, y + h * 0.5, 1, x, y + h * 0.5, w * 1.5);
    aura.addColorStop(0, `rgba(255, 200, 82, ${0.24 * flicker})`);
    aura.addColorStop(1, 'rgba(255, 140, 30, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y + h * 0.5, w * 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMiniDiya(ctx, x, y, scale, t, seed) {
  const flicker = 0.85 + Math.sin(t * 8 + seed) * 0.15;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const g = ctx.createRadialGradient(0, -3, 0.5, 0, -3, 14 * flicker);
  g.addColorStop(0, 'rgba(255, 244, 175, 0.85)');
  g.addColorStop(0.45, 'rgba(255, 155, 38, 0.35)');
  g.addColorStop(1, 'rgba(255, 120, 20, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -3, 14 * flicker, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#c45b22';
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.quadraticCurveTo(0, 3.5, 4, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffe999';
  ctx.beginPath();
  ctx.ellipse(0, -3.2, 1.8 * flicker, 3.2 * flicker, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHangingLantern(ctx, x, y, size, ropeLen, t, seed, color1, color2) {
  const sway = Math.sin(t * 1.25 + seed) * 0.085;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);

  // Brass chain / cord
  ctx.strokeStyle = 'rgba(235, 185, 85, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, ropeLen);
  ctx.stroke();

  ctx.translate(0, ropeLen);

  // Warm ambient glow
  const glow = ctx.createRadialGradient(0, size * 0.7, 2, 0, size * 0.7, size * 2.8);
  glow.addColorStop(0, 'rgba(255, 232, 142, 0.55)');
  glow.addColorStop(0.42, `${color1}44`);
  glow.addColorStop(1, 'rgba(255, 130, 30, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, size * 0.7, size * 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Top cap
  ctx.fillStyle = '#d49a2a';
  ctx.beginPath();
  ctx.moveTo(-size * 0.38, 0);
  ctx.lineTo(0, -size * 0.34);
  ctx.lineTo(size * 0.38, 0);
  ctx.closePath();
  ctx.fill();

  // Hexagonal silk lantern body
  const bg = ctx.createLinearGradient(-size * 0.6, 0, size * 0.6, size * 1.2);
  bg.addColorStop(0, color2);
  bg.addColorStop(0.5, '#fff0b3');
  bg.addColorStop(1, color1);
  ctx.fillStyle = bg;
  ctx.strokeStyle = '#d99a26';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-size * 0.42, 0);
  ctx.lineTo(size * 0.42, 0);
  ctx.lineTo(size * 0.62, size * 0.62);
  ctx.lineTo(size * 0.42, size * 1.25);
  ctx.lineTo(-size * 0.42, size * 1.25);
  ctx.lineTo(-size * 0.62, size * 0.62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Decorative brass ribs
  ctx.strokeStyle = 'rgba(130, 62, 14, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-size * 0.18, 0);
  ctx.quadraticCurveTo(-size * 0.3, size * 0.62, -size * 0.18, size * 1.25);
  ctx.moveTo(size * 0.18, 0);
  ctx.quadraticCurveTo(size * 0.3, size * 0.62, size * 0.18, size * 1.25);
  ctx.stroke();

  // Bottom tassel
  ctx.fillStyle = '#d49a2a';
  ctx.fillRect(-size * 0.25, size * 1.25, size * 0.5, 4);
  ctx.strokeStyle = color1;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, size * 1.28 + 4);
  ctx.lineTo(Math.sin(t * 2.2 + seed) * 3, size * 1.28 + 20);
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(Math.sin(t * 2.2 + seed) * 3, size * 1.28 + 21, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawMarigoldToran(ctx, x1, y1, x2, y2, sag, t, seed) {
  const count = Math.max(10, Math.floor(Math.hypot(x2 - x1, y2 - y1) / 22));
  ctx.save();
  // Vine string
  ctx.strokeStyle = '#2d5c2b';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i <= count; i++) {
    const u = i / count;
    const x = x1 + (x2 - x1) * u;
    const sway = Math.sin(t * 1.4 + seed + u * Math.PI) * 3;
    const y = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * sag + sway;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Mango leaves + marigolds
  for (let i = 1; i < count; i++) {
    const u = i / count;
    const x = x1 + (x2 - x1) * u;
    const sway = Math.sin(t * 1.4 + seed + u * Math.PI) * 3;
    const y = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * sag + sway;

    if (i % 2 === 0) {
      ctx.fillStyle = '#2d6e35';
      ctx.beginPath();
      ctx.ellipse(x, y + 11, 4.5, 10, Math.sin(t * 1.6 + i) * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    const color = i % 3 === 0 ? '#ff7d1a' : i % 3 === 1 ? '#ffb703' : '#ffe066';
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y + 3, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 248, 210, 0.55)';
    ctx.beginPath();
    ctx.arc(x - 1.5, y + 1.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawGroundRangoli(ctx, cx, cy, rx, ry, t) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / rx);
  ctx.rotate(t * 0.05);

  const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, rx * 1.15);
  glow.addColorStop(0, 'rgba(255, 210, 100, 0.36)');
  glow.addColorStop(0.55, 'rgba(244, 81, 168, 0.22)');
  glow.addColorStop(1, 'rgba(255, 120, 30, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, rx * 1.15, 0, Math.PI * 2);
  ctx.fill();

  const colors = ['#ff7b29', '#ffd166', '#f451a8', '#9b5de5', '#4de1ff'];
  const petals = 16;
  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / petals);
    ctx.fillStyle = colors[i % colors.length];
    ctx.globalAlpha = 0.68;
    ctx.beginPath();
    ctx.ellipse(rx * 0.72, 0, rx * 0.22, rx * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 245, 210, 0.6)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((Math.PI * 2 * i) / petals + Math.PI / petals);
    ctx.fillStyle = colors[(i + 2) % colors.length];
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(rx * 0.44, -rx * 0.075);
    ctx.lineTo(rx * 0.56, 0);
    ctx.lineTo(rx * 0.44, rx * 0.075);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = '#ffe58a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawRoyalDiyaHero(ctx, cx, cy, scale, t) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const pulse = 1 + Math.sin(t * 3.6) * 0.07;

  // Volumetric light rays fanning upward
  ctx.save();
  ctx.globalAlpha = 0.12 + Math.sin(t * 2.1) * 0.04;
  for (let i = -3; i <= 3; i++) {
    ctx.save();
    ctx.translate(0, -34);
    ctx.rotate(i * 0.24 + Math.sin(t * 0.9 + i) * 0.03);
    const rg = ctx.createLinearGradient(0, 0, 0, -240);
    rg.addColorStop(0, '#ffe999');
    rg.addColorStop(1, 'rgba(255, 210, 90, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(-34, -240);
    ctx.lineTo(34, -240);
    ctx.lineTo(8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Layered warm radiant halos
  const halo1 = ctx.createRadialGradient(0, -38, 10, 0, -26, 210 * pulse);
  halo1.addColorStop(0, 'rgba(255, 246, 180, 0.72)');
  halo1.addColorStop(0.28, 'rgba(255, 178, 52, 0.36)');
  halo1.addColorStop(0.62, 'rgba(244, 96, 62, 0.14)');
  halo1.addColorStop(1, 'rgba(255, 110, 20, 0)');
  ctx.fillStyle = halo1;
  ctx.beginPath();
  ctx.arc(0, -26, 210 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Ornate brass lotus pedestal base
  const pedGrad = ctx.createLinearGradient(-84, 24, 84, 58);
  pedGrad.addColorStop(0, '#6b3b12');
  pedGrad.addColorStop(0.5, '#f2b84b');
  pedGrad.addColorStop(1, '#5d310e');
  ctx.fillStyle = pedGrad;
  ctx.beginPath();
  ctx.ellipse(0, 44, 86, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c48324';
  ctx.beginPath();
  ctx.ellipse(0, 32, 62, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Lotus petals cradling the diya
  for (let i = -4; i <= 4; i++) {
    ctx.save();
    ctx.translate(i * 13, 24 + Math.abs(i) * 1.6);
    ctx.rotate(i * 0.18);
    ctx.fillStyle = i % 2 === 0 ? '#e6a030' : '#ffcf5c';
    ctx.strokeStyle = '#6b3510';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Sculpted Royal Diya bowl
  const bowlGrad = ctx.createLinearGradient(-64, -4, 64, 34);
  bowlGrad.addColorStop(0, '#7a2b14');
  bowlGrad.addColorStop(0.28, '#d96926');
  bowlGrad.addColorStop(0.52, '#f7a440');
  bowlGrad.addColorStop(0.76, '#b84b1d');
  bowlGrad.addColorStop(1, '#5c1f0e');
  ctx.fillStyle = bowlGrad;
  ctx.beginPath();
  ctx.moveTo(-64, -2);
  ctx.quadraticCurveTo(0, 56, 64, -2);
  ctx.lineTo(50, -10);
  ctx.lineTo(-50, -10);
  ctx.closePath();
  ctx.fill();

  // Gold filigree rim band
  ctx.strokeStyle = '#ffe07d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-58, 4);
  ctx.quadraticCurveTo(0, 34, 58, 4);
  ctx.stroke();

  // Decorative dots along bowl
  for (let i = -3; i <= 3; i++) {
    ctx.fillStyle = '#ffe999';
    ctx.beginPath();
    ctx.arc(i * 15, 16 + (9 - i * i) * 0.9, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Top rim
  ctx.fillStyle = '#ffcb52';
  ctx.beginPath();
  ctx.ellipse(0, -6, 60, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3b1b0a';
  ctx.beginPath();
  ctx.ellipse(0, -6, 46, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shimmering oil sheen
  ctx.fillStyle = 'rgba(255, 200, 90, 0.34)';
  ctx.beginPath();
  ctx.ellipse(0, -4, 34, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Multi-layered animated Sacred Flame
  const sway = Math.sin(t * 4.8) * 5 + Math.cos(t * 7.3) * 2;
  const fh = 84 + Math.sin(t * 7.1) * 7;

  // Outer deep crimson-saffron tongue
  const fgOuter = ctx.createLinearGradient(0, -8, 0, -fh - 10);
  fgOuter.addColorStop(0, '#ff5900');
  fgOuter.addColorStop(0.45, '#ff9d1c');
  fgOuter.addColorStop(1, '#ffe066');
  ctx.fillStyle = fgOuter;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.bezierCurveTo(-30, -34, -22 + sway, -fh * 0.72, sway, -fh);
  ctx.bezierCurveTo(22 + sway, -fh * 0.72, 30, -34, 0, -6);
  ctx.fill();

  // Middle bright gold flame
  ctx.fillStyle = '#ffd95a';
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.bezierCurveTo(-19, -28, -14 + sway * 0.75, -fh * 0.65, sway * 0.72, -fh * 0.84);
  ctx.bezierCurveTo(14 + sway * 0.75, -fh * 0.65, 19, -28, 0, -8);
  ctx.fill();

  // Inner incandescent white core
  ctx.fillStyle = '#fffdf0';
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.bezierCurveTo(-10, -22, -7 + sway * 0.45, -fh * 0.48, sway * 0.4, -fh * 0.6);
  ctx.bezierCurveTo(7 + sway * 0.45, -fh * 0.48, 10, -22, 0, -10);
  ctx.fill();

  ctx.restore();
}

function drawTaraHero(ctx, x, y, t, trail) {
  // Golden ribbon sparkle trail
  for (let i = 0; i < trail.length; i++) {
    const p = trail[i];
    const ratio = i / trail.length;
    ctx.save();
    ctx.globalAlpha = ratio * 0.72;
    const tg = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, 4 + ratio * 6);
    tg.addColorStop(0, '#fff8c4');
    tg.addColorStop(1, 'rgba(255, 180, 40, 0)');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4 + ratio * 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(x, y);

  // Outer radiant fairy halo
  const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, 56);
  halo.addColorStop(0, 'rgba(255, 250, 200, 0.92)');
  halo.addColorStop(0.32, 'rgba(255, 210, 78, 0.55)');
  halo.addColorStop(0.68, 'rgba(130, 232, 255, 0.22)');
  halo.addColorStop(1, 'rgba(255, 160, 40, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fill();

  const flap = Math.sin(t * 26) * 0.52;

  // Back lower delicate wings (iridescent cyan-gold)
  ctx.fillStyle = 'rgba(180, 245, 255, 0.65)';
  ctx.save();
  ctx.rotate(-0.9 - flap * 0.7);
  ctx.beginPath();
  ctx.ellipse(-11, 5, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.rotate(0.9 + flap * 0.7);
  ctx.beginPath();
  ctx.ellipse(11, 5, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Main upper fluttering wings
  const wingGradL = ctx.createRadialGradient(-12, -5, 1, -12, -5, 18);
  wingGradL.addColorStop(0, 'rgba(255, 255, 235, 0.95)');
  wingGradL.addColorStop(1, 'rgba(255, 218, 128, 0.45)');
  ctx.fillStyle = wingGradL;
  ctx.save();
  ctx.rotate(-0.35 + flap);
  ctx.beginPath();
  ctx.ellipse(-14, -4, 15, 7, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = wingGradL;
  ctx.save();
  ctx.rotate(0.35 - flap);
  ctx.beginPath();
  ctx.ellipse(14, -4, 15, 7, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Cute antennae
  ctx.strokeStyle = '#ffe594';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-3, -8);
  ctx.quadraticCurveTo(-7, -17, -10, -19);
  ctx.moveTo(3, -8);
  ctx.quadraticCurveTo(7, -17, 10, -19);
  ctx.stroke();
  ctx.fillStyle = '#fff5b8';
  ctx.beginPath();
  ctx.arc(-10, -19, 2.2, 0, Math.PI * 2);
  ctx.arc(10, -19, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Glowing golden body
  const bodyG = ctx.createRadialGradient(-2, -2, 1, 0, 2, 12);
  bodyG.addColorStop(0, '#ffffff');
  bodyG.addColorStop(0.55, '#ffe173');
  bodyG.addColorStop(1, '#ff9d2e');
  ctx.fillStyle = bodyG;
  ctx.beginPath();
  ctx.ellipse(0, 1, 9.5, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive cute eyes & rosy smile
  ctx.fillStyle = '#2d1424';
  ctx.beginPath();
  ctx.arc(-3.5, -1, 1.8, 0, Math.PI * 2);
  ctx.arc(3.5, -1, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-4.1, -1.6, 0.7, 0, Math.PI * 2);
  ctx.arc(2.9, -1.6, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#733010';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 1.6, 2.8, 0.15, Math.PI - 0.15);
  ctx.stroke();

  ctx.restore();
}

function drawPalaceLayer(ctx, w, h, horizonY, px, t) {
  ctx.save();
  ctx.translate(px * -16, 0);

  const cx = w * 0.5;
  const palaceW = Math.min(w * 0.92, 1180);
  const left = cx - palaceW / 2;

  // Main rear silhouette mass
  const wallGrad = ctx.createLinearGradient(0, horizonY - 210, 0, horizonY);
  wallGrad.addColorStop(0, '#2a123e');
  wallGrad.addColorStop(0.65, '#1d0c30');
  wallGrad.addColorStop(1, '#120722');
  ctx.fillStyle = wallGrad;

  // Left & Right side wing palaces
  const wingW = palaceW * 0.25;
  ctx.fillRect(left, horizonY - 102, wingW, 102);
  ctx.fillRect(left + palaceW - wingW, horizonY - 102, wingW, 102);

  // Connecting mid galleries
  ctx.fillRect(left + wingW - 10, horizonY - 94, palaceW - wingW * 2 + 20, 94);

  // Grand center keep (scaled proportionally to frame cleanly below the menu)
  const centerW = palaceW * 0.34;
  ctx.fillRect(cx - centerW / 2, horizonY - 122, centerW, 122);
  ctx.fillRect(cx - centerW * 0.34, horizonY - 154, centerW * 0.68, 36);

  // Golden rim trim along parapets
  ctx.strokeStyle = 'rgba(255, 200, 92, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(left, horizonY - 102);
  ctx.lineTo(left + wingW, horizonY - 102);
  ctx.moveTo(left + palaceW - wingW, horizonY - 102);
  ctx.lineTo(left + palaceW, horizonY - 102);
  ctx.moveTo(cx - centerW / 2, horizonY - 122);
  ctx.lineTo(cx + centerW / 2, horizonY - 122);
  ctx.stroke();

  // Ornate Onion Domes & Kalash Spires
  drawOnionDome(ctx, cx, horizonY - 153, 50, 62, '#2d1444', 'rgba(255, 206, 98, 0.5)', '#ffd466');
  drawOnionDome(ctx, cx - centerW * 0.36, horizonY - 122, 26, 36, '#27113b', 'rgba(255, 198, 86, 0.42)', '#ffc44d');
  drawOnionDome(ctx, cx + centerW * 0.36, horizonY - 122, 26, 36, '#27113b', 'rgba(255, 198, 86, 0.42)', '#ffc44d');

  // Side wing domes & chhatris
  drawOnionDome(ctx, left + wingW * 0.5, horizonY - 102, 32, 44, '#241038', 'rgba(255, 198, 86, 0.38)', '#ffd166');
  drawOnionDome(ctx, left + palaceW - wingW * 0.5, horizonY - 102, 32, 44, '#241038', 'rgba(255, 198, 86, 0.38)', '#ffd166');
  drawOnionDome(ctx, left + wingW * 0.16, horizonY - 102, 16, 24, '#241038', 'rgba(255, 188, 82, 0.32)', '#ffbf47');
  drawOnionDome(ctx, left + palaceW - wingW * 0.16, horizonY - 102, 16, 24, '#241038', 'rgba(255, 188, 82, 0.32)', '#ffbf47');

  // Glowing arched palace windows (lower & upper galleries)
  const winCount = 15;
  for (let i = 0; i < winCount; i++) {
    const wx = left + 42 + ((palaceW - 84) * i) / (winCount - 1);
    const inCenter = Math.abs(wx - cx) < centerW * 0.48;
    const inWing = wx < left + wingW - 14 || wx > left + palaceW - wingW + 14;
    if (inCenter) {
      drawArchedWindow(ctx, wx, horizonY - 104, 14, 24, 0.92, t, i * 1.3);
      drawArchedWindow(ctx, wx, horizonY - 60, 15, 32, 0.95, t, i * 2.1);
    } else if (inWing) {
      drawArchedWindow(ctx, wx, horizonY - 86, 13, 22, 0.85, t, i * 1.7);
      drawArchedWindow(ctx, wx, horizonY - 48, 14, 26, 0.88, t, i * 2.4);
    } else {
      drawArchedWindow(ctx, wx, horizonY - 58, 13, 26, 0.82, t, i * 1.9);
    }
  }

  // Grand central illuminated royal gateway arch
  drawArchedWindow(ctx, cx, horizonY - 72, 56, 72, 0.96, t, 4.2);

  // Hundreds of warm twinkling diyas lining every terrace & parapet
  const diyaCols = Math.min(48, Math.floor(palaceW / 24));
  for (let i = 0; i <= diyaCols; i++) {
    const dx = left + (palaceW * i) / diyaCols;
    drawMiniDiya(ctx, dx, horizonY - 4, 0.95, t, i * 0.7);
    if (Math.abs(dx - cx) < centerW * 0.49) {
      drawMiniDiya(ctx, dx, horizonY - 122, 0.78, t, i * 1.1);
    } else if (dx < left + wingW || dx > left + palaceW - wingW) {
      drawMiniDiya(ctx, dx, horizonY - 102, 0.78, t, i * 1.3);
    } else {
      drawMiniDiya(ctx, dx, horizonY - 94, 0.74, t, i * 1.5);
    }
  }

  ctx.restore();
}

export function renderTitleScene(ctx, w, h, dt, s) {
  s.t += dt;
  const t = s.t;

  // Smooth mouse parallax damping
  s.parallaxX += (s.targetPX - s.parallaxX) * Math.min(1, dt * 3.5);
  s.parallaxY += (s.targetPY - s.parallaxY) * Math.min(1, dt * 3.5);

  const horizonY = h * 0.72;

  // 1. Rich twilight-to-saffron horizon night sky
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, '#070518');
  sky.addColorStop(0.32, '#160d35');
  sky.addColorStop(0.68, '#361448');
  sky.addColorStop(0.92, '#692544');
  sky.addColorStop(1, '#a64334');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Subtle magenta-violet celestial aura behind center title
  const nebula = ctx.createRadialGradient(w * 0.5, h * 0.28, 20, w * 0.5, h * 0.34, Math.max(w, h) * 0.46);
  nebula.addColorStop(0, 'rgba(255, 160, 75, 0.16)');
  nebula.addColorStop(0.5, 'rgba(155, 70, 195, 0.1)');
  nebula.addColorStop(1, 'rgba(15, 8, 34, 0)');
  ctx.fillStyle = nebula;
  ctx.fillRect(0, 0, w, horizonY);

  // 2. Twinkling stars
  for (const st of s.stars) {
    const a = 0.28 + Math.sin(t * st.speed + st.phase) * 0.4 + 0.22;
    ctx.globalAlpha = Math.max(0.1, Math.min(1, a));
    ctx.fillStyle = st.tint;
    ctx.beginPath();
    ctx.arc(st.x * w + s.parallaxX * -4, st.y * h + s.parallaxY * -3, st.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 3. Luminous royal moon with soft halo (upper right)
  const moonX = w * 0.8 + s.parallaxX * -6;
  const moonY = h * 0.17 + s.parallaxY * -4;
  const moonHalo = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 110);
  moonHalo.addColorStop(0, 'rgba(255, 245, 205, 0.45)');
  moonHalo.addColorStop(0.45, 'rgba(255, 210, 130, 0.14)');
  moonHalo.addColorStop(1, 'rgba(255, 180, 90, 0)');
  ctx.fillStyle = moonHalo;
  ctx.beginPath();
  ctx.arc(moonX, moonY, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff5cf';
  ctx.beginPath();
  ctx.arc(moonX, moonY, Math.min(34, w * 0.036), 0, Math.PI * 2);
  ctx.fill();

  // 4. Drifting misty night clouds
  ctx.fillStyle = 'rgba(130, 68, 128, 0.13)';
  for (const c of s.clouds) {
    c.x += c.speed * dt;
    if (c.x - c.rx > w) c.x = -c.rx;
    ctx.beginPath();
    ctx.ellipse(c.x + s.parallaxX * -8, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Distant blooming fireworks behind the palace
  s.fwTimer -= dt;
  if (s.fwTimer <= 0 && s.fireworks.length < 4) {
    const colors = ['#ffd166', '#ff85c0', '#4de1ff', '#ff9d2e', '#fff3b0'];
    const cx = w * (0.14 + Math.random() * 0.72);
    const cy = h * (0.14 + Math.random() * 0.28);
    const col = colors[Math.floor(Math.random() * colors.length)];
    const sparks = [];
    for (let i = 0; i < 28; i++) {
      const a = (Math.PI * 2 * i) / 28;
      const spd = 42 + Math.random() * 98;
      sparks.push({ x: cx, y: cy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 1, r: 1.5 + Math.random() * 2.2 });
    }
    s.fireworks.push({ color: col, sparks, cx, cy });
    s.fwTimer = 1.2 + Math.random() * 1.4;
  }

  for (let i = s.fireworks.length - 1; i >= 0; i--) {
    const fw = s.fireworks[i];
    let alive = false;
    for (const sp of fw.sparks) {
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 42 * dt;
      sp.vx *= 0.985;
      sp.life -= dt * 0.58;
      if (sp.life > 0) {
        alive = true;
        ctx.globalAlpha = sp.life * 0.9;
        ctx.fillStyle = fw.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    if (!alive) s.fireworks.splice(i, 1);
  }

  // 6. Far Mountain Range (parallax layer)
  ctx.save();
  ctx.translate(s.parallaxX * -10, 0);
  ctx.fillStyle = '#1b0e36';
  ctx.beginPath();
  ctx.moveTo(-40, horizonY);
  ctx.lineTo(w * 0.08, horizonY - 95);
  ctx.lineTo(w * 0.22, horizonY - 45);
  ctx.lineTo(w * 0.36, horizonY - 128);
  ctx.lineTo(w * 0.52, horizonY - 62);
  ctx.lineTo(w * 0.68, horizonY - 135);
  ctx.lineTo(w * 0.85, horizonY - 58);
  ctx.lineTo(w + 40, horizonY - 102);
  ctx.lineTo(w + 40, horizonY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 7. Distant floating sky lanterns behind palace
  for (const l of s.skyLanterns) {
    l.y -= l.speed * dt * l.depth;
    l.x += Math.sin(t * 0.9 + l.swayOffset) * 14 * dt;
    if (l.y < -30) {
      l.y = horizonY + 12;
      l.x = Math.random() * w;
    }
    const g = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.size * 2.5);
    g.addColorStop(0, 'rgba(255, 232, 145, 0.8)');
    g.addColorStop(0.5, `${l.hue}44`);
    g.addColorStop(1, 'rgba(255, 130, 30, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(l.x + s.parallaxX * -12 * l.depth, l.y, l.size * 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Rounded lantern dome
    const lx = l.x + s.parallaxX * -12 * l.depth;
    ctx.fillStyle = l.hue;
    ctx.beginPath();
    ctx.ellipse(lx, l.y, l.size * 0.48, l.size * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff9d6';
    ctx.beginPath();
    ctx.arc(lx, l.y + l.size * 0.16, l.size * 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 8. Grand Royal Diwali Palace (Midground)
  drawPalaceLayer(ctx, w, h, horizonY, s.parallaxX, t);

  // 9. Reflecting Sacred Pool / Mirror Water below horizon
  const waterGrad = ctx.createLinearGradient(0, horizonY, 0, h * 0.85);
  waterGrad.addColorStop(0, '#2b1236');
  waterGrad.addColorStop(0.45, '#190c2b');
  waterGrad.addColorStop(1, '#120820');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, horizonY, w, h - horizonY);

  // Shimmering vertical palace light reflections on water
  for (let i = 0; i < 24; i++) {
    const rx = (w * (i + 0.5)) / 24 + Math.sin(t * 1.9 + i) * 6;
    const rw = 6 + (i % 4) * 5;
    const alpha = 0.08 + Math.abs(Math.sin(t * 2.3 + i * 0.8)) * 0.16;
    const rg = ctx.createLinearGradient(rx, horizonY, rx, horizonY + 110);
    rg.addColorStop(0, `rgba(255, 200, 88, ${alpha})`);
    rg.addColorStop(1, 'rgba(255, 140, 40, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(rx - rw / 2, horizonY + 2, rw, 110);
  }

  // Mirror firework reflections in water
  for (const fw of s.fireworks) {
    const ry = horizonY + (horizonY - fw.cy) * 0.24;
    if (ry < h) {
      const rf = ctx.createRadialGradient(fw.cx, ry, 2, fw.cx, ry, 70);
      rf.addColorStop(0, `${fw.color}33`);
      rf.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rf;
      ctx.beginPath();
      ctx.arc(fw.cx, ry, 70, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 10. Foreground Stepped Stone Courtyard Terrace
  const plazaY = h * 0.77;
  const plazaGrad = ctx.createLinearGradient(0, plazaY, 0, h);
  plazaGrad.addColorStop(0, '#361a3b');
  plazaGrad.addColorStop(0.5, '#22102c');
  plazaGrad.addColorStop(1, '#12071b');
  ctx.fillStyle = plazaGrad;
  ctx.beginPath();
  ctx.moveTo(0, plazaY + 20);
  ctx.quadraticCurveTo(w * 0.5, plazaY - 26, w, plazaY + 20);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 209, 102, 0.36)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, plazaY + 20);
  ctx.quadraticCurveTo(w * 0.5, plazaY - 26, w, plazaY + 20);
  ctx.stroke();

  // Giant glowing floor rangoli centered beneath the hero diya (clears bottom relic dock)
  const diyaX = w * 0.5;
  const diyaY = Math.min(h - 134, h * 0.775);
  drawGroundRangoli(ctx, diyaX, diyaY + 34, Math.min(220, w * 0.22), 36, t);

  // Foreground terrace row of tiny glowing diyas
  const fgCount = Math.min(18, Math.floor(w / 72));
  for (let i = 0; i <= fgCount; i++) {
    const u = i / fgCount;
    const dx = u * w;
    if (Math.abs(dx - diyaX) < 120) continue;
    const dy = plazaY + 20 - Math.sin(u * Math.PI) * 23;
    drawMiniDiya(ctx, dx, dy, 1.35, t, i * 2.1);
  }

  // 11. Monumental Central Ancient Last Flame Diya
  drawRoyalDiyaHero(ctx, diyaX, diyaY, Math.min(0.94, Math.max(0.68, h / 760)), t);

  // 12. Prominent Animated Tara Firefly Companion (figure-eight dance near title & flame)
  const taraBaseX = diyaX + Math.min(250, w * 0.24) * Math.sin(t * 0.82);
  const taraBaseY = Math.min(diyaY - 110, h * 0.56) + Math.sin(t * 1.64) * 26;
  s.taraTrail.push({ x: taraBaseX, y: taraBaseY });
  if (s.taraTrail.length > 26) s.taraTrail.shift();
  drawTaraHero(ctx, taraBaseX, taraBaseY, t, s.taraTrail);

  // 13. Foreground overhead marigold garlands framing the top corners
  drawMarigoldToran(ctx, -12, 0, w * 0.34, 8, 56, t, 0.2);
  drawMarigoldToran(ctx, w * 0.66, 8, w + 12, 0, 56, t, 1.4);

  // 14. Ornate hanging silk & brass lanterns framing both sides
  const sideInset = Math.max(46, Math.min(110, w * 0.08));
  drawHangingLantern(ctx, sideInset + s.parallaxX * 14, 0, 26, Math.min(130, h * 0.16), t, 0.4, '#ff7b29', '#ffd166');
  drawHangingLantern(ctx, sideInset + 68 + s.parallaxX * 10, 0, 18, Math.min(84, h * 0.1), t, 1.9, '#f451a8', '#ffb3d9');
  drawHangingLantern(ctx, w - sideInset + s.parallaxX * 14, 0, 26, Math.min(130, h * 0.16), t, 2.5, '#ff7b29', '#ffd166');
  drawHangingLantern(ctx, w - sideInset - 68 + s.parallaxX * 10, 0, 18, Math.min(84, h * 0.1), t, 3.8, '#4de1ff', '#c9f6ff');

  // 15. Rising golden foreground embers & pixie dust
  for (const e of s.embers) {
    e.y -= e.vy * dt;
    e.x += (e.vx + Math.sin(t * 2 + e.phase) * 14) * dt;
    if (e.y < -12) {
      e.y = h + 10;
      e.x = Math.random() * w;
    }
    ctx.globalAlpha = e.alpha * (0.65 + Math.sin(t * 4 + e.phase) * 0.35);
    ctx.fillStyle = e.color;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
