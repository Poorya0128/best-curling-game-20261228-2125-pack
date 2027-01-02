// "The Fair on the Ice": an original waltz for a small music box.
(function (YS) {
  'use strict';

  const { tone } = YS.synth;

  // Semitones above D4, one bar per row of three beats; null is a rest.
  const MELODY = [
    [0, 4, 7], [9, null, 7], [5, 4, 2], [4, null, null],
    [2, 5, 9], [12, null, 9], [7, 5, 4], [2, null, null],
    [0, 4, 7], [12, 11, 9], [7, 9, 4], [5, null, 9],
    [7, 4, 0], [2, 4, 5], [2, null, -1], [0, null, null],
  ];
  const BASS = [-12, -12, -7, -12, -10, -10, -5, -10, -12, -7, -12, -7, -5, -10, -5, -12];
  const BEAT = 0.46;

  const pitch = (semitones) => 293.66 * Math.pow(2, semitones / 12);

  function createMusic() {
    return { beat: 0, next: 0, on: true };
  }

  /** Schedules the notes that fall due; call once a frame. */
  function playMusic(music, synth, level = 1) {
    const { context } = synth;
    if (!context || !music.on || synth.muted) return;
    if (music.next < context.currentTime) music.next = context.currentTime + 0.1;
    while (music.next < context.currentTime + 0.25) {
      const bar = Math.floor(music.beat / 3) % MELODY.length;
      const step = music.beat % 3;
      const delay = music.next - context.currentTime;
      const note = MELODY[bar][step];
      if (note !== null) {
        tone(synth, { from: pitch(note + 12), peak: 0.055 * level, length: 1.1, delay });
        tone(synth, { from: pitch(note + 31), peak: 0.012 * level, length: 0.4, delay });
      }
      if (step === 0) tone(synth, { type: 'triangle', from: pitch(BASS[bar]), peak: 0.05 * level, length: 1.3, delay });
      music.beat++;
      music.next += BEAT;
    }
  }

  YS.musicBox = Object.freeze({ createMusic, playMusic });
})((globalThis.YS = globalThis.YS || {}));
