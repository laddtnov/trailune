import { readStringSet } from './safeStorage';

const LAST_SEEN_KEY = 'trailune:map-last-seen';

export function getLastSeenVisitedCodes(): Set<string> {
  return readStringSet(LAST_SEEN_KEY);
}

export function setLastSeenVisitedCodes(codes: Set<string>): void {
  localStorage.setItem(LAST_SEEN_KEY, JSON.stringify(Array.from(codes)));
}
