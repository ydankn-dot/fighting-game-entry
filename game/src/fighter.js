// Ember Clash — one fighter: position, velocity, health, meter and state.
// One clear job: the fighter state machine (idle, walk, jump, block, attack,
// hit, down, win) and the moves it can start. Hit resolution lives in combat.js.

import { GROUND_Y, GRAVITY, MOVES, MAX_HEALTH, MAX_METER } from './config.js';

export function createFighter(def, x, facing) {
  return {
    def,
    x,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    facing, // 1 faces right, -1 faces left
    health: MAX_HEALTH,
    meter: 0,
    roundsWon: 0,
    state: 'idle',
    stateFrame: 0,
    move: null,
    moveHitDone: false,
    onGround: true,
    blocking: false,
    hitstop: 0,
    walkFrame: 0,
  };
}

export function fighterWidth(f) {
  return f.def.width;
}

export function fighterHeight(f) {
  return f.def.height;
}

export function isBusy(f) {
  return f.state === 'attack' || f.state === 'hit' || f.state === 'down' || f.state === 'win';
}

export function startMove(f, name) {
  const move = MOVES[name];
  if (!move) return false;
  if (name === 'bolt' && f.meter < move.cost) return false;
  if (name === 'bolt') f.meter -= move.cost;
  f.move = name;
  f.state = 'attack';
  f.stateFrame = 0;
  f.moveHitDone = false;
  f.vx = 0;
  return true;
}

export function takeHit(f, damage, knockback, direction) {
  if (f.state === 'down') return;
  f.health = Math.max(0, f.health - damage);
  f.vx = knockback * direction;
  f.state = 'hit';
  f.stateFrame = 0;
  f.hitstop = 5;
  if (f.health <= 0) {
    f.state = 'down';
    f.stateFrame = 0;
  }
}

export function gainMeter(f, amount) {
  f.meter = Math.max(0, Math.min(MAX_METER, f.meter + amount));
}

export function resetForRound(f, x, facing) {
  f.x = x;
  f.y = GROUND_Y;
  f.vx = 0;
  f.vy = 0;
  f.facing = facing;
  f.health = MAX_HEALTH;
  f.meter = 0;
  f.state = 'idle';
  f.stateFrame = 0;
  f.move = null;
  f.onGround = true;
  f.blocking = false;
  f.hitstop = 0;
}

// Advance one fixed tick from the player's intent. Called by combat.js's step.
export function stepFighter(f, intent, opponentX) {
  f.stateFrame += 1;
  if (f.hitstop > 0) {
    f.hitstop -= 1;
    return;
  }
  f.facing = opponentX >= f.x ? 1 : -1;

  if (f.state === 'down' || f.state === 'win') return;

  if (f.state === 'hit') {
    if (f.stateFrame >= 14) {
      f.state = 'idle';
      f.stateFrame = 0;
    }
  } else if (f.state === 'attack') {
    const move = MOVES[f.move];
    const total = move.startup + move.active + move.recover;
    if (f.stateFrame >= total) {
      f.state = 'idle';
      f.stateFrame = 0;
      f.move = null;
    }
  } else {
    f.blocking = Boolean(intent.block) && f.onGround;
    if (f.blocking) {
      f.state = 'block';
      f.vx = 0;
    } else if (intent.jab) {
      startMove(f, 'jab');
    } else if (intent.heavy) {
      startMove(f, 'heavy');
    } else if (intent.bolt) {
      startMove(f, 'bolt');
    } else if (intent.jump && f.onGround) {
      f.vy = -f.def.jump;
      f.onGround = false;
      f.state = 'jump';
    } else if (intent.left || intent.right) {
      const dir = intent.left ? -1 : 1;
      f.vx = dir * f.def.speed;
      f.state = 'walk';
      f.walkFrame += 1;
    } else {
      f.vx = 0;
      f.state = 'idle';
    }
  }

  if (f.state === 'hit') {
    f.vx *= 0.82; // knockback decays while the fighter reels
  }
  f.x += f.vx;
  if (!f.onGround) {
    f.vy += GRAVITY;
    f.y += f.vy;
    if (f.y >= GROUND_Y) {
      f.y = GROUND_Y;
      f.vy = 0;
      f.onGround = true;
      if (f.state === 'jump') {
        f.state = 'idle';
        f.stateFrame = 0;
      }
    }
  }
  f.x = Math.max(30, Math.min(1250, f.x));
}
