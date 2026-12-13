/**
 * Reads from localStorage without letting bad state take the app down.
 *
 * Two things can throw on a plain `JSON.parse(localStorage.getItem(key))`:
 * reading `localStorage` at all (a SecurityError when the browser blocks
 * storage — cookies disabled, strict tracking protection, cross-origin
 * iframe), and parsing a value that isn't valid JSON (a half-written save,
 * a quota error mid-write, manual tampering). Either one thrown from a
 * repository's read path leaves the whole page dead with no way back for
 * the user, so reads degrade to an empty value instead.
 *
 * Writes deliberately do NOT get the same treatment: a failed write means
 * the user's data didn't save, and swallowing that would hide real loss.
 */

/** Reads a JSON array. Returns [] if it's missing, unreadable, or not an array. */
export function readArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

/** Reads a JSON array of strings into a Set, dropping any non-string entries. */
export function readStringSet(key: string): Set<string> {
  return new Set(readArray<unknown>(key).filter((value): value is string => typeof value === 'string'));
}

/** Reads a single JSON object. Returns null if it's missing, unreadable, or not an object. */
export function readObject<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return null;
    return parsed as T;
  } catch {
    return null;
  }
}

/** Reads a plain string value. Returns null if it's missing or unreadable. */
export function readString(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
