// Mouse: position in logical pixels, clicks, wheel and the scrubbing that sweeps.
(function (YS) {
  'use strict';

  function attachPointer(canvas, view, handlers) {
    const pointer = { x: -1, y: -1, down: false, travel: 0, scrub: 0, moved: false };

    function locate(event) {
      const box = canvas.getBoundingClientRect();
      const x = (event.clientX - box.left) / view.zoom;
      const y = (event.clientY - box.top) / view.zoom;
      if (pointer.x >= 0 && pointer.down) pointer.travel += Math.hypot(x - pointer.x, y - pointer.y);
      pointer.x = x;
      pointer.y = y;
    }

    canvas.addEventListener('pointermove', (event) => {
      locate(event);
      pointer.moved = true;
      handlers.move(pointer);
    });
    canvas.addEventListener('pointerdown', (event) => {
      locate(event);
      if (event.button === 2) {
        handlers.alternate();
        return;
      }
      if (event.button !== 0) return;
      pointer.down = true;
      canvas.setPointerCapture(event.pointerId);
      handlers.press(pointer);
    });
    const release = (event) => {
      if (event.button === 0) pointer.down = false;
    };
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', () => {
      pointer.down = false;
    });
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
    canvas.addEventListener('wheel', (event) => {
      event.preventDefault();
      handlers.wheel(Math.sign(event.deltaY));
    }, { passive: false });
    return pointer;
  }

  /** Turns the distance scrubbed since the last frame into a smoothed 0..1 effort. */
  function measureScrub(pointer, dt) {
    const speed = dt > 0 ? pointer.travel / dt : 0;
    pointer.travel = 0;
    const wanted = Math.min(1, speed / 1500);
    const rate = wanted > pointer.scrub ? 14 : 4;
    pointer.scrub += (wanted - pointer.scrub) * (1 - Math.exp(-dt * rate));
    return pointer.scrub < 0.04 ? 0 : pointer.scrub;
  }

  YS.pointer = Object.freeze({ attachPointer, measureScrub });
})((globalThis.YS = globalThis.YS || {}));
