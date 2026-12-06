import { describe, it, expect, beforeEach } from 'vitest';
import {
  getLastSeenLevelId,
  getLastSeenUnlockedIds,
  getLastSeenVisitedCodes,
  setLastSeenLevelId,
  setLastSeenUnlockedIds,
  setLastSeenVisitedCodes
} from './viewState';

beforeEach(() => {
  localStorage.clear();
});

describe('last seen visited codes', () => {
  it('returns an empty set when nothing has been seen', () => {
    expect(getLastSeenVisitedCodes()).toEqual(new Set());
  });

  it('round-trips a set of codes', () => {
    setLastSeenVisitedCodes(new Set(['FR', 'DE']));
    expect(getLastSeenVisitedCodes()).toEqual(new Set(['FR', 'DE']));
  });

  it('overwrites the previous value', () => {
    setLastSeenVisitedCodes(new Set(['FR']));
    setLastSeenVisitedCodes(new Set(['DE']));
    expect(getLastSeenVisitedCodes()).toEqual(new Set(['DE']));
  });
});

describe('last seen unlocked achievement ids', () => {
  it('returns an empty set when nothing has been seen', () => {
    expect(getLastSeenUnlockedIds()).toEqual(new Set());
  });

  it('round-trips a set of ids', () => {
    setLastSeenUnlockedIds(new Set(['explorer', 'globetrotter']));
    expect(getLastSeenUnlockedIds()).toEqual(new Set(['explorer', 'globetrotter']));
  });

  it('overwrites the previous value', () => {
    setLastSeenUnlockedIds(new Set(['explorer']));
    setLastSeenUnlockedIds(new Set(['photographer']));
    expect(getLastSeenUnlockedIds()).toEqual(new Set(['photographer']));
  });
});

describe('last seen level id', () => {
  it('returns null when nothing has been seen', () => {
    expect(getLastSeenLevelId()).toBeNull();
  });

  it('round-trips a level id', () => {
    setLastSeenLevelId('wanderer');
    expect(getLastSeenLevelId()).toBe('wanderer');
  });

  it('overwrites the previous value', () => {
    setLastSeenLevelId('adventurer');
    setLastSeenLevelId('voyager');
    expect(getLastSeenLevelId()).toBe('voyager');
  });
});

describe('storage keys stay distinct', () => {
  it('keeps the three markers independent of one another', () => {
    setLastSeenVisitedCodes(new Set(['FR']));
    setLastSeenUnlockedIds(new Set(['explorer']));
    setLastSeenLevelId('wanderer');

    expect(getLastSeenVisitedCodes()).toEqual(new Set(['FR']));
    expect(getLastSeenUnlockedIds()).toEqual(new Set(['explorer']));
    expect(getLastSeenLevelId()).toBe('wanderer');
  });
});
