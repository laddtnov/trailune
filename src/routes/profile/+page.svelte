<script lang="ts">
  import { onMount } from 'svelte';
  import type { Profile } from '#lib/types.js';
  import {
    getProfile,
    createProfile,
    isSignedIn,
    signIn,
    signOut,
    deleteProfile
  } from '#lib/storage/profile.js';

  let profile = $state<Profile | null>(null);
  let signedIn = $state(false);
  let loaded = $state(false);

  let name = $state('');
  let email = $state('');

  const initial = $derived(profile?.name.trim().charAt(0).toUpperCase() || '?');
  const memberSince = $derived(
    profile
      ? new Date(profile.createdAt).toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })
      : ''
  );

  onMount(() => {
    profile = getProfile();
    signedIn = isSignedIn();
    loaded = true;
  });

  function handleSignUp(event: SubmitEvent) {
    event.preventDefault();
    profile = createProfile({ name: name.trim(), email: email.trim() });
    signedIn = true;
    name = '';
    email = '';
  }

  function handleSignIn() {
    signIn();
    signedIn = true;
  }

  function handleSignOut() {
    signOut();
    signedIn = false;
  }

  function handleDelete() {
    if (!confirm('Delete this account? Your trips, journal and photos are kept.')) return;
    deleteProfile();
    profile = null;
    signedIn = false;
  }
</script>

<svelte:head>
  <title>Account — Trailune</title>
</svelte:head>

<div>
  <h1 class="font-display text-3xl font-bold sm:text-4xl">Account</h1>
  <p class="mt-1 text-[var(--color-ink-soft)]">Your account on this device.</p>
</div>

{#if loaded}
  <div class="mt-8 max-w-md">
    {#if signedIn && profile}
      <div
        class="rounded-[var(--radius-lg)] border border-[var(--color-card-border)] bg-[var(--color-card)] p-6 shadow-[var(--shadow-card)]"
      >
        <div class="flex items-center gap-4">
          <div
            class="font-display flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent)] text-xl font-bold text-[var(--color-accent-ink)]"
            aria-hidden="true"
          >
            {initial}
          </div>
          <div class="min-w-0">
            <p class="font-display truncate text-lg font-semibold">{profile.name}</p>
            <p class="truncate text-sm text-[var(--color-ink-soft)]">{profile.email}</p>
          </div>
        </div>

        <dl class="mt-5 border-t border-[var(--color-card-border)] pt-4 text-sm">
          <div class="flex justify-between gap-4">
            <dt class="text-[var(--color-ink-soft)]">Member since</dt>
            <dd>{memberSince}</dd>
          </div>
        </dl>

        <div class="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onclick={handleSignOut}
            class="rounded-full bg-[var(--color-accent)] px-5 py-2 text-sm font-semibold text-[var(--color-accent-ink)] transition-colors hover:bg-[var(--color-accent-hover)]"
          >
            Sign out
          </button>
          <button
            type="button"
            onclick={handleDelete}
            class="rounded-full border border-[var(--color-card-border)] px-5 py-2 text-sm font-semibold text-[var(--color-ink-soft)] transition-colors hover:text-[var(--color-ink)]"
          >
            Delete account
          </button>
        </div>
      </div>
    {:else if profile}
      <div
        class="rounded-[var(--radius-lg)] border border-[var(--color-card-border)] bg-[var(--color-card)] p-6 shadow-[var(--shadow-card)]"
      >
        <p class="font-display text-lg font-semibold">Welcome back, {profile.name}.</p>
        <p class="mt-1 text-sm text-[var(--color-ink-soft)]">{profile.email}</p>
        <button
          type="button"
          onclick={handleSignIn}
          class="mt-5 rounded-full bg-[var(--color-accent)] px-5 py-2 text-sm font-semibold text-[var(--color-accent-ink)] transition-colors hover:bg-[var(--color-accent-hover)]"
        >
          Sign in
        </button>
      </div>
    {:else}
      <form
        onsubmit={handleSignUp}
        class="space-y-5 rounded-[var(--radius-lg)] border border-[var(--color-card-border)] bg-[var(--color-card)] p-6 shadow-[var(--shadow-card)]"
      >
        <div>
          <p class="font-display text-lg font-semibold">Your trips, on every device.</p>
          <p class="mt-1 text-sm text-[var(--color-ink-soft)]">
            That's where this is going. For now an account is just a name on this browser.
          </p>
        </div>

        <label class="block">
          <span class="mb-1.5 block text-sm font-medium text-[var(--color-ink-soft)]">Name</span>
          <input
            bind:value={name}
            required
            placeholder="e.g. Vlad"
            class="w-full rounded-[var(--radius-md)] border border-[var(--color-card-border)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-[var(--color-ink)] outline-none transition-shadow placeholder:text-[var(--color-ink-soft)]/60 focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent-soft)]"
          />
        </label>

        <label class="block">
          <span class="mb-1.5 block text-sm font-medium text-[var(--color-ink-soft)]">Email</span>
          <input
            bind:value={email}
            type="email"
            required
            placeholder="you@example.com"
            class="w-full rounded-[var(--radius-md)] border border-[var(--color-card-border)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-[var(--color-ink)] outline-none transition-shadow placeholder:text-[var(--color-ink-soft)]/60 focus:border-[var(--color-accent)] focus:ring-2 focus:ring-[var(--color-accent-soft)]"
          />
        </label>

        <button
          type="submit"
          class="rounded-full bg-[var(--color-accent)] px-5 py-2 text-sm font-semibold text-[var(--color-accent-ink)] transition-colors hover:bg-[var(--color-accent-hover)]"
        >
          Sign up
        </button>
      </form>
    {/if}

    <a
      href="/settings"
      class="mt-4 flex items-center justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--color-card-border)] bg-[var(--color-card)] px-5 py-4 shadow-[var(--shadow-card)] transition-colors hover:border-[var(--color-accent)]"
    >
      <span>
        <span class="font-display block font-semibold">Appearance</span>
        <span class="text-sm text-[var(--color-ink-soft)]">Pick a color theme</span>
      </span>
      <svg
        viewBox="0 0 24 24"
        class="size-5 shrink-0 text-[var(--color-ink-soft)]"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        aria-hidden="true"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 6l6 6-6 6" />
      </svg>
    </a>

    <p
      class="mt-4 rounded-[var(--radius-md)] border border-[var(--color-card-border)] px-4 py-3 text-sm text-[var(--color-ink-soft)]"
    >
      <strong class="font-semibold text-[var(--color-ink)]">Nothing syncs yet.</strong> This account
      lives in this browser only — no password, no server. Your trips stay here whether you are
      signed in or not. Clearing site data removes it.
    </p>
  </div>
{/if}
