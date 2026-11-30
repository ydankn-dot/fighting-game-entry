// Ember Clash — the game loop: title, intro, fight, round end and rematch.
// One clear job: own the frame tick, read input, step the bout and draw it.
// Fixed 60 Hz steps keep a bout identical for the same inputs.

import { FIGHTERS } from './config.js';
import { createBout, resetMatch, startRound, stepBout } from './combat.js';
import { createFighter } from './fighter.js';
import { createInput } from './input.js';
import { drawGame } from './render.js';
import { parseShot, stageShot } from './shots.js';
import { playBlock, playBolt, playHit, playJump, playKo, playRound, unlockAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput();

const shot = parseShot();
let staged = null;
let mode = 'title';
let bout;

if (shot) {
  staged = stageShot(shot);
}

if (staged) {
  bout = staged.bout;
  mode = staged.mode;
} else {
  const pip = createFighter(FIGHTERS.pip, 420, 1);
  const grom = createFighter(FIGHTERS.grom, 860, -1);
  bout = createBout(pip, grom);
  startRound(bout);
}

let frame = 0;
let lastHitHealth = bout.pip.health + bout.grom.health;
let lastPhase = bout.phase;
let lastBoltCount = 0;

function soundForChanges() {
  const healthNow = bout.pip.health + bout.grom.health;
  if (healthNow < lastHitHealth) {
    const blocked = bout.pip.state === 'hit' && bout.pip.blocking;
    if (blocked) playBlock();
    else playHit();
  }
  lastHitHealth = healthNow;
  if (bout.phase !== lastPhase) {
    if (bout.phase === 'fight') playRound();
    if (bout.phase === 'roundEnd' || bout.phase === 'matchEnd') playKo();
    lastPhase = bout.phase;
  }
  if (bout.projectiles.length > lastBoltCount) playBolt();
  lastBoltCount = bout.projectiles.length;
  if ((bout.pip.state === 'jump' && bout.pip.stateFrame === 1) ||
      (bout.grom.state === 'jump' && bout.grom.stateFrame === 1)) {
    playJump();
  }
}

function tick() {
  frame += 1;
  if (!staged) {
    unlockAudio();
    if (mode === 'title') {
      if (input.state.startPressed) {
        mode = 'fight';
        resetMatch(bout);
      }
    } else if (bout.phase === 'matchEnd') {
      if (input.state.rematchPressed || input.state.startPressed) {
        resetMatch(bout);
      }
    } else {
      stepBout(bout, input.state.p1, input.state.p2);
      soundForChanges();
    }
  }
  drawGame(ctx, bout, mode, frame);
  input.endFrame();
  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
