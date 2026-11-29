import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createLowLifeBeepState,
  LOW_LIFE_BEEP_INITIAL_DELAY_SEC,
  LOW_LIFE_BEEP_INTERVAL_SEC,
  resetLowLifeBeepState,
  SOUND_RECIPES,
  stepLowLifeBeepTimer,
  type SoundEffectId,
} from './soundLogic';

test('SOUND_RECIPES defines valid bounded synthesis parameters for every game action', () => {
  const requiredEffects: SoundEffectId[] = [
    'shoot',
    'enemy_defeat',
    'boss_defeat',
    'player_hit',
    'shield_activate',
    'boss_windup',
    'stage_clear',
    'boss_incoming',
    'low_life_pulse',
    'game_over',
  ];

  for (const id of requiredEffects) {
    const steps = SOUND_RECIPES[id];
    assert.ok(Array.isArray(steps) && steps.length > 0, `recipe missing for ${id}`);
    for (const step of steps) {
      assert.ok(step.startFreq >= 20 && step.endFreq >= 20);
      assert.ok(step.durationSec > 0 && step.durationSec <= 0.5);
      assert.ok(step.gain > 0 && step.gain <= 0.25);
      assert.ok(step.delaySec >= 0);
    }
  }
});

test('stepLowLifeBeepTimer syncs pulse beeps to low-life warning and stops immediately when inactive', () => {
  const state = createLowLifeBeepState();

  assert.equal(stepLowLifeBeepTimer(state, false, 0.5), false);
  assert.equal(state.active, false);

  // Entering low-life arms the initial pulse delay without immediately colliding with player_hit
  assert.equal(stepLowLifeBeepTimer(state, true, 0.016), false);
  assert.equal(state.active, true);

  // Fires once the initial half-period delay elapses
  assert.equal(
    stepLowLifeBeepTimer(state, true, LOW_LIFE_BEEP_INITIAL_DELAY_SEC + 0.01),
    true
  );

  // Does not re-fire until the full pulse interval elapses
  assert.equal(stepLowLifeBeepTimer(state, true, 0.3), false);
  assert.equal(
    stepLowLifeBeepTimer(state, true, LOW_LIFE_BEEP_INTERVAL_SEC),
    true
  );

  // Stops and resets immediately when low-life ends (lives increase or run ends)
  assert.equal(stepLowLifeBeepTimer(state, false, 0.016), false);
  assert.equal(state.active, false);
  assert.equal(state.timer, 0);

  resetLowLifeBeepState(state);
  assert.equal(state.active, false);
});
