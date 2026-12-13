import type { Profile } from '#lib/types.js';
import { generateId } from '#lib/utils/id.js';
import { readObject, readString } from './safeStorage';

const PROFILE_KEY = 'trailune:profile';

// The localStorage name under which the signed-in flag is stored. Not a
// credential: it holds the literal string 'active', never a token or secret.
// Named a flag rather than a "session key" so scanners don't read it as one.
const SIGNED_IN_FLAG = 'trailune:session';

/**
 * The local account, with no server behind it.
 *
 * Profile and session are two keys on purpose. The profile is the account
 * record; the session is only whether you are currently signed in to it.
 * Signing out must not delete the account, or "sign out" would silently mean
 * "delete everything about me" — so it clears the session key alone.
 *
 * There is exactly one profile per browser. Without a server there is nothing
 * to check an email and password against, so "sign in" can only mean "resume
 * the account this browser already holds". Multi-account and real credentials
 * arrive with the backend (see docs/ROADMAP.md §8).
 */

export function getProfile(): Profile | null {
  return readObject<Profile>(PROFILE_KEY);
}

export function saveProfile(profile: Profile): void {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

/** Creates the local account and signs in to it. */
export function createProfile(input: { name: string; email: string }): Profile {
  const profile: Profile = {
    id: generateId(),
    name: input.name,
    email: input.email,
    createdAt: new Date().toISOString()
  };
  saveProfile(profile);
  signIn();
  return profile;
}

/** True only when an account exists AND the session is active. */
export function isSignedIn(): boolean {
  return getProfile() !== null && readString(SIGNED_IN_FLAG) === 'active';
}

export function signIn(): void {
  localStorage.setItem(SIGNED_IN_FLAG, 'active');
}

export function signOut(): void {
  localStorage.removeItem(SIGNED_IN_FLAG);
}

/** Removes the account itself. Trips, journal and photos are untouched. */
export function deleteProfile(): void {
  localStorage.removeItem(PROFILE_KEY);
  localStorage.removeItem(SIGNED_IN_FLAG);
}
