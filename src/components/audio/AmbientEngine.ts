import { AMBIENCE, FOLEY_RECORDINGS, type Recording, type Track } from "@/lib/audio/library";
import { CROSSFADE_SECONDS, FADE_IN_SECONDS, MUSIC_CROSSFADE_SECONDS, type FoleyId } from "@/lib/audio/textures";
import type { TextureId } from "@/lib/scene/mapping";
import { makeReverb, playSting, STING_SECONDS, type Sting } from "./cues";

/** Emotional cues are rare: at most one in this many seconds, and none right after sound starts. */
const CUE_GAP_SECONDS = 40;
const CUE_QUIET_START_SECONDS = 8;
/** Under narration, music and atmosphere step back to this share so the voice is clear. */
const DUCK_LEVEL = 0.35;
const DUCK_SECONDS = 0.8;
/** Cues sit at this share of the music volume. */
const CUE_LEVEL = 0.6;
/**
 * The opening sting has its own bus at a fixed level, louder than the music, and the rest of
 * the sound waits until it has played: atmosphere and music come up only after it.
 */
const STING_LEVEL = 0.95;
const AFTER_STING_FADE_SECONDS = 2;
/** A cue that could not play at its moment is dropped after this long. */
const LATE_CUE_MS = 4000;
/** When the page is hidden or left, sound fades out this fast and the device is paused. */
const HIDE_FADE_SECONDS = 0.25;

/** A playing recording and the gain that fades it. */
interface Voice {
  key: string;
  gain: GainNode;
  stop(): void;
}

/**
 * The sound engine. One instance per page, so two soundscapes never play at once. It mixes
 * four layers, each with its own volume: the scene's atmosphere (rain, wind, fire), the
 * passage's background music, foley for what the figures are doing, and short cues (the
 * opening sting, emotional cues, the closing score). Music and atmosphere step back under
 * narration, and a gentle compressor keeps the whole mix even. Every change fades slowly,
 * and nothing plays until the reader turns sound on, which is also when the browser allows
 * audio.
 */
export class AmbientEngine {
  private ctx: AudioContext | null = null;
  /** Holds atmosphere, music, and foley back while the opening sting plays. */
  private gate: GainNode | null = null;
  private stingBus: GainNode | null = null;
  private stopTimer: ReturnType<typeof setTimeout> | null = null;
  /** True while the page is hidden; sound resumes when the reader comes back. */
  private hidden = false;
  private listening = false;
  private master: GainNode | null = null;
  private layers: Record<"ambience" | "music" | "foley", GainNode> | null = null;
  private duckBus: GainNode | null = null;
  private cueBus: { level: GainNode; reverb: ConvolverNode } | null = null;
  private ducked = false;
  /** True from the reader turning sound on until they turn it off. */
  private on = false;
  private startedAt = 0;
  private lastCueAt = -Infinity;
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private voices: Record<"ambience" | "music" | "foley", Voice | null> = { ambience: null, music: null, foley: null };
  private volumes = { sounds: 0.6, music: 0.6 };
  private wanted: { texture: TextureId; music: Track | null; musicOwner: string; foley: FoleyId | null } = {
    texture: "none",
    music: null,
    musicOwner: "",
    foley: null,
  };

