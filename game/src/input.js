// Ember Clash — keyboard and mouse input for two players on one screen.
// One clear job: turn raw keys into per-fighter intents (left, right, jump,
// block, jab, heavy, bolt) and expose edge-triggered presses for menus.

const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  jab: 'KeyF', heavy: 'KeyG', bolt: 'KeyH',
};
const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  jab: 'Comma', heavy: 'Period', bolt: 'Slash',
};

function blankIntent() {
  return { left: false, right: false, jump: false, block: false, jab: false, heavy: false, bolt: false };
}

export function createInput() {
  const held = new Set();
  const pressed = new Set();
  const state = {
    p1: blankIntent(),
    p2: blankIntent(),
    startPressed: false,
    rematchPressed: false,
    clicked: null,
  };

  function refresh() {
    for (const [name, code] of Object.entries(P1_KEYS)) state.p1[name] = held.has(code);
    for (const [name, code] of Object.entries(P2_KEYS)) state.p2[name] = held.has(code);
    state.startPressed = pressed.has('Enter') || pressed.has('Space');
    state.rematchPressed = pressed.has('KeyR');
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    held.add(event.code);
    refresh();
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
    refresh();
  });
  window.addEventListener('blur', () => {
    held.clear();
    refresh();
  });

  return {
    state,
    // Consume the edge-triggered presses after the game has read them.
    endFrame() {
      pressed.clear();
      state.startPressed = false;
      state.rematchPressed = false;
      state.clicked = null;
      refresh();
    },
    // Feed a scripted intent (used by staged screenshots and the demo bout).
    setScripted(player, intent) {
      state[player] = { ...blankIntent(), ...intent };
    },
  };
}
