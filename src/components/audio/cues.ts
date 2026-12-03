import type { Cue } from "@/lib/audio/score";

/**
 * BrainCandy's own short musical sounds, synthesized in the browser (original, no files):
 *
 * - the opening sting as the curtains part: two timpani strokes ("ta-dum"), a low boom, a
 *   brass-like chord that swells open, and a small sparkle of candy bells;
 * - emotional cues where the story turns: tension, intimacy, revelation, reflection;
 * - the closing score at the end of the book: a warm resolved chord and a last bell.
 *
 * Each sound is quiet in the mix, passes through a shared room reverb, and cleans up its own
 * nodes when it ends.
 */
export type Sting = "opening" | "closing" | Cue;

const note = (semitonesFromA4: number) => 440 * 2 ** (semitonesFromA4 / 12);
// Notes used below, as frequencies.
const D2 = note(-31);
const A2 = note(-24);
const D3 = note(-19);
const Fs3 = note(-15);
const A3 = note(-12);
const D4 = note(-7);
const F3 = note(-16);
const C4 = note(-9);
const E4 = note(-5);
const A4 = note(0);
const D5 = note(5);
const Fs5 = note(9);
const A5 = note(12);

/** A short room: stereo noise that dies away over `seconds`. */
export function makeReverb(ctx: BaseAudioContext, seconds = 2.4): ConvolverNode {
  const length = Math.floor(ctx.sampleRate * seconds);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3;
  }
  const convolver = ctx.createConvolver();
  convolver.buffer = impulse;
  return convolver;
}

interface Out {
  ctx: BaseAudioContext;
  dry: AudioNode;
  wet: AudioNode;
}

/**
 * An envelope gain: rises to `peak` in `attack` seconds, holds near it for `hold` seconds
 * (easing to 70%), then dies away over `decay`.
 */
function envelope({ ctx }: Out, at: number, peak: number, attack: number, decay: number, hold = 0): GainNode {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + attack);
  if (hold > 0) g.gain.exponentialRampToValueAtTime(peak * 0.7, at + attack + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + hold + decay);
  return g;
}

function send(out: Out, node: AudioNode, wet: number) {
  const dry = out.ctx.createGain();
  dry.gain.value = 1 - wet * 0.5;
  const toWet = out.ctx.createGain();
  toWet.gain.value = wet;
  node.connect(dry).connect(out.dry);
  node.connect(toWet).connect(out.wet);
}

function oscillator(out: Out, type: OscillatorType, frequency: number, at: number, seconds: number, detune = 0) {
  const osc = out.ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, at);
  osc.detune.value = detune;
  osc.start(at);
  osc.stop(at + seconds + 0.1);
  return osc;
}

