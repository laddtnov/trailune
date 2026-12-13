import { describe, it, expect, beforeEach } from 'vitest';
import {
  getProfile,
  createProfile,
  isSignedIn,
  signIn,
  signOut,
  deleteProfile
} from './profile';

describe('profile storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('starts with no profile and signed out', () => {
    expect(getProfile()).toBeNull();
    expect(isSignedIn()).toBe(false);
  });

  it('creates a profile and signs in to it', () => {
    const profile = createProfile({ name: 'Vlad', email: 'vlad@example.com' });

    expect(profile.name).toBe('Vlad');
    expect(profile.email).toBe('vlad@example.com');
    expect(profile.id).toBeTruthy();
    expect(profile.createdAt).toBeTruthy();
    expect(getProfile()).toEqual(profile);
    expect(isSignedIn()).toBe(true);
  });

  it('keeps the account when signing out, and signs back in to the same one', () => {
    const profile = createProfile({ name: 'Vlad', email: 'vlad@example.com' });

    signOut();
    expect(isSignedIn()).toBe(false);
    expect(getProfile()).toEqual(profile);

    signIn();
    expect(isSignedIn()).toBe(true);
    expect(getProfile()).toEqual(profile);
  });

  it('is signed out when a session is active but no account exists', () => {
    signIn();
    expect(isSignedIn()).toBe(false);
  });

  it('removes the account and the session on delete', () => {
    createProfile({ name: 'Vlad', email: 'vlad@example.com' });
    deleteProfile();

    expect(getProfile()).toBeNull();
    expect(isSignedIn()).toBe(false);
  });

  it('leaves trips alone when the account is deleted', () => {
    localStorage.setItem('trailune:trips', '[{"id":"t1"}]');
    createProfile({ name: 'Vlad', email: 'vlad@example.com' });

    deleteProfile();

    expect(localStorage.getItem('trailune:trips')).toBe('[{"id":"t1"}]');
  });

  it('degrades to no profile when the stored value is corrupt', () => {
    localStorage.setItem('trailune:profile', '{not json');
    expect(getProfile()).toBeNull();
    expect(isSignedIn()).toBe(false);
  });

  it('degrades to no profile when the stored value is an array', () => {
    localStorage.setItem('trailune:profile', '[]');
    expect(getProfile()).toBeNull();
  });
});
