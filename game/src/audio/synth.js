// The sound desk: one audio context, a noise source and two small building
// blocks that every effect is made from.
(function (YS) {
  'use strict';

  function createSynth() {
    return { context: null, master: null, noise: null, muted: false };
  }

  /** Browsers only allow sound after a click or key press. */
  function wakeSynth(synth) {
    if (synth.context) {
      if (synth.context.state === 'suspended') synth.context.resume();
      return;
    }
    const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Context) return;
    const context = new Context();
    synth.context = context;
    synth.master = context.createGain();
    synth.master.gain.value = synth.muted ? 0 : 0.8;
    synth.master.connect(context.destination);
    const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const data = buffer.getChannelData(0);
    const random = YS.random.createRandom(67);
    for (let i = 0; i < data.length; i++) data[i] = random.next() * 2 - 1;
    synth.noise = buffer;
  }

  function setMuted(synth, muted) {
    synth.muted = muted;
    if (synth.master) synth.master.gain.value = muted ? 0 : 0.8;
  }

  /** A pitched voice with a fast attack and an exponential tail. */
  function tone(synth, options) {
    const { context, master } = synth;
    if (!context) return;
    const { type = 'sine', from, to = from, peak = 0.2, length = 0.2, delay = 0, attack = 0.005 } = options;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, to), start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(gain).connect(master);
    oscillator.start(start);
    oscillator.stop(start + length + 0.02);
  }

  /** A burst of filtered noise. */
  function hiss(synth, options) {
    const { context, master, noise } = synth;
    if (!context) return;
    const { filter = 'bandpass', frequency = 1000, q = 1, peak = 0.2, length = 0.15, delay = 0, attack = 0.004 } = options;
    const start = context.currentTime + delay;
    const source = context.createBufferSource();
    source.buffer = noise;
    const band = context.createBiquadFilter();
    band.type = filter;
    band.frequency.value = frequency;
    band.Q.value = q;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    source.connect(band).connect(gain).connect(master);
    source.start(start, (delay + frequency * 0.0007) % 1);
    source.stop(start + length + 0.02);
  }

  YS.synth = Object.freeze({ createSynth, wakeSynth, setMuted, tone, hiss });
})((globalThis.YS = globalThis.YS || {}));
