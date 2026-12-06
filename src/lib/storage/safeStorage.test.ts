import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { readArray, readStringSet, readString } from './safeStorage';

describe('readArray', () => {
  beforeEach(() => localStorage.clear());

  it('returns the stored array', () => {
    localStorage.setItem('k', JSON.stringify([{ id: '1' }]));
    expect(readArray<{ id: string }>('k')).toEqual([{ id: '1' }]);
  });

  it('returns an empty array when the key is absent', () => {
    expect(readArray('missing')).toEqual([]);
  });

  it('returns an empty array for malformed JSON instead of throwing', () => {
    localStorage.setItem('k', '[{"half-written');
    expect(() => readArray('k')).not.toThrow();
    expect(readArray('k')).toEqual([]);
  });

  it('returns an empty array when the stored value is valid JSON but not an array', () => {
    localStorage.setItem('k', JSON.stringify({ not: 'an array' }));
    expect(readArray('k')).toEqual([]);
  });

  it('returns an empty array when localStorage itself throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    expect(() => readArray('k')).not.toThrow();
    expect(readArray('k')).toEqual([]);
    spy.mockRestore();
  });
});

describe('readStringSet', () => {
  beforeEach(() => localStorage.clear());

  it('reads a set of strings', () => {
    localStorage.setItem('k', JSON.stringify(['JP', 'FR']));
    expect(readStringSet('k')).toEqual(new Set(['JP', 'FR']));
  });

  it('drops non-string entries', () => {
    localStorage.setItem('k', JSON.stringify(['JP', 42, null, 'FR']));
    expect(readStringSet('k')).toEqual(new Set(['JP', 'FR']));
  });

  it('returns an empty set for malformed JSON', () => {
    localStorage.setItem('k', 'not json');
    expect(readStringSet('k')).toEqual(new Set());
  });
});

describe('readString', () => {
  beforeEach(() => localStorage.clear());

  it('returns the stored value', () => {
    localStorage.setItem('k', 'explorer');
    expect(readString('k')).toBe('explorer');
  });

  it('returns null when absent', () => {
    expect(readString('missing')).toBeNull();
  });

  it('returns null when localStorage throws', () => {
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    expect(readString('k')).toBeNull();
    spy.mockRestore();
  });
});

afterEach(() => vi.restoreAllMocks());
