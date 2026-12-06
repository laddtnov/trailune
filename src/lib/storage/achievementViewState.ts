import { readStringSet } from './safeStorage';

const LAST_SEEN_KEY = 'trailune:achievements-last-seen';

export function getLastSeenUnlockedIds(): Set<string> {
  return readStringSet(LAST_SEEN_KEY);
}

export function setLastSeenUnlockedIds(ids: Set<string>): void {
  localStorage.setItem(LAST_SEEN_KEY, JSON.stringify(Array.from(ids)));
}