  /** Starts audio. Must be called from the reader's tap or click. */
  async start(): Promise<void> {
    this.on = true;
    // A stop that is still fading out must not silence the sound that starts now.
    if (this.stopTimer) {
      clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }
    this.listen();
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      // A gentle compressor evens out loud moments so no layer ever jumps out.
      const glue = this.ctx.createDynamicsCompressor();
      glue.threshold.value = -18;
      glue.knee.value = 12;
      glue.ratio.value = 3;
      glue.attack.value = 0.02;
      glue.release.value = 0.4;
      this.master.connect(glue).connect(this.ctx.destination);
      this.gate = this.ctx.createGain();
      this.gate.connect(this.master);
      this.duckBus = this.ctx.createGain();
      this.duckBus.connect(this.gate);
      const layer = (to: AudioNode) => {
        const g = this.ctx!.createGain();
        g.connect(to);
        return g;
      };
      this.layers = { ambience: layer(this.duckBus), music: layer(this.duckBus), foley: layer(this.gate) };
      this.stingBus = this.ctx.createGain();
      this.stingBus.gain.value = STING_LEVEL;
      this.stingBus.connect(this.master);
      const level = this.ctx.createGain();
      level.connect(this.master);
      const reverb = makeReverb(this.ctx);
      reverb.connect(level);
      this.cueBus = { level, reverb };
      this.applyVolumes();
    }
    if (this.hidden) return;
    await this.ctx.resume();
    const now = this.ctx.currentTime;
    this.startedAt = now;
    this.master!.gain.cancelScheduledValues(now);
    this.master!.gain.setValueAtTime(this.master!.gain.value, now);
    this.master!.gain.linearRampToValueAtTime(1, now + FADE_IN_SECONDS);
    // Play whatever the scene asked for before sound was on.
    this.setTexture(this.wanted.texture);
    this.setMusic(this.wanted.music, MUSIC_CROSSFADE_SECONDS, this.wanted.musicOwner);
    this.setFoley(this.wanted.foley);
  }

  /** Fades out and suspends audio, keeping the engine ready to start again. */
  stop(): void {
    this.on = false;
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    this.master.gain.linearRampToValueAtTime(0, now + 0.8);
    const ctx = this.ctx;
    this.stopTimer = setTimeout(() => {
      this.stopTimer = null;
      if (this.on) return;
      for (const layer of ["ambience", "music", "foley"] as const) {
        this.voices[layer]?.stop();
        this.voices[layer] = null;
      }
      void ctx.suspend();
    }, 900);
  }

  /** Pauses with the page: hidden tab, another app, a locked screen, or leaving the page. */
  private listen(): void {
    if (this.listening || typeof document === "undefined") return;
    this.listening = true;
    document.addEventListener("visibilitychange", this.onVisibility);
    window.addEventListener("pagehide", this.onHide);
    window.addEventListener("pageshow", this.onVisibility);
  }

  private onHide = () => this.pageHidden(true);
  private onVisibility = () => this.pageHidden(document.visibilityState === "hidden");

  private pageHidden(hidden: boolean): void {
    if (hidden === this.hidden) return;
    this.hidden = hidden;
    const ctx = this.ctx;
    if (!ctx || !this.master || ctx.state === "closed") return;
    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setValueAtTime(this.master.gain.value, now);
    if (hidden) {
      this.master.gain.linearRampToValueAtTime(0, now + HIDE_FADE_SECONDS);
      setTimeout(() => this.hidden && void ctx.suspend(), HIDE_FADE_SECONDS * 1000 + 50);
    } else if (this.on) {
      void ctx.resume().then(() => {
        const t = ctx.currentTime;
        this.master?.gain.setValueAtTime(0, t);
        this.master?.gain.linearRampToValueAtTime(1, t + FADE_IN_SECONDS / 2);
        // Anything the scene asked for while hidden starts now.
        this.setTexture(this.wanted.texture);
        this.setMusic(this.wanted.music, MUSIC_CROSSFADE_SECONDS, this.wanted.musicOwner);
        this.setFoley(this.wanted.foley);
      });
    }
  }

  /** Whether audio is actually playing (the browser may wait for a tap before allowing it). */
  get running(): boolean {
    return this.ctx?.state === "running";
  }

  /** Volumes for the atmosphere and foley ("sounds") and for the music, each 0 to 1. */
  setVolumes(volumes: { sounds: number; music: number }): void {
    this.volumes = volumes;
    this.applyVolumes();
  }

  /** `fade` overrides the usual slow crossfade, for example to cut quickly between trailers. */
  setTexture(texture: TextureId, fade = CROSSFADE_SECONDS): void {
    this.wanted.texture = texture;
    const recording = AMBIENCE[texture];
    this.play("ambience", recording ? recording.file : "none", recording, fade);
  }

  /**
   * `owner` makes the same track count as new when someone else asks for it (another
   * trailer starts it from the beginning). `fade` overrides the slow musical crossfade.
   */
  setMusic(track: Track | null, fade = MUSIC_CROSSFADE_SECONDS, owner = ""): void {
    this.wanted.music = track;
    this.wanted.musicOwner = owner;
    this.play("music", track ? `${track.id}#${owner}` : "none", track, fade);
  }

  /** The sound of what the figures are doing. Without a good recording it stays silent. */
  setFoley(id: FoleyId | null): void {
    this.wanted.foley = id;
    const recording = id ? (FOLEY_RECORDINGS[id] ?? null) : null;
    this.play(
      "foley",
      recording ? recording.file : "none",
      recording,
      1.5,
      recording?.mode === "pulse" ? recording.every : undefined,
    );
  }

  /**
   * Plays a short cue. The opening sting and the closing score always play; emotional cues
   * are kept rare so they mean something.
   */
  cue(sting: Sting): void {
    const ctx = this.ctx;
    if (!this.on || this.hidden || !ctx || !this.cueBus || ctx.state === "closed") return;
    // Sound was just turned on and the device is still waking: play once it is ready, but
    // only if that is soon. A cue belongs to its moment, never minutes later.
    if (ctx.state !== "running") {
      const asked = Date.now();
      void ctx.resume().then(() => Date.now() - asked < LATE_CUE_MS && this.cue(sting));
      return;
    }
    const now = ctx.currentTime;
    const emotional = sting !== "opening" && sting !== "closing";
    if (emotional && (now - this.lastCueAt < CUE_GAP_SECONDS || now - this.startedAt < CUE_QUIET_START_SECONDS)) return;
    if (emotional) this.lastCueAt = now;
    // Each cue gets its own input, released when it has rung out. The opening sting plays
    // alone on its own louder bus; everything else waits, then fades in after it.
    const input = ctx.createGain();
    input.connect(this.cueBus.level);
    const wet = ctx.createGain();
    wet.connect(this.cueBus.reverb);
    playSting(ctx, input, wet, sting);
    setTimeout(
      () => {
        input.disconnect();
        wet.disconnect();
      },
      (STING_SECONDS[sting] + 3) * 1000,
    );
  }

  /**
   * The opening sting plays on its own player (openingSting.ts); the scene holds back for
   * `seconds` and then fades in after it, so the sting is heard alone.
   */
  holdFor(seconds: number): void {
    const ctx = this.ctx;
    if (!ctx || !this.gate) return;
    const now = ctx.currentTime;
    this.gate.gain.cancelScheduledValues(now);
    this.gate.gain.setValueAtTime(0, now);
    this.gate.gain.setValueAtTime(0, now + seconds);
    this.gate.gain.linearRampToValueAtTime(1, now + seconds + AFTER_STING_FADE_SECONDS);
  }

  /** Music and atmosphere step back while a voice is reading, and return when it stops. */
  setDucked(ducked: boolean): void {
    this.ducked = ducked;
    if (!this.ctx || !this.duckBus) return;
    this.duckBus.gain.setTargetAtTime(ducked ? DUCK_LEVEL : 1, this.ctx.currentTime, DUCK_SECONDS / 3);
  }

  /** Releases the audio device. */
  dispose(): void {
    if (this.stopTimer) clearTimeout(this.stopTimer);
    if (this.listening) {
      document.removeEventListener("visibilitychange", this.onVisibility);
      window.removeEventListener("pagehide", this.onHide);
      window.removeEventListener("pageshow", this.onVisibility);
      this.listening = false;
    }
    this.on = false;
    for (const layer of ["ambience", "music", "foley"] as const) this.voices[layer]?.stop();
    void this.ctx?.close();
    this.ctx = null;
    this.master = null;
    this.layers = null;
    this.duckBus = null;
    this.cueBus = null;
    this.gate = null;
    this.stingBus = null;
  }

  /** How hard it is raining in the text (see rainStrength): the ambience follows it. */
  private weather = 1;
  setWeatherLevel(level: number): void {
    this.weather = Math.min(1.4, Math.max(0.5, level));
    this.applyVolumes();
  }

  /**
   * A single recorded sound the paragraph names (a knock, a bell), over the scene. It sits a
   * little above the ambience so it is heard even at a low sound volume, is silent at zero,
   * and steps back under a reading voice like the rest.
   */
  spot(file: string): void {
    const ctx = this.ctx;
    if (!this.on || this.hidden || !ctx || !this.duckBus || ctx.state !== "running") return;
    void this.load(file).then((buffer) => {
      if (!buffer || !this.on || this.hidden || !this.duckBus) return;
      const gain = ctx.createGain();
      gain.gain.value = Math.min(1, this.volumes.sounds * 4) * 0.9;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(gain).connect(this.duckBus);
      source.onended = () => gain.disconnect();
      source.start();
    });
  }

  private applyVolumes(): void {
    if (!this.ctx || !this.layers) return;
    const t = this.ctx.currentTime;
    this.layers.ambience.gain.setTargetAtTime(Math.min(1, this.volumes.sounds * this.weather), t, 1.5);
    this.layers.foley.gain.setTargetAtTime(this.volumes.sounds, t, 0.3);
    this.layers.music.gain.setTargetAtTime(this.volumes.music, t, 0.3);
    this.cueBus?.level.gain.setTargetAtTime(this.volumes.music * CUE_LEVEL, t, 0.3);
    this.duckBus?.gain.setTargetAtTime(this.ducked ? DUCK_LEVEL : 1, t, 0.1);
  }

  private load(file: string): Promise<AudioBuffer | null> {
    let job = this.buffers.get(file);
    if (!job) {
      const ctx = this.ctx!;
      job = fetch(file)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((data) => ctx.decodeAudioData(data))
        .catch(() => null);
      this.buffers.set(file, job);
    }
    return job;
  }

  /**
   * Crossfades one layer to a recording, looping it, or repeating it every `pulse` seconds.
   * Asking for what is already playing changes nothing.
   */
  private play(
    layer: "ambience" | "music" | "foley",
    key: string,
    recording: Recording | null,
    fade: number,
    pulse?: number,
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.layers || this.hidden || ctx.state !== "running" || this.voices[layer]?.key === key) return;
    const old = this.voices[layer];
    if (old) {
      const now = ctx.currentTime;
      old.gain.gain.cancelScheduledValues(now);
      old.gain.gain.setValueAtTime(old.gain.gain.value, now);
      old.gain.gain.linearRampToValueAtTime(0, now + fade);
      setTimeout(() => old.stop(), fade * 1000 + 200);
    }
    if (!recording) {
      this.voices[layer] = null;
      return;
    }
    const gain = ctx.createGain();
    gain.gain.value = 0;
    gain.connect(this.layers[layer]);
    let stopped = false;
    let source: AudioBufferSourceNode | null = null;
    let timer: ReturnType<typeof setInterval> | null = null;
    const voice: Voice = {
      key,
      gain,
      stop: () => {
        stopped = true;
        if (timer) clearInterval(timer);
        try {
          source?.stop();
        } catch {
          // Already stopped.
        }
        gain.disconnect();
      },
    };
    this.voices[layer] = voice;
    void this.load(recording.file).then((buffer) => {
      if (stopped || !buffer || ctx.state === "closed") return;
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(recording.gain, now + fade);
      const playOnce = (loop: boolean) => {
        const s = ctx.createBufferSource();
        s.buffer = buffer;
        s.loop = loop;
        // MP3 files start with a few milliseconds of encoder silence; skip it so loops never click.
        if (loop) {
          s.loopStart = Math.min(0.05, buffer.duration / 4);
          s.loopEnd = buffer.duration;
        }
        s.connect(gain);
        s.start(ctx.currentTime, loop ? s.loopStart : 0);
        return s;
      };
      if (pulse) {
        // Slightly uneven timing, so repeated steps sound like walking, not a metronome.
        playOnce(false);
        // Steps never pile up while the page is paused.
        timer = setInterval(
          () => !stopped && ctx.state === "running" && playOnce(false),
          pulse * 1000 * (0.95 + Math.random() * 0.1),
        );
      } else source = playOnce(true);
    });
  }
}
