// Ember Clash — shared constants and the two fighters' definitions.
// One clear job: every number the combat and render modules agree on lives here.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 612;
export const GRAVITY = 0.55;
export const WALK_SPEED = 4.6;
export const JUMP_SPEED = 13.5;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const MAX_HEALTH = 100;
export const MAX_METER = 100;

// A move: how far it reaches, how long it lasts, what it costs the attacker.
export const MOVES = {
  jab:   { range: 92,  damage: 6,  startup: 4,  active: 3,  recover: 9,  knockback: 4,  meter: 8 },
  heavy: { range: 128, damage: 13, startup: 11, active: 4,  recover: 18, knockback: 9,  meter: 14 },
  bolt:  { range: 460, damage: 10, startup: 14, active: 1,  recover: 22, knockback: 6,  meter: -50, cost: 50 },
};

export const FIGHTERS = {
  pip: {
    id: 'pip',
    name: 'PIP',
    title: 'the Ember Fox',
    body: '#ff7a2f',
    dark: '#c24e12',
    light: '#ffb347',
    accent: '#ffd166',
    height: 132,
    width: 58,
    speed: 5.4,
    jump: 14.5,
    jabDamage: 6,
    heavyDamage: 12,
    boltColor: '#ff9a3d',
    boltName: 'Ember Bolt',
    intro: 'Quick paws, quicker temper.',
  },
  grom: {
    id: 'grom',
    name: 'GROM',
    title: 'the Moss Golem',
    body: '#7fae5a',
    dark: '#4c7031',
    light: '#a8d08a',
    accent: '#d8f7b0',
    height: 158,
    width: 76,
    speed: 3.6,
    jump: 12.0,
    jabDamage: 8,
    heavyDamage: 16,
    boltColor: '#b8e986',
    boltName: 'Stone Burst',
    intro: 'Slow feet, heavy hands.',
  },
};
