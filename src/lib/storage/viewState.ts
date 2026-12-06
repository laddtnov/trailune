import { readString, readStringSet } from './safeStorage';

// "Last seen" markers: what the user has already been shown, so an unlock or
// reveal animation plays once instead of on every visit. Kept in one module
// because they are the same pair of accessors three times over — they have
// always had to change together.

const MAP_KEY = 'trailune:map-last-seen';
const ACHIEVEMENTS_KEY = 'trailune:achievements-last-seen';
const LEVEL_KEY = 'trailune:level-last-seen';

function writeStringSet(key: string, values: Set<string>): void {
  localStorage.setItem(key, JSON.stringify(Array.from(values)));
}

export function getLastSeenVisitedCodes(): Set<string> {
  return readStringSet(MAP_KEY);
}

export function setLastSeenVisitedCodes(codes: Set<string>): void {
  writeStringSet(MAP_KEY, codes);
}

export function getLastSeenUnlockedIds(): Set<string> {
  return readStringSet(ACHIEVEMENTS_KEY);
}

export function setLastSeenUnlockedIds(ids: Set<string>): void {
  writeStringSet(ACHIEVEMENTS_KEY, ids);
}

export function getLastSeenLevelId(): string | null {
  return readString(LEVEL_KEY);
}

export function setLastSeenLevelId(id: string): void {
  localStorage.setItem(LEVEL_KEY, id);
}
