import type { TextureId } from "@/lib/scene/mapping";
import {
  CROSSFADE_SECONDS,
  FADE_IN_SECONDS,
  FOLEY,
  TEXTURES,
  type Bed,
  type FoleyId,
  type NoiseColor,
  type SoundEvent,
} from "@/lib/audio/textures";

/** Seconds of noise in each looping buffer. Long enough that the loop is not heard. */
const NOISE_SECONDS = 4;

/** Fills a buffer with white, pink, or brown noise. */
function noiseBuffer(ctx: AudioContext, color: NoiseColor): AudioBuffer {
  const length = ctx.sampleRate * NOISE_SECONDS;
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0,
    b1 = 0,
    b2 = 0,
    last = 0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    if (color === "white") data[i] = white * 0.5;
    else if (color === "pink") {
      // Paul Kellet's economical pink noise filter.
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.11;
    } else {
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.5;
    }
  }
  return buffer;
}

/** One playing texture: its beds, its scheduled events, and the gain that fades it. */
interface Voice {
  id: TextureId;
  gain: GainNode;
  stop(): void;
}

/**
 * The ambient sound engine. One instance per page, so two sources never play at once. It
 * plays one texture at a time and crossfades to the next. It never starts on its own: the
 * reader turns sound on, which is also when the browser allows audio.
 */
