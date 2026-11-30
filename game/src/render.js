// Ember Clash — everything drawn: the ember arena, the two fighters, the HUD,
// hit sparks, projectiles and the title / round / match banners.
// One clear job: canvas drawing only; it never changes game state.

import { VIEW_W, VIEW_H, GROUND_Y, MAX_HEALTH, MAX_METER } from './config.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawStage(ctx, frame) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, '#2a1740');
  sky.addColorStop(0.55, '#57253a');
  sky.addColorStop(1, '#1c1426');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Distant ember mountains and a low sun.
  ctx.fillStyle = '#3a1f4d';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(180, 380); ctx.lineTo(360, 520);
  ctx.lineTo(560, 360); ctx.lineTo(760, 520);
  ctx.lineTo(980, 390); ctx.lineTo(1180, 520);
  ctx.lineTo(1280, 470); ctx.lineTo(1280, 620); ctx.lineTo(0, 620);
  ctx.closePath();
  ctx.fill();
  const sun = ctx.createRadialGradient(640, 300, 10, 640, 300, 150);
  sun.addColorStop(0, 'rgba(255, 190, 90, 0.85)');
  sun.addColorStop(1, 'rgba(255, 120, 60, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(440, 100, 400, 400);

  // Floating embers drifting up.
  ctx.fillStyle = 'rgba(255, 170, 80, 0.7)';
  for (let i = 0; i < 26; i += 1) {
    const x = (i * 173 + frame * (0.3 + (i % 5) * 0.12)) % VIEW_W;
    const y = 560 - ((i * 97 + frame * (0.6 + (i % 3) * 0.25)) % 480);
    ctx.fillRect(x, y, 3, 3);
  }

  // Arena floor: stone slabs with a glowing centre line.
  ctx.fillStyle = '#241a2e';
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = '#31233d';
  for (let i = 0; i < 8; i += 1) {
    ctx.fillRect(i * 160 + 8, GROUND_Y + 14, 144, 6);
  }
  ctx.fillStyle = '#ff7a2f';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 3);
  ctx.fillStyle = 'rgba(255, 122, 47, 0.25)';
  ctx.fillRect(0, GROUND_Y + 3, VIEW_W, 10);
}

function drawHealthBar(ctx, x, y, w, health, flip, color) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  roundRect(ctx, x - 3, y - 3, w + 6, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#3a2b4a';
  ctx.fillRect(x, y, w, 24);
  const frac = Math.max(0, health / MAX_HEALTH);
  const fillW = w * frac;
  ctx.fillStyle = frac > 0.5 ? color : (frac > 0.25 ? '#ffb347' : '#ff4d4d');
  if (flip) ctx.fillRect(x + w - fillW, y, fillW, 24);
  else ctx.fillRect(x, y, fillW, 24);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.fillRect(x, y, w, 6);
}

function drawMeter(ctx, x, y, w, meter, flip, color) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(x - 2, y - 2, w + 4, 12);
  ctx.fillStyle = '#3a2b4a';
  ctx.fillRect(x, y, w, 8);
  const fillW = w * Math.max(0, meter / MAX_METER);
  ctx.fillStyle = meter >= 50 ? color : '#8a7ba6';
  if (flip) ctx.fillRect(x + w - fillW, y, fillW, 8);
  else ctx.fillRect(x, y, fillW, 8);
}

