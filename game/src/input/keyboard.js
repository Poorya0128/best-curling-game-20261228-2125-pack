// Keyboard: everything the mouse can do, plus shortcuts.
(function (YS) {
  'use strict';

  const PRESSES = {
    KeyQ: 'handleUp',
    KeyE: 'handleDown',
    KeyW: 'heavier',
    KeyS: 'lighter',
    Enter: 'deliver',
    NumpadEnter: 'deliver',
    KeyC: 'scissors',
    KeyM: 'mute',
    KeyH: 'help',
    Escape: 'pause',
    KeyP: 'pause',
  };

  function attachKeyboard(target, handlers) {
    const held = new Set();
    target.addEventListener('keydown', (event) => {
      if (event.code === 'Space' || event.code.startsWith('Arrow')) event.preventDefault();
      held.add(event.code);
      const action = PRESSES[event.code];
      if (action && !event.repeat) handlers(action);
      else if (action === 'heavier' || action === 'lighter') handlers(action);
    });
    target.addEventListener('keyup', (event) => held.delete(event.code));
    target.addEventListener('blur', () => held.clear());
    return held;
  }

  YS.keyboard = Object.freeze({ attachKeyboard });
})((globalThis.YS = globalThis.YS || {}));
