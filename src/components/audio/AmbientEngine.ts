import { AMBIENCE, FOLEY_RECORDINGS, type Recording, type Track } from "@/lib/audio/library";
import { CROSSFADE_SECONDS, FADE_IN_SECONDS, MUSIC_CROSSFADE_SECONDS, type FoleyId } from "@/lib/audio/textures";
import type { TextureId } from "@/lib/scene/mapping";

/** A playing recording and the gain that fades it. */
interface Voice {
  key: string;
  gain: GainNode;
  stop(): void;
}

/**
 * The sound engine. One instance per page, so two soundscapes never play at once. It mixes
 * three layers, each with its own volume: the scene's atmosphere (rain, wind, fire), the
 * chapter's background music, and foley for what the figures are doing. Every change fades
 * slowly, and nothing plays until the reader turns sound on, which is also when the browser
 * allows audio.
 */
export class AmbientEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private layers: Record<"ambience" | "music" | "foley", GainNode> | null = null;
  private buffers = new Map<string, Promise<AudioBuffer | null>>();
  private voices: Record<"ambience" | "music" | "foley", Voice | null> = { ambience: null, music: null, foley: null };
  private volumes = { sounds: 0.6, music: 0.6 };
  private wanted: { texture: TextureId; music: Track | null; foley: FoleyId | null } = {
    texture: "none",
    music: null,
    foley: null,
  };

  /** Starts audio. Must be called from the reader's tap or click. */
  async start(): Promise<void> {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
      const layer = () => {
        const g = this.ctx!.createGain();
        g.connect(this.master!);
        return g;
      };
      this.layers = { ambience: layer(), music: layer(), foley: layer() };
      this.applyVolumes();
    }
    await this.ctx.resume();
    const now = this.ctx.currentTime;
    this.master!.gain.cancelScheduledValues(now);
    this.master!.gain.setValueAtTime(this.master!.gain.value, now);
    this.master!.gain.linearRampToValueAtTime(1, now + FADE_IN_SECONDS);
    // Play whatever the scene asked for before sound was on.
    this.setTexture(this.wanted.texture);
    this.setMusic(this.wanted.music);
    this.setFoley(this.wanted.foley);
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
      for (const layer of ["ambience", "music", "foley"] as const) {
        this.voices[layer]?.stop();
        this.voices[layer] = null;
      }
      void ctx.suspend();
    }, 900);
  }

  /** Volumes for the atmosphere and foley ("sounds") and for the music, each 0 to 1. */
  setVolumes(volumes: { sounds: number; music: number }): void {
    this.volumes = volumes;
    this.applyVolumes();
  }

  setTexture(texture: TextureId): void {
    this.wanted.texture = texture;
    const recording = AMBIENCE[texture];
    this.play("ambience", recording ? recording.file : "none", recording, CROSSFADE_SECONDS);
  }

  setMusic(track: Track | null): void {
    this.wanted.music = track;
    this.play("music", track?.id ?? "none", track, MUSIC_CROSSFADE_SECONDS);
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

  /** Releases the audio device. */
  dispose(): void {
    for (const layer of ["ambience", "music", "foley"] as const) this.voices[layer]?.stop();
    void this.ctx?.close();
    this.ctx = null;
    this.master = null;
    this.layers = null;
  }

  private applyVolumes(): void {
    if (!this.ctx || !this.layers) return;
    const t = this.ctx.currentTime;
    this.layers.ambience.gain.setTargetAtTime(this.volumes.sounds, t, 0.3);
    this.layers.foley.gain.setTargetAtTime(this.volumes.sounds, t, 0.3);
    this.layers.music.gain.setTargetAtTime(this.volumes.music, t, 0.3);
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
    if (!ctx || !this.layers || ctx.state !== "running" || this.voices[layer]?.key === key) return;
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
        timer = setInterval(() => !stopped && playOnce(false), pulse * 1000 * (0.95 + Math.random() * 0.1));
      } else source = playOnce(true);
    });
  }
}
