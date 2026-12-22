import { describe, expect, it } from 'vitest';
import {
  CreateRaceAlertInput,
  RACE_ALERT_LIMIT,
  RaceAlert,
  RaceAlertList,
  hasEnoughRaceNameChars,
  normalizeRaceName,
  raceAlertMatches,
} from '../alert';

const ALERT = {
  id: '1869a9c2-945a-4056-8702-da6a4790c5c0',
  race_name: 'Maratón Valencia',
  active: true,
  created_at: '2026-12-22T08:36:49.296502',
  last_notified_at: null,
};

describe('normalizeRaceName', () => {
  // Mismos casos que `TestNormalizeRaceName` del back: las dos claves tienen que coincidir.
  it.each([
    ['Maratón Valencia', 'maraton valencia'],
    ['  MARATÓN   VALENCIA!! ', 'maraton valencia'],
    ['10K Valencia Ibercaja', '10k valencia ibercaja'],
    ['Mitja Marató de Sitges', 'mitja marato de sitges'],
    ['Zegama-Aizkorri', 'zegama aizkorri'],
    ['Behobia / San Sebastián', 'behobia san sebastian'],
    ['ñandú', 'nandu'],
    ['!!!', ''],
  ])('turns %j into %j', (name, expected) => {
    expect(normalizeRaceName(name)).toBe(expected);
  });
});

describe('hasEnoughRaceNameChars', () => {
  it.each(['', '  ', 'ab', 'a b', '!!!', '-- --'])('rejects %j', (name) => {
    expect(hasEnoughRaceNameChars(name)).toBe(false);
  });
  it.each(['10K', 'abc', 'Ibiza'])('accepts %j', (name) => {
    expect(hasEnoughRaceNameChars(name)).toBe(true);
  });
});

describe('raceAlertMatches', () => {
  it('matches when the alert appears in the race as whole words', () => {
    expect(raceAlertMatches('valencia', 'Maratón Valencia 2027')).toBe(true);
    expect(raceAlertMatches('MARATON valencia', 'Maratón Valencia Trinidad Alfonso')).toBe(true);
    expect(raceAlertMatches('Zegama-Aizkorri', 'zegama aizkorri')).toBe(true);
  });

  it('does not match a more specific alert, a partial word or an empty one', () => {
    expect(raceAlertMatches('10k valencia', 'Maratón Valencia')).toBe(false);
    expect(raceAlertMatches('valen', 'Maratón Valencia')).toBe(false);
    expect(raceAlertMatches('!!!', 'Maratón Valencia')).toBe(false);
  });
});

describe('RaceAlert', () => {
  it('parses the back response', () => {
    expect(RaceAlert.parse(ALERT)).toEqual(ALERT);
  });

  it('defaults last_notified_at to null when the back omits it', () => {
    const { last_notified_at: _omitted, ...withoutNotified } = ALERT;
    expect(RaceAlert.parse(withoutNotified).last_notified_at).toBeNull();
  });

  it('accepts a notified alert and a list', () => {
    const notified = { ...ALERT, last_notified_at: '2026-12-22T08:37:21.605338' };
    expect(RaceAlertList.parse({ items: [notified], total: 1 }).items[0]?.last_notified_at).toBe(
      '2026-12-22T08:37:21.605338',
    );
  });

  it('rejects an alert without active or with a bad id', () => {
    expect(RaceAlert.safeParse({ ...ALERT, active: undefined }).success).toBe(false);
    expect(RaceAlert.safeParse({ ...ALERT, id: 'nope' }).success).toBe(false);
  });
});

describe('CreateRaceAlertInput', () => {
  it('trims the name', () => {
    expect(CreateRaceAlertInput.parse({ race_name: '  Maratón Valencia ' }).race_name).toBe(
      'Maratón Valencia',
    );
  });

  it.each(['', 'ab', '!!!!', ' - - - '])('rejects %j', (race_name) => {
    expect(CreateRaceAlertInput.safeParse({ race_name }).success).toBe(false);
  });

  it('rejects names over 120 characters and accepts exactly 120', () => {
    expect(CreateRaceAlertInput.safeParse({ race_name: 'a'.repeat(121) }).success).toBe(false);
    expect(CreateRaceAlertInput.safeParse({ race_name: 'a'.repeat(120) }).success).toBe(true);
  });

  it('keeps the limit in step with the back', () => {
    expect(RACE_ALERT_LIMIT).toBe(20);
  });
});
