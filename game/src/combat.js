// Ember Clash — the bout: hit detection, projectiles, sparks, timer and rounds.
// One clear job: given two fighters and their intents, decide what lands and
// who wins the round. Rendering lives in render.js, fighters in fighter.js.

import { MOVES, ROUND_TIME, ROUNDS_TO_WIN, VIEW_W } from './config.js';
import { gainMeter, resetForRound, startMove, stepFighter, takeHit } from './fighter.js';

export function createBout(pip, grom) {
  return {
    pip,
    grom,
    phase: 'intro', // intro | fight | roundEnd | matchEnd
    phaseFrame: 0,
    round: 1,
    timer: ROUND_TIME,
    timerFrame: 0,
    winner: null,
    matchWinner: null,
    projectiles: [],
    sparks: [],
    shake: 0,
    announcement: '',
  };
}

export function startRound(bout) {
  resetForRound(bout.pip, 420, 1);
  resetForRound(bout.grom, 860, -1);
  bout.projectiles = [];
  bout.sparks = [];
  bout.phase = 'intro';
  bout.phaseFrame = 0;
  bout.timer = ROUND_TIME;
  bout.timerFrame = 0;
  bout.winner = null;
  bout.announcement = 'ROUND ' + bout.round;
}

function spawnSparks(bout, x, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2 + 0.35;
    const speed = 2 + (i % 3);
    bout.sparks.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 1,
      life: 14 + (i % 6),
      maxLife: 20,
      color,
      size: 3 + (i % 4),
    });
  }
}

function spawnBolt(bout, attacker, defender) {
  const dir = attacker.facing;
  bout.projectiles.push({
    x: attacker.x + dir * 60,
    y: attacker.y - attacker.def.height * 0.62,
    vx: dir * 11,
    owner: attacker,
    target: defender,
    color: attacker.def.boltColor,
    life: 90,
  });
}

function resolveAttack(bout, attacker, defender) {
  if (attacker.state !== 'attack' || attacker.moveHitDone || !attacker.move) return;
  const move = MOVES[attacker.move];
  if (attacker.stateFrame < move.startup || attacker.stateFrame >= move.startup + move.active) return;
  if (attacker.move === 'bolt') {
    if (attacker.stateFrame === move.startup) spawnBolt(bout, attacker, defender);
    attacker.moveHitDone = true;
    return;
  }
  const gap = Math.abs(defender.x - attacker.x);
  const reach = move.range + defender.def.width / 2;
  const facingRight = attacker.facing === 1;
  const inFront = facingRight ? defender.x >= attacker.x : defender.x <= attacker.x;
  if (!inFront || gap > reach) return;
  const sameHeight = Math.abs(defender.y - attacker.y) < 90;
  if (!sameHeight) return;
  attacker.moveHitDone = true;
  landHit(bout, attacker, defender, move);
}

function landHit(bout, attacker, defender, move) {
  const damage = attacker.move === 'bolt'
    ? move.damage
    : (attacker.move === 'jab' ? attacker.def.jabDamage : attacker.def.heavyDamage);
  const blocked = defender.blocking && defender.onGround && defender.state !== 'hit';
  const dealt = blocked ? Math.ceil(damage / 4) : damage;
  const dir = defender.x >= attacker.x ? 1 : -1;
  takeHit(defender, dealt, blocked ? move.knockback / 3 : move.knockback, dir);
  gainMeter(attacker, move.meter);
  gainMeter(defender, blocked ? 4 : 6);
  spawnSparks(bout, defender.x - dir * 30, defender.y - defender.def.height * 0.6,
    blocked ? '#9fd8ff' : '#ffd166', blocked ? 6 : 12);
  bout.shake = blocked ? 3 : 6;
  if (defender.health <= 0) endRound(bout, attacker);
}

function stepProjectiles(bout) {
  for (const p of bout.projectiles) {
    p.x += p.vx;
    p.life -= 1;
    const t = p.target;
    if (Math.abs(t.x - p.x) < t.def.width / 2 + 8 && Math.abs((t.y - t.def.height * 0.6) - p.y) < 70) {
      landHit(bout, p.owner, t, MOVES.bolt);
      p.life = 0;
    }
  }
  bout.projectiles = bout.projectiles.filter((p) => p.life > 0 && p.x > -40 && p.x < VIEW_W + 40);
}

function stepSparks(bout) {
  for (const s of bout.sparks) {
    s.x += s.vx;
    s.y += s.vy;
    s.vy += 0.25;
    s.life -= 1;
  }
  bout.sparks = bout.sparks.filter((s) => s.life > 0);
}

function endRound(bout, winner) {
  bout.phase = 'roundEnd';
  bout.phaseFrame = 0;
  bout.winner = winner;
  bout.announcement = winner.def.name + ' TAKES ROUND ' + bout.round;
  winner.roundsWon += 1;
  winner.state = 'win';
  winner.stateFrame = 0;
  if (winner.roundsWon >= ROUNDS_TO_WIN) {
    bout.matchWinner = winner;
    bout.phase = 'matchEnd';
    bout.announcement = winner.def.name + ' WINS THE MATCH';
  }
}

function timeOut(bout) {
  const a = bout.pip;
  const b = bout.grom;
  if (a.health === b.health) {
    bout.phase = 'roundEnd';
    bout.phaseFrame = 0;
    bout.winner = null;
    bout.announcement = 'DRAW — ROUND ' + bout.round;
    return;
  }
  endRound(bout, a.health > b.health ? a : b);
}

export function stepBout(bout, intentP1, intentP2) {
  bout.phaseFrame += 1;
  if (bout.shake > 0) bout.shake -= 1;
  stepSparks(bout);

  if (bout.phase === 'intro') {
    if (bout.phaseFrame >= 90) {
      bout.phase = 'fight';
      bout.phaseFrame = 0;
      bout.announcement = 'FIGHT!';
    }
    return;
  }
  if (bout.phase === 'roundEnd') {
    if (bout.phaseFrame >= 150) {
      bout.round += 1;
      startRound(bout);
    }
    return;
  }
  if (bout.phase === 'matchEnd') return;

  // Fight phase: timer, fighters, attacks, projectiles.
  bout.timerFrame += 1;
  if (bout.timerFrame >= 60) {
    bout.timerFrame = 0;
    bout.timer -= 1;
    if (bout.timer <= 0) {
      timeOut(bout);
      return;
    }
  }
  stepFighter(bout.pip, intentP1, bout.grom.x);
  stepFighter(bout.grom, intentP2, bout.pip.x);
  // Keep the fighters from walking through each other.
  const minGap = (bout.pip.def.width + bout.grom.def.width) / 2 + 6;
  if (Math.abs(bout.pip.x - bout.grom.x) < minGap && Math.abs(bout.pip.y - bout.grom.y) < 90) {
    const mid = (bout.pip.x + bout.grom.x) / 2;
    const dir = bout.pip.x < bout.grom.x ? -1 : 1;
    bout.pip.x = mid + (dir * minGap) / 2;
    bout.grom.x = mid - (dir * minGap) / 2;
  }
  resolveAttack(bout, bout.pip, bout.grom);
  resolveAttack(bout, bout.grom, bout.pip);
  stepProjectiles(bout);
  if (bout.phase !== 'fight') return;
}

export function resetMatch(bout) {
  bout.pip.roundsWon = 0;
  bout.grom.roundsWon = 0;
  bout.round = 1;
  bout.matchWinner = null;
  startRound(bout);
}
