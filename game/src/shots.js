// Ember Clash — staged screenshot scenes: deterministic poses of the real game.
// One clear job: given ?shot=<name>, arrange the bout so a headless browser
// screenshot shows a complete fight moment. These scenes are real renders of
// the game's own code, never edited images.

import { GROUND_Y } from './config.js';
import { createBout } from './combat.js';
import { createFighter } from './fighter.js';
import { FIGHTERS } from './config.js';

export function parseShot() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

// Build a bout frozen in the requested scene. Returns { bout, mode }.
export function stageShot(shot) {
  const pip = createFighter(FIGHTERS.pip, 420, 1);
  const grom = createFighter(FIGHTERS.grom, 860, -1);
  const bout = createBout(pip, grom);

  if (shot === 'title') {
    return { bout, mode: 'title' };
  }
  if (shot === 'fight') {
    // Mid-fight: Pip's heavy fist extended, a hit spark on Grom, both hurt.
    bout.phase = 'fight';
    bout.phaseFrame = 100;
    bout.timer = 47;
    pip.health = 82;
    grom.health = 64;
    pip.meter = 38;
    grom.meter = 55;
    pip.x = 560;
    grom.x = 690;
    pip.state = 'attack';
    pip.move = 'heavy';
    pip.stateFrame = 13;
    grom.state = 'hit';
    grom.stateFrame = 3;
    grom.hitstop = 3;
    bout.sparks = [
      { x: 668, y: 470, vx: 2, vy: -2, life: 16, maxLife: 20, color: '#ffd166', size: 6 },
      { x: 690, y: 452, vx: -3, vy: -1, life: 12, maxLife: 20, color: '#ff9a3d', size: 5 },
      { x: 652, y: 492, vx: 1, vy: 2, life: 18, maxLife: 20, color: '#ffffff', size: 4 },
      { x: 700, y: 486, vx: 3, vy: 1, life: 14, maxLife: 20, color: '#ffd166', size: 5 },
      { x: 676, y: 440, vx: -1, vy: -3, life: 10, maxLife: 20, color: '#ff9a3d', size: 4 },
      { x: 640, y: 462, vx: -2, vy: 0, life: 15, maxLife: 20, color: '#ffffff', size: 3 },
    ];
    return { bout, mode: 'fight' };
  }
  if (shot === 'special') {
    // Special: Pip's ember bolt flying at Grom, who blocks; meters charged.
    bout.phase = 'fight';
    bout.phaseFrame = 100;
    bout.timer = 33;
    pip.health = 71;
    grom.health = 58;
    pip.meter = 12;
    grom.meter = 64;
    pip.x = 480;
    grom.x = 820;
    pip.state = 'attack';
    pip.move = 'bolt';
    pip.stateFrame = 16;
    grom.state = 'block';
    grom.blocking = true;
    bout.projectiles = [
      { x: 640, y: 500, vx: 11, owner: pip, target: grom, color: '#ff9a3d', life: 60 },
    ];
    bout.sparks = [
      { x: 540, y: 500, vx: 2, vy: -1, life: 14, maxLife: 20, color: '#ff9a3d', size: 5 },
      { x: 530, y: 516, vx: 1, vy: 1, life: 12, maxLife: 20, color: '#ffd166', size: 4 },
    ];
    return { bout, mode: 'fight' };
  }
  if (shot === 'ko') {
    // Round end: Grom down, Pip victorious, K.O. banner up, round pip lit.
    bout.phase = 'roundEnd';
    bout.phaseFrame = 40;
    bout.round = 1;
    bout.timer = 12;
    pip.health = 46;
    grom.health = 0;
    pip.meter = 72;
    grom.meter = 20;
    pip.x = 560;
    grom.x = 760;
    pip.state = 'win';
    pip.roundsWon = 1;
    grom.state = 'down';
    grom.y = GROUND_Y;
    bout.winner = pip;
    bout.announcement = 'PIP TAKES ROUND 1';
    bout.sparks = [
      { x: 730, y: 540, vx: 2, vy: -2, life: 16, maxLife: 20, color: '#ffd166', size: 6 },
      { x: 760, y: 520, vx: -2, vy: -1, life: 12, maxLife: 20, color: '#ff9a3d', size: 5 },
      { x: 790, y: 550, vx: 1, vy: 1, life: 14, maxLife: 20, color: '#ffffff', size: 4 },
    ];
    return { bout, mode: 'fight' };
  }
  return null;
}
