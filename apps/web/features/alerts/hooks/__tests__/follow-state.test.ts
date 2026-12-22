import type { RaceAlert } from '@dorsal/schemas';
import { describe, expect, it } from 'vitest';
import { exactAlertOf, followStateOf } from '../use-race-alerts';

function alert(race_name: string, active = true): RaceAlert {
  return {
    id: crypto.randomUUID(),
    race_name,
    active,
    created_at: '2026-12-22T08:00:00.000000',
    last_notified_at: null,
  };
}

describe('followStateOf', () => {
  it('is idle without alerts', () => {
    expect(followStateOf([], 'Maratón Valencia')).toEqual({ kind: 'idle' });
  });

  it('is following when an active alert has the same normalized name', () => {
    const mine = alert('maraton  valencia');
    expect(followStateOf([mine], 'Maratón Valencia')).toEqual({ kind: 'following', alert: mine });
  });

  it('is covered when only a more general alert matches the race', () => {
    const general = alert('valencia');
    expect(followStateOf([general], '10K Valencia Ibercaja')).toEqual({
      kind: 'covered',
      alert: general,
    });
  });

  it('prefers the exact alert over a general one', () => {
    const general = alert('valencia');
    const exact = alert('Maratón Valencia');
    expect(followStateOf([general, exact], 'Maratón Valencia')).toEqual({
      kind: 'following',
      alert: exact,
    });
  });

  it('ignores paused alerts and more specific ones', () => {
    expect(followStateOf([alert('Maratón Valencia', false)], 'Maratón Valencia')).toEqual({
      kind: 'idle',
    });
    expect(followStateOf([alert('10k valencia')], 'Maratón Valencia')).toEqual({ kind: 'idle' });
  });
});

describe('exactAlertOf', () => {
  it('finds the same race even when paused', () => {
    const paused = alert('Maratón Valencia', false);
    expect(exactAlertOf([alert('Zegama'), paused], 'maraton valencia')).toBe(paused);
    expect(exactAlertOf([alert('Zegama')], 'maraton valencia')).toBeUndefined();
  });
});