export class AmbientEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise = new Map<NoiseColor, AudioBuffer>();
  private voice: Voice | null = null;
  private foley: { id: FoleyId; stop(): void } | null = null;
  private volume = 0.6;

  /** Starts audio. Must be called from the reader's tap or click. */
  async start(texture: TextureId): Promise<void> {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
    }
    await this.ctx.resume();
    const now = this.ctx.currentTime;
    this.master!.gain.cancelScheduledValues(now);
    this.master!.gain.setValueAtTime(this.master!.gain.value, now);
    this.master!.gain.linearRampToValueAtTime(this.volume, now + FADE_IN_SECONDS);
    this.setTexture(texture);
  }

  /** Fades out and suspends audio, keeping the engine ready to start again. */
  stop(): void {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + 0.8);
    const ctx = this.ctx;
    setTimeout(() => {
      this.voice?.stop();
      this.voice = null;
      this.foley?.stop();
      this.foley = null;
      void ctx.suspend();
    }, 900);
  }

  setVolume(volume: number): void {
    this.volume = Math.min(1, Math.max(0, volume));
    if (this.ctx && this.master && this.ctx.state === "running") {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.3);
    }
  }

  /** Crossfades to a new texture. Asking for the current one changes nothing. */
  setTexture(texture: TextureId): void {
    const ctx = this.ctx;
    if (!ctx || !this.master || ctx.state !== "running" || this.voice?.id === texture) return;
    const now = ctx.currentTime;
    const old = this.voice;
    if (old) {
      old.gain.gain.cancelScheduledValues(now);
      old.gain.gain.setValueAtTime(old.gain.gain.value, now);
      old.gain.gain.linearRampToValueAtTime(0, now + CROSSFADE_SECONDS);
      setTimeout(() => old.stop(), CROSSFADE_SECONDS * 1000 + 200);
    }
    this.voice = this.buildVoice(ctx, texture);
    this.voice.gain.gain.setValueAtTime(0, now);
    this.voice.gain.gain.linearRampToValueAtTime(1, now + CROSSFADE_SECONDS);
  }

  /** Plays the sound of what the figures are doing, or stops it. */
  setFoley(id: FoleyId | null): void {
    const ctx = this.ctx;
    if (this.foley?.id === id) return;
    this.foley?.stop();
    this.foley = null;
    if (!ctx || !this.master || !id || ctx.state !== "running") return;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 1.5);
    gain.connect(this.master);
    const timers = FOLEY[id].map((event) => this.scheduleEvents(ctx, event, gain));
    this.foley = {
      id,
      stop: () => {
        timers.forEach((t) => t.cancel());
        gain.gain.setTargetAtTime(0, ctx.currentTime, 0.3);
        setTimeout(() => gain.disconnect(), 1500);
      },
    };
  }

  /** Releases the audio device. */
  dispose(): void {
    this.foley?.stop();
    this.foley = null;
    this.voice?.stop();
    this.voice = null;
    void this.ctx?.close();
    this.ctx = null;
    this.master = null;
  }

  private noiseFor(ctx: AudioContext, color: NoiseColor): AudioBuffer {
    let buffer = this.noise.get(color);
    if (!buffer) {
      buffer = noiseBuffer(ctx, color);
      this.noise.set(color, buffer);
    }
    return buffer;
  }

  private buildVoice(ctx: AudioContext, id: TextureId): Voice {
    const gain = ctx.createGain();
    gain.connect(this.master!);
    const recipe = TEXTURES[id];
    const sources: AudioScheduledSourceNode[] = recipe.beds.flatMap((bed) => this.playBed(ctx, bed, gain));
    const timers = recipe.events.map((event) => this.scheduleEvents(ctx, event, gain));
    return {
      id,
      gain,
      stop: () => {
        timers.forEach((t) => t.cancel());
        for (const s of sources) {
          try {
            s.stop();
          } catch {
            // Already stopped.
          }
        }
        gain.disconnect();
      },
    };
  }

  private playBed(ctx: AudioContext, bed: Bed, out: AudioNode): AudioScheduledSourceNode[] {
    const source = ctx.createBufferSource();
    source.buffer = this.noiseFor(ctx, bed.noise);
    source.loop = true;
    // Start each bed at a different point, so two beds of one colour never line up.
    const offset = Math.random() * NOISE_SECONDS;
    const filter = ctx.createBiquadFilter();
    filter.type = bed.filter.type;
    filter.frequency.value = bed.filter.frequency;
    filter.Q.value = bed.filter.q ?? 0.7;
    const level = ctx.createGain();
    level.gain.value = bed.gain;
    source.connect(filter).connect(level).connect(out);
    source.start(ctx.currentTime, offset);
    if (!bed.lfo) return [source];
    const lfo = ctx.createOscillator();
    lfo.frequency.value = bed.lfo.rate;
    const depth = ctx.createGain();
    depth.gain.value = bed.lfo.depth;
    lfo.connect(depth).connect(bed.lfo.target === "gain" ? level.gain : filter.frequency);
    lfo.start();
    return [source, lfo];
  }

  /** Plays an event again and again at random intervals until cancelled. */
  private scheduleEvents(ctx: AudioContext, event: SoundEvent, out: AudioNode): { cancel(): void } {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const next = () => {
      const [min, max] = event.every;
      timer = setTimeout(
        () => {
          if (ctx.state === "running") this.playEvent(ctx, event, out);
          next();
        },
        (min + Math.random() * (max - min)) * 1000,
      );
    };
    next();
    return { cancel: () => timer && clearTimeout(timer) };
  }

  private playEvent(ctx: AudioContext, event: SoundEvent, out: AudioNode): void {
    const now = ctx.currentTime;
    const env = ctx.createGain();
    env.connect(out);
    env.gain.setValueAtTime(0, now);
    const burst = (color: NoiseColor, type: BiquadFilterType, frequency: number, seconds: number, peak: number) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseFor(ctx, color);
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = frequency;
      src.connect(filter).connect(env);
      env.gain.linearRampToValueAtTime(peak, now + Math.min(0.01, seconds / 4));
      env.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
      src.start(now, Math.random() * (NOISE_SECONDS - seconds - 0.1));
      src.stop(now + seconds + 0.05);
      src.onended = () => env.disconnect();
    };
    const tone = (from: number, to: number, seconds: number, peak: number) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(from, now);
      osc.frequency.exponentialRampToValueAtTime(to, now + seconds);
      osc.connect(env);
      env.gain.linearRampToValueAtTime(peak, now + seconds * 0.2);
      env.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
      osc.start(now);
      osc.stop(now + seconds + 0.05);
      osc.onended = () => env.disconnect();
    };
    const g = event.gain * (0.6 + Math.random() * 0.4);
    switch (event.kind) {
      case "drop":
        return burst("white", "bandpass", 3000 + Math.random() * 3000, 0.04, g);
      case "crackle":
        return burst("white", "highpass", 1500 + Math.random() * 2500, 0.02 + Math.random() * 0.04, g);
      case "thunder":
        return burst("brown", "lowpass", 120 + Math.random() * 80, 3 + Math.random() * 2, g);
      case "creak":
        return tone(180 + Math.random() * 60, 140, 0.5, g);
      case "chirp": {
        const base = 2600 + Math.random() * 1600;
        return tone(base, base * (1.3 + Math.random() * 0.4), 0.12 + Math.random() * 0.1, g);
      }
      case "hoof":
        // Two quick knocks, like a hoof striking the road.
        burst("brown", "bandpass", 700, 0.05, g);
        return;
      case "chug":
        return burst("white", "bandpass", 900 + Math.random() * 200, 0.12, g);
      case "whistle":
        return tone(1100, 1180, 1.4, g);
      case "bell":
        return tone(2400 + Math.random() * 600, 2300, 0.35, g);
      case "step":
        return burst("brown", "lowpass", 300, 0.08, g);
      case "flap":
        return burst("pink", "bandpass", 500, 0.18, g);
      case "heartbeat": {
        // Lub-dub: two low thumps close together.
        tone(70, 50, 0.16, g);
        setTimeout(
          () => ctx.state === "running" && this.playEvent(ctx, { ...event, kind: "step", gain: g * 0.6 }, out),
          180,
        );
        return;
      }
      case "cricket": {
        // A cricket is a quick train of short pulses at one pitch.
        const osc = ctx.createOscillator();
        osc.frequency.value = 4200 + Math.random() * 600;
        osc.connect(env);
        for (let i = 0; i < 4; i++) {
          const t = now + i * 0.05;
          env.gain.setValueAtTime(0, t);
          env.gain.linearRampToValueAtTime(g, t + 0.008);
          env.gain.linearRampToValueAtTime(0, t + 0.03);
        }
        osc.start(now);
        osc.stop(now + 0.25);
        osc.onended = () => env.disconnect();
        return;
      }
    }
  }
}
