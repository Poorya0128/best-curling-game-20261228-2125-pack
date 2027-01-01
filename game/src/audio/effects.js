// Every sound the sheet makes, synthesised on the spot.
(function (YS) {
  'use strict';

  const { tone, hiss } = YS.synth;

  let rumble = null;

  /** The granite's low roar, swelling with speed. Call every frame. */
  function slide(synth, speed) {
    const { context, master, noise } = synth;
    if (!context) return;
    if (!rumble) {
      const source = context.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      const low = context.createBiquadFilter();
      low.type = 'lowpass';
      low.frequency.value = 220;
      const gain = context.createGain();
      gain.gain.value = 0;
      source.connect(low).connect(gain).connect(master);
      source.start();
      rumble = { gain, low };
    }
    rumble.gain.gain.setTargetAtTime(Math.min(0.5, speed * 0.16), context.currentTime, 0.08);
    rumble.low.frequency.setTargetAtTime(160 + speed * 90, context.currentTime, 0.08);
  }

  function brush(synth, effort) {
    hiss(synth, { filter: 'bandpass', frequency: 2600 + effort * 1800, q: 0.8, peak: 0.05 + effort * 0.16, length: 0.13, attack: 0.03 });
  }

  function clack(synth, speed) {
    const force = Math.min(1, speed / 2.5);
    hiss(synth, { filter: 'bandpass', frequency: 1900, q: 3, peak: 0.15 + force * 0.6, length: 0.07 });
    tone(synth, { type: 'triangle', from: 320 + force * 120, to: 150, peak: 0.1 + force * 0.35, length: 0.14 });
    tone(synth, { from: 110, to: 60, peak: force * 0.4, length: 0.22 });
  }

  /** A plucked strand: the harder the hit, the higher and louder the note. */
  function twang(synth, speed) {
    const pitch = 170 + Math.min(3, speed) * 45;
    const level = Math.min(0.35, 0.1 + speed * 0.1);
    tone(synth, { type: 'triangle', from: pitch * 1.35, to: pitch, peak: level, length: 0.9 });
    tone(synth, { type: 'sine', from: pitch * 2.72, to: pitch * 2, peak: level * 0.4, length: 0.35 });
    // The wobble of a strand still shaking, and the thump behind it.
    for (let i = 1; i < 5; i++) tone(synth, { type: 'triangle', from: pitch * (1.18 - i * 0.03), to: pitch * 0.94, peak: level / (i + 1.4), length: 0.18, delay: i * 0.085 });
    tone(synth, { from: 92, to: 46, peak: level, length: 0.3 });
  }

  /** Two blades closing. */
  function snip(synth) {
    hiss(synth, { filter: 'highpass', frequency: 4200, peak: 0.45, length: 0.05 });
    hiss(synth, { filter: 'highpass', frequency: 5200, peak: 0.5, length: 0.06, delay: 0.09 });
    tone(synth, { type: 'square', from: 1900, to: 1200, peak: 0.08, length: 0.07, delay: 0.09 });
  }

  function snap(synth) {
    hiss(synth, { filter: 'highpass', frequency: 3200, peak: 0.6, length: 0.06 });
    tone(synth, { type: 'sawtooth', from: 720, to: 90, peak: 0.28, length: 0.28 });
    hiss(synth, { filter: 'bandpass', frequency: 800, q: 2, peak: 0.25, length: 0.25, delay: 0.04 });
  }

  function tie(synth, index) {
    tone(synth, { type: 'triangle', from: 523 * (1 + index * 0.25), peak: 0.16, length: 0.25, delay: index * 0.12 });
  }

  /** Mittened applause and a swell of voices. */
  function cheer(synth, size) {
    hiss(synth, { filter: 'bandpass', frequency: 900, q: 0.7, peak: 0.12 + size * 0.06, length: 1.6, attack: 0.25 });
    for (let i = 0; i < 14 + size * 8; i++) {
      hiss(synth, { filter: 'bandpass', frequency: 1300 + (i % 5) * 220, q: 4, peak: 0.16, length: 0.05, delay: 0.1 + i * 0.065 + (i % 3) * 0.02 });
    }
  }

  function chime(synth, notes) {
    notes.forEach((note, index) => tone(synth, { type: 'triangle', from: note, peak: 0.18, length: 0.5, delay: index * 0.13 }));
  }

  const click = (synth) => tone(synth, { type: 'triangle', from: 660, to: 440, peak: 0.12, length: 0.08 });

  const thud = (synth) => hiss(synth, { filter: 'lowpass', frequency: 300, peak: 0.4, length: 0.25 });

  YS.effects = Object.freeze({ slide, brush, clack, twang, snap, snip, tie, cheer, chime, click, thud });
})((globalThis.YS = globalThis.YS || {}));
