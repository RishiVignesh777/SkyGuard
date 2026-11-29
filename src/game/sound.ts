import { SOUND_RECIPES, type SoundEffectId } from './soundLogic';

type AudioContextConstructor = typeof AudioContext;

function getAudioContextConstructor(): AudioContextConstructor | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as Window & {
    AudioContext?: AudioContextConstructor;
    webkitAudioContext?: AudioContextConstructor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

export class SoundController {
  private ctx: AudioContext | null = null;
  private muted = false;
  public playedCount = 0;
  public lastEffect: SoundEffectId | '' = '';

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
  }

  public unlock(): void {
    if (this.muted) {
      return;
    }
    try {
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
    } catch {
      // Gracefully ignore audio initialization failures in restricted environments
    }
  }

  public play(effect: SoundEffectId): void {
    if (this.muted) {
      return;
    }

    this.playedCount += 1;
    this.lastEffect = effect;

    try {
      const ctx = this.ensureContext();
      if (!ctx) {
        return;
      }
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }

      const recipe = SOUND_RECIPES[effect];
      const baseTime = ctx.currentTime;

      for (let i = 0; i < recipe.length; i += 1) {
        const step = recipe[i];
        const startAt = baseTime + step.delaySec;
        const endAt = startAt + Math.max(0.02, step.durationSec);

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = step.waveform;
        osc.frequency.setValueAtTime(Math.max(20, step.startFreq), startAt);
        if (step.endFreq !== step.startFreq) {
          osc.frequency.exponentialRampToValueAtTime(
            Math.max(20, step.endFreq),
            endAt
          );
        }

        gain.gain.setValueAtTime(0.0001, startAt);
        gain.gain.linearRampToValueAtTime(step.gain, startAt + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, endAt);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(startAt);
        osc.stop(endAt + 0.01);
      }
    } catch {
      // Never allow audio synthesis errors to interrupt gameplay
    }
  }

  private ensureContext(): AudioContext | null {
    if (this.ctx) {
      return this.ctx;
    }
    const Ctor = getAudioContextConstructor();
    if (!Ctor) {
      return null;
    }
    this.ctx = new Ctor();
    return this.ctx;
  }
}

export const soundEngine = new SoundController();