function noise(out: Out, at: number, seconds: number): AudioBufferSourceNode {
  const length = Math.ceil(out.ctx.sampleRate * seconds);
  const buffer = out.ctx.createBuffer(1, length, out.ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const source = out.ctx.createBufferSource();
  source.buffer = buffer;
  source.start(at);
  return source;
}

/** A timpani stroke: a tuned drum with a short pitch drop, overtones, and the mallet's thud. */
function timpani(out: Out, at: number, pitch: number, level: number, decay: number) {
  const body = envelope(out, at, level, 0.006, decay);
  const osc = oscillator(out, "sine", pitch * 1.35, at, decay + 0.1);
  osc.frequency.exponentialRampToValueAtTime(pitch, at + 0.07);
  osc.connect(body);
  for (const [ratio, share] of [
    [1.5, 0.35],
    [1.98, 0.2],
  ] as const) {
    const partial = envelope(out, at, level * share, 0.006, decay * 0.45);
    oscillator(out, "sine", pitch * ratio, at, decay).connect(partial);
    send(out, partial, 0.35);
  }
  const mallet = envelope(out, at, level * 0.5, 0.002, 0.09);
  const band = out.ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 180;
  band.Q.value = 0.8;
  noise(out, at, 0.15).connect(band).connect(mallet);
  send(out, body, 0.35);
  send(out, mallet, 0.2);
}

/** A brass-like chord: detuned saws through a filter that opens as the chord swells. */
function brass(out: Out, at: number, notes: number[], level: number, seconds: number, open = 2600) {
  const filter = out.ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(260, at);
  filter.frequency.exponentialRampToValueAtTime(open, at + 0.35);
  filter.frequency.exponentialRampToValueAtTime(open * 0.4, at + seconds);
  const amp = envelope(out, at, level, 0.09, seconds * 0.55, seconds * 0.45);
  filter.connect(amp);
  for (const frequency of notes)
    for (const detune of [-7, 0, 6]) {
      const voice = out.ctx.createGain();
      voice.gain.value = 1 / (notes.length * 3);
      oscillator(out, "sawtooth", frequency, at, seconds + 0.2, detune)
        .connect(voice)
        .connect(filter);
    }
  send(out, amp, 0.45);
}

/** A soft pad: sine and triangle voices with a slow rise. */
function pad(out: Out, at: number, notes: number[], level: number, attack: number, seconds: number) {
  const amp = envelope(out, at, level, attack, seconds * 0.6, seconds * 0.4);
  for (const frequency of notes) {
    const voice = out.ctx.createGain();
    voice.gain.value = 1 / notes.length;
    oscillator(out, "triangle", frequency, at, attack + seconds, -4).connect(voice);
    oscillator(out, "sine", frequency * 2, at, attack + seconds, 3).connect(voice);
    voice.connect(amp);
  }
  send(out, amp, 0.55);
}

/** A bell: a sine with the slightly out-of-tune overtones that make metal ring. */
function bell(out: Out, at: number, frequency: number, level: number, decay = 1.6) {
  for (const [ratio, share, length] of [
    [1, 1, decay],
    [2.76, 0.35, decay * 0.5],
    [5.4, 0.15, decay * 0.25],
  ] as const) {
    const amp = envelope(out, at, level * share, 0.004, length);
    oscillator(out, "sine", frequency * ratio, at, length).connect(amp);
    send(out, amp, 0.6);
  }
}

/** A plucked, piano-like note: a triangle that fades quickly. */
function pluck(out: Out, at: number, frequency: number, level: number) {
  const amp = envelope(out, at, level, 0.005, 2.2);
  const tone = out.ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.setValueAtTime(3000, at);
  tone.frequency.exponentialRampToValueAtTime(700, at + 1.5);
  oscillator(out, "triangle", frequency, at, 2.3).connect(tone).connect(amp);
  send(out, amp, 0.5);
}

/** A low, uneasy drone: two close tones beating against each other under rising air. */
function drone(out: Out, at: number, level: number, seconds: number) {
  const amp = out.ctx.createGain();
  amp.gain.setValueAtTime(0.0001, at);
  amp.gain.exponentialRampToValueAtTime(level, at + seconds * 0.55);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
  oscillator(out, "sine", A2 / 2, at, seconds).connect(amp);
  oscillator(out, "sine", A2 / 2, at, seconds, 32).connect(amp);
  const air = out.ctx.createBiquadFilter();
  air.type = "bandpass";
  air.frequency.setValueAtTime(300, at);
  air.frequency.exponentialRampToValueAtTime(1400, at + seconds * 0.6);
  air.Q.value = 3;
  const airLevel = out.ctx.createGain();
  airLevel.gain.value = 0.25;
  noise(out, at, seconds).connect(air).connect(airLevel).connect(amp);
  send(out, amp, 0.5);
}

/**
 * Suspense before the hit: air and tremolo strings rising over a low drone, getting louder
 * and brighter, cut off just before the "ta".
 */
function riser(out: Out, at: number, seconds: number) {
  const end = at + seconds;
  const air = out.ctx.createBiquadFilter();
  air.type = "bandpass";
  air.Q.value = 1.4;
  air.frequency.setValueAtTime(220, at);
  air.frequency.exponentialRampToValueAtTime(3600, end);
  const airLevel = out.ctx.createGain();
  airLevel.gain.setValueAtTime(0.0001, at);
  airLevel.gain.exponentialRampToValueAtTime(0.32, end - 0.04);
  airLevel.gain.linearRampToValueAtTime(0, end);
  noise(out, at, seconds + 0.05)
    .connect(air)
    .connect(airLevel);
  send(out, airLevel, 0.4);

  // Strings: a tight, uneasy cluster (D and E flat) with a fast tremolo, rising in pitch.
  const strings = out.ctx.createGain();
  strings.gain.setValueAtTime(0.0001, at);
  strings.gain.exponentialRampToValueAtTime(0.22, end - 0.04);
  strings.gain.linearRampToValueAtTime(0, end);
  const tremolo = out.ctx.createGain();
  tremolo.gain.value = 0.5;
  const lfo = oscillator(out, "sine", 11, at, seconds);
  const depth = out.ctx.createGain();
  depth.gain.value = 0.5;
  lfo.connect(depth).connect(tremolo.gain);
  const tone = out.ctx.createBiquadFilter();
  tone.type = "lowpass";
  tone.frequency.setValueAtTime(900, at);
  tone.frequency.exponentialRampToValueAtTime(4200, end);
  for (const f of [D3, note(-18), D4]) {
    const osc = oscillator(out, "sawtooth", f, at, seconds, 0);
    osc.frequency.exponentialRampToValueAtTime(f * 1.06, end);
    osc.connect(tone);
  }
  tone.connect(tremolo).connect(strings);
  send(out, strings, 0.35);

  // The drone underneath, tightening.
  const drone = out.ctx.createGain();
  drone.gain.setValueAtTime(0.0001, at);
  drone.gain.exponentialRampToValueAtTime(0.4, end - 0.04);
  drone.gain.linearRampToValueAtTime(0, end);
  const sub = oscillator(out, "sine", D2 / 2, at, seconds);
  sub.frequency.exponentialRampToValueAtTime(D2 * 0.6, end);
  sub.connect(drone);
  send(out, drone, 0.1);
}

/** The low boom under the big hit: a deep sine that drops in pitch. */
function boom(out: Out, at: number, level: number) {
  const amp = envelope(out, at, level, 0.005, 2.2);
  const osc = oscillator(out, "sine", 64, at, 2.3);
  osc.frequency.exponentialRampToValueAtTime(36, at + 0.5);
  osc.connect(amp);
  send(out, amp, 0.15);
}

/** A soft cymbal wash: bright noise that blooms and fades. */
function crash(out: Out, at: number, level: number) {
  const high = out.ctx.createBiquadFilter();
  high.type = "highpass";
  high.frequency.value = 5200;
  const amp = envelope(out, at, level, 0.01, 1.8);
  noise(out, at, 2).connect(high).connect(amp);
  send(out, amp, 0.6);
}

/** How long each sound rings, so its nodes can be released afterwards. */
export const STING_SECONDS: Record<Sting, number> = {
  opening: 6.5,
  closing: 7,
  tension: 5,
  intimacy: 5,
  revelation: 4,
  reflection: 4,
};

/** Plays one sound into `dry` (direct) and `wet` (reverb) at the context's current time. */
export function playSting(
  ctx: BaseAudioContext,
  dry: AudioNode,
  wet: AudioNode,
  sting: Sting,
  start = ctx.currentTime,
) {
  const out: Out = { ctx, dry, wet };
  const t = start + 0.05;
  switch (sting) {
    case "opening": {
      // Suspense rising, a breath of silence, then "ta" … "DUM" with the chord blooming
      // open over a deep boom, and the candy bells on top.
      riser(out, t, 1.3);
      const ta = t + 1.38;
      const dum = ta + 0.27;
      timpani(out, ta, D2 * 2, 0.42, 0.45);
      brass(out, ta, [D3, A3], 0.12, 0.25, 1800);
      timpani(out, dum, D2, 0.5, 2.1);
      boom(out, dum, 0.42);
      crash(out, dum, 0.12);
      brass(out, dum, [D3, A3, D4, Fs3 * 2, A4], 0.24, 3.2, 3200);
      brass(out, dum, [D2, A2], 0.14, 2.8, 900);
      [D5, Fs5, A5, D5 * 2].forEach((f, i) => bell(out, dum + 0.5 + i * 0.09, f, 0.06, 1.6));
      break;
    }
    case "closing":
      timpani(out, t, D2, 0.3, 1.6);
      brass(out, t + 0.05, [D3, A3, D4, Fs3 * 2], 0.2, 4.5, 1800);
      pad(out, t + 0.05, [D3, Fs3, A3, D4], 0.12, 1.2, 5);
      bell(out, t + 2.2, D5, 0.05, 2.6);
      break;
    case "tension":
      drone(out, t, 0.14, 4.5);
      timpani(out, t + 3.1, D2 * 0.94, 0.25, 1.2);
      break;
    case "intimacy":
      pad(out, t, [F3, A3, C4, E4], 0.14, 1.4, 3.4);
      break;
    case "revelation":
      [A4, Fs5, A5, D5 * 2].forEach((f, i) => bell(out, t + i * 0.16, f, 0.06, 1.8));
      pad(out, t, [D4, A4], 0.05, 0.6, 2.6);
      break;
    case "reflection":
      pluck(out, t, A4, 0.12);
      pluck(out, t + 0.55, E4, 0.1);
      break;
  }
}