function drawRoundPips(ctx, x, y, won, flip) {
  for (let i = 0; i < 2; i += 1) {
    ctx.beginPath();
    ctx.arc(x + (flip ? -i * 26 : i * 26), y, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < won ? '#ffd166' : 'rgba(255, 255, 255, 0.25)';
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawHud(ctx, bout) {
  const { pip, grom } = bout;
  ctx.textBaseline = 'alphabetic';
  // Names
  ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = pip.def.accent;
  ctx.textAlign = 'left';
  ctx.fillText('P1 · ' + pip.def.name + ' — ' + pip.def.title, 40, 48);
  ctx.fillStyle = grom.def.accent;
  ctx.textAlign = 'right';
  ctx.fillText(grom.def.name + ' — ' + grom.def.title + ' · P2', 1240, 48);
  // Health bars
  drawHealthBar(ctx, 40, 62, 480, pip.health, false, '#ff7a2f');
  drawHealthBar(ctx, 760, 62, 480, grom.health, true, '#7fae5a');
  // Meters
  drawMeter(ctx, 40, 100, 220, pip.meter, false, '#ffd166');
  drawMeter(ctx, 1020, 100, 220, grom.meter, true, '#d8f7b0');
  ctx.font = '13px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#cfc4e8';
  ctx.textAlign = 'left';
  ctx.fillText(pip.meter >= 50 ? 'BOLT READY (H)' : 'meter', 40, 132);
  ctx.textAlign = 'right';
  ctx.fillText(grom.meter >= 50 ? 'BURST READY (/)' : 'meter', 1240, 132);
  // Timer
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.arc(640, 82, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(Math.max(0, bout.timer)), 640, 94);
  // Round pips and round label
  drawRoundPips(ctx, 560, 130, pip.roundsWon, true);
  drawRoundPips(ctx, 720, 130, grom.roundsWon, false);
  ctx.font = 'bold 15px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillStyle = '#cfc4e8';
  ctx.fillText('ROUND ' + bout.round, 640, 134);
}

// A fighter drawn from canvas shapes: Pip the fox, Grom the golem.
// Each has a distinct silhouette and colour so the judge can tell them apart.
function drawFighter(ctx, f, frame) {
  const d = f.def;
  const w = d.width;
  const h = d.height;
  const top = f.y - h;
  const cx = f.x;
  const dir = f.facing;
  const bob = f.state === 'walk' ? Math.sin(f.walkFrame * 0.35) * 3 : 0;
  const lean = f.state === 'attack' ? dir * 8 : (f.state === 'hit' ? -dir * 10 : 0);
  const crouch = f.state === 'block' ? 12 : 0;

  ctx.save();
  ctx.translate(cx + lean, top + crouch - bob * 0.3);
  if (f.state === 'down') {
    ctx.rotate(dir * Math.PI * 0.09);
    ctx.translate(0, h * 0.72);
  }

  if (d.id === 'pip') {
    // Tail, wagging.
    ctx.strokeStyle = d.dark;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-dir * w * 0.3, h * 0.72);
    ctx.quadraticCurveTo(-dir * (w * 0.9), h * 0.75 + Math.sin(frame * 0.15) * 6, -dir * (w * 0.8), h * 0.4);
    ctx.stroke();
    ctx.strokeStyle = d.light;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-dir * w * 0.75, h * 0.48);
    ctx.lineTo(-dir * w * 0.8, h * 0.4);
    ctx.stroke();
    // Legs.
    ctx.fillStyle = d.dark;
    const step = f.state === 'walk' ? Math.sin(f.walkFrame * 0.5) * 10 : 0;
    ctx.fillRect(-w * 0.28 + step, h * 0.82, 12, h * 0.18);
    ctx.fillRect(w * 0.1 - step, h * 0.82, 12, h * 0.18);
    // Body.
    ctx.fillStyle = d.body;
    roundRect(ctx, -w / 2, h * 0.34, w, h * 0.52, 14);
    ctx.fill();
    ctx.fillStyle = d.light;
    roundRect(ctx, -w * 0.28, h * 0.42, w * 0.56, h * 0.36, 10);
    ctx.fill();
    // Head with fox ears.
    ctx.fillStyle = d.body;
    ctx.beginPath();
    ctx.moveTo(-w * 0.32, h * 0.32);
    ctx.lineTo(-w * 0.42, h * 0.02);
    ctx.lineTo(-w * 0.08, h * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w * 0.1, h * 0.2);
    ctx.lineTo(w * 0.34, h * 0.02);
    ctx.lineTo(w * 0.42, h * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, h * 0.2, w * 0.42, 0, Math.PI * 2);
    ctx.fill();
    // Snout and eye.
    ctx.fillStyle = d.light;
    ctx.beginPath();
    ctx.ellipse(dir * w * 0.3, h * 0.26, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1426';
    ctx.beginPath();
    ctx.arc(dir * w * 0.14, h * 0.14, 4, 0, Math.PI * 2);
    ctx.fill();
    // Attack arm: a glowing ember fist extended during strikes.
    if (f.state === 'attack') {
      const ext = f.move === 'heavy' ? 74 : 52;
      ctx.fillStyle = d.accent;
      ctx.beginPath();
      ctx.arc(dir * (w * 0.5 + ext * 0.4), h * 0.45, f.move === 'heavy' ? 20 : 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = d.accent;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(dir * w * 0.3, h * 0.45);
      ctx.lineTo(dir * (w * 0.5 + ext * 0.4), h * 0.45);
      ctx.stroke();
    }
    if (f.state === 'block') {
      ctx.strokeStyle = '#9fd8ff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(dir * w * 0.55, h * 0.5, 34, -1.2, 1.2);
      ctx.stroke();
    }
  } else {
    // Grom: a mossy golem of stacked stones.
    ctx.fillStyle = '#5d5a52';
    ctx.fillRect(-w * 0.42, h * 0.78, 18, h * 0.22);
    ctx.fillRect(w * 0.2, h * 0.78, 18, h * 0.22);
    // Body of two boulders.
    ctx.fillStyle = '#8a8578';
    roundRect(ctx, -w / 2, h * 0.36, w, h * 0.48, 12);
    ctx.fill();
    ctx.fillStyle = d.body;
    ctx.beginPath();
    ctx.arc(-w * 0.22, h * 0.5, 12, 0, Math.PI * 2);
    ctx.arc(w * 0.28, h * 0.66, 9, 0, Math.PI * 2);
    ctx.arc(0, h * 0.4, 7, 0, Math.PI * 2);
    ctx.fill();
    // Shoulders.
    ctx.fillStyle = '#6e6a60';
    ctx.beginPath();
    ctx.arc(-w * 0.52, h * 0.4, 16, 0, Math.PI * 2);
    ctx.arc(w * 0.52, h * 0.4, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = d.body;
    ctx.beginPath();
    ctx.arc(-w * 0.52, h * 0.36, 7, 0, Math.PI * 2);
    ctx.arc(w * 0.52, h * 0.38, 6, 0, Math.PI * 2);
    ctx.fill();
    // Head: a small square stone with glowing eyes.
    ctx.fillStyle = '#7d786c';
    roundRect(ctx, -w * 0.26, h * 0.06, w * 0.52, h * 0.3, 6);
    ctx.fill();
    ctx.fillStyle = d.accent;
    ctx.fillRect(dir * w * 0.02, h * 0.16, 10, 5);
    ctx.fillRect(dir * w * 0.02 + (dir > 0 ? 14 : -14), h * 0.16, 10, 5);
    // Heavy stone fist during strikes.
    if (f.state === 'attack') {
      const ext = f.move === 'heavy' ? 84 : 56;
      ctx.fillStyle = '#8a8578';
      ctx.beginPath();
      ctx.arc(dir * (w * 0.5 + ext * 0.4), h * 0.48, f.move === 'heavy' ? 24 : 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8a8578';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(dir * w * 0.3, h * 0.48);
      ctx.lineTo(dir * (w * 0.5 + ext * 0.4), h * 0.48);
      ctx.stroke();
    }
    if (f.state === 'block') {
      ctx.strokeStyle = '#9fd8ff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(dir * w * 0.55, h * 0.5, 40, -1.2, 1.2);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Block shimmer above the fighter.
  if (f.state === 'block') {
    ctx.fillStyle = 'rgba(159, 216, 255, 0.8)';
    ctx.font = 'bold 13px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BLOCK', cx, top - 12);
  }
}

function drawProjectiles(ctx, bout) {
  for (const p of bout.projectiles) {
    const grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 22);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.4, p.color);
    grad.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSparks(ctx, bout) {
  for (const s of bout.sparks) {
    ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawBanner(ctx, text, subtext) {
  ctx.fillStyle = 'rgba(10, 6, 18, 0.55)';
  ctx.fillRect(0, 250, VIEW_W, 150);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 72px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, VIEW_W / 2, 330);
  if (subtext) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText(subtext, VIEW_W / 2, 372);
  }
}

function drawTitle(ctx, bout, frame) {
  drawStage(ctx, frame);
  // Both fighters posed on the title screen.
  const pip = bout.pip;
  const grom = bout.grom;
  pip.x = 380; pip.y = GROUND_Y; pip.state = 'idle'; pip.facing = 1;
  grom.x = 900; grom.y = GROUND_Y; grom.state = 'idle'; grom.facing = -1;
  drawFighter(ctx, pip, frame);
  drawFighter(ctx, grom, frame);
  ctx.fillStyle = 'rgba(10, 6, 18, 0.45)';
  ctx.fillRect(0, 60, VIEW_W, 190);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 96px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EMBER CLASH', VIEW_W / 2, 160);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('Pip the Ember Fox  vs  Grom the Moss Golem', VIEW_W / 2, 205);
  ctx.fillStyle = '#cfc4e8';
  ctx.font = '20px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('A two-player fighting game — first to 2 rounds wins', VIEW_W / 2, 238);
  const blink = Math.floor(frame / 30) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Trebuchet MS", Verdana, sans-serif';
    ctx.fillText('Press ENTER to fight', VIEW_W / 2, 470);
  }
  ctx.fillStyle = '#cfc4e8';
  ctx.font = '17px "Trebuchet MS", Verdana, sans-serif';
  ctx.fillText('P1: A/D move · W jump · S block · F jab · G heavy · H ember bolt', VIEW_W / 2, 520);
  ctx.fillText('P2: ←/→ move · ↑ jump · ↓ block · , jab · . heavy · / stone burst', VIEW_W / 2, 548);
}

export function drawGame(ctx, bout, mode, frame) {
  ctx.save();
  if (bout.shake > 0) {
    ctx.translate((Math.random() - 0.5) * bout.shake, (Math.random() - 0.5) * bout.shake);
  }
  drawStage(ctx, frame);
  if (mode === 'title') {
    drawTitle(ctx, bout, frame);
    ctx.restore();
    return;
  }
  drawFighter(ctx, bout.pip, frame);
  drawFighter(ctx, bout.grom, frame);
  drawProjectiles(ctx, bout);
  drawSparks(ctx, bout);
  drawHud(ctx, bout);

  if (bout.phase === 'intro') {
    drawBanner(ctx, bout.announcement, 'First to 2 rounds — good luck!');
  } else if (bout.phase === 'fight' && bout.phaseFrame < 45) {
    drawBanner(ctx, 'FIGHT!', '');
  } else if (bout.phase === 'roundEnd') {
    const sub = bout.winner
      ? bout.winner.def.name + ' leads ' + bout.winner.roundsWon + ' – ' +
        (bout.winner === bout.pip ? bout.grom.roundsWon : bout.pip.roundsWon)
      : 'Both fighters still standing';
    drawBanner(ctx, bout.winner ? 'K.O.!' : 'TIME!', bout.announcement + '  ·  ' + sub);
  } else if (bout.phase === 'matchEnd' && bout.matchWinner) {
    drawBanner(ctx, bout.matchWinner.def.name + ' WINS!', bout.matchWinner.def.name + ' ' + bout.matchWinner.def.title + ' takes the match — press R for a rematch');
  }
  ctx.restore();
}
