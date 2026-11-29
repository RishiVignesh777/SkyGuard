export type SoundEffectId =
  | 'shoot'
  | 'enemy_defeat'
  | 'boss_defeat'
  | 'player_hit'
  | 'shield_activate'
  | 'boss_windup'
  | 'stage_clear'
  | 'boss_incoming'
  | 'low_life_pulse'
  | 'game_over';

export type SoundWaveform = 'sine' | 'triangle' | 'square' | 'sawtooth';

export interface ToneStep {
  waveform: SoundWaveform;
  startFreq: number;
  endFreq: number;
  durationSec: number;
  delaySec: number;
  gain: number;
}

export const LOW_LIFE_BEEP_INTERVAL_SEC = 1 / 0.9;
export const LOW_LIFE_BEEP_INITIAL_DELAY_SEC = LOW_LIFE_BEEP_INTERVAL_SEC * 0.5;

export interface LowLifeBeepState {
  active: boolean;
  timer: number;
}

export function createLowLifeBeepState(): LowLifeBeepState {
  return {
    active: false,
    timer: 0,
  };
}

export function resetLowLifeBeepState(state: LowLifeBeepState): void {
  state.active = false;
  state.timer = 0;
}

export function stepLowLifeBeepTimer(
  state: LowLifeBeepState,
  lowLifeActive: boolean,
  dt: number
): boolean {
  if (!lowLifeActive) {
    resetLowLifeBeepState(state);
    return false;
  }

  if (!state.active) {
    state.active = true;
    state.timer = LOW_LIFE_BEEP_INITIAL_DELAY_SEC;
    return false;
  }

  state.timer -= Math.max(0, dt);
  if (state.timer <= 0) {
    state.timer += LOW_LIFE_BEEP_INTERVAL_SEC;
    return true;
  }

  return false;
}

export const SOUND_RECIPES: Record<SoundEffectId, readonly ToneStep[]> = {
  shoot: [
    {
      waveform: 'triangle',
      startFreq: 760,
      endFreq: 260,
      durationSec: 0.075,
      delaySec: 0,
      gain: 0.09,
    },
  ],
  enemy_defeat: [
    {
      waveform: 'square',
      startFreq: 420,
      endFreq: 140,
      durationSec: 0.09,
      delaySec: 0,
      gain: 0.07,
    },
    {
      waveform: 'sine',
      startFreq: 560,
      endFreq: 840,
      durationSec: 0.07,
      delaySec: 0.04,
      gain: 0.08,
    },
  ],
  boss_defeat: [
    {
      waveform: 'triangle',
      startFreq: 523.25,
      endFreq: 523.25,
      durationSec: 0.11,
      delaySec: 0,
      gain: 0.14,
    },
    {
      waveform: 'triangle',
      startFreq: 659.25,
      endFreq: 659.25,
      durationSec: 0.11,
      delaySec: 0.1,
      gain: 0.14,
    },
    {
      waveform: 'triangle',
      startFreq: 783.99,
      endFreq: 783.99,
      durationSec: 0.12,
      delaySec: 0.2,
      gain: 0.14,
    },
    {
      waveform: 'sine',
      startFreq: 1046.5,
      endFreq: 1046.5,
      durationSec: 0.26,
      delaySec: 0.31,
      gain: 0.16,
    },
  ],
  player_hit: [
    {
      waveform: 'sawtooth',
      startFreq: 210,
      endFreq: 85,
      durationSec: 0.17,
      delaySec: 0,
      gain: 0.11,
    },
  ],
  shield_activate: [
    {
      waveform: 'sine',
      startFreq: 360,
      endFreq: 880,
      durationSec: 0.18,
      delaySec: 0,
      gain: 0.11,
    },
    {
      waveform: 'triangle',
      startFreq: 540,
      endFreq: 1080,
      durationSec: 0.14,
      delaySec: 0.05,
      gain: 0.07,
    },
  ],
  boss_windup: [
    {
      waveform: 'sawtooth',
      startFreq: 260,
      endFreq: 620,
      durationSec: 0.22,
      delaySec: 0,
      gain: 0.09,
    },
  ],
  stage_clear: [
    {
      waveform: 'triangle',
      startFreq: 523.25,
      endFreq: 523.25,
      durationSec: 0.09,
      delaySec: 0,
      gain: 0.11,
    },
    {
      waveform: 'triangle',
      startFreq: 659.25,
      endFreq: 659.25,
      durationSec: 0.09,
      delaySec: 0.08,
      gain: 0.11,
    },
    {
      waveform: 'triangle',
      startFreq: 783.99,
      endFreq: 783.99,
      durationSec: 0.18,
      delaySec: 0.16,
      gain: 0.12,
    },
  ],
  boss_incoming: [
    {
      waveform: 'sawtooth',
      startFreq: 310,
      endFreq: 195,
      durationSec: 0.2,
      delaySec: 0,
      gain: 0.1,
    },
    {
      waveform: 'sawtooth',
      startFreq: 260,
      endFreq: 175,
      durationSec: 0.25,
      delaySec: 0.22,
      gain: 0.1,
    },
  ],
  low_life_pulse: [
    {
      waveform: 'sine',
      startFreq: 540,
      endFreq: 420,
      durationSec: 0.1,
      delaySec: 0,
      gain: 0.085,
    },
  ],
  game_over: [
    {
      waveform: 'triangle',
      startFreq: 392,
      endFreq: 349.23,
      durationSec: 0.14,
      delaySec: 0,
      gain: 0.12,
    },
    {
      waveform: 'triangle',
      startFreq: 329.63,
      endFreq: 261.63,
      durationSec: 0.24,
      delaySec: 0.15,
      gain: 0.12,
    },
  ],
};
