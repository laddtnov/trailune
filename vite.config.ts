import adapter from '@sveltejs/adapter-static';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
// @vite-pwa/sveltekit 2.x replaced the SvelteKitPWA plugin with withPwa, which takes
// the SvelteKit config as its first argument and registers the `sveltekit` Vite plugin
// itself, so that plugin is no longer listed here directly.
import { withPwa } from '@vite-pwa/sveltekit';

export default defineConfig({
	plugins: [
		tailwindcss(),
		...withPwa(
			{
				compilerOptions: {
					// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},

				paths: {
					// Force root-absolute asset paths everywhere. Without this, SvelteKit's
					// default relative paths break the SPA-fallback shell (200.html) when it's
					// reused for nested dynamic routes like /trips/[id] — the browser resolves
					// "./_app/..." against the route's URL depth instead of the site root.
					relative: false
				},

				adapter: adapter({
					fallback: '200.html'
				})
			},
			{
				registerType: 'autoUpdate',
				kit: {
					adapterFallback: '200.html',
					spa: true
				},
				// `workbox` is deprecated in 2.x; these options live under `generateSW` now.
				generateSW: {
					navigateFallback: '200.html'
					// No maximumFileSizeToCacheInBytes override here. The 600KB cap (plus
					// throwMaximumFileSizeToCacheInBytes) existed only to keep the globe's
					// ~1.9MB three/three-globe chunk out of the precache. With the globe gone
					// every built asset sits far below workbox's own 2MB default, so nothing
					// needs excluding and no cap is needed.
					//
					// Deliberately NOT setting `manifestTransforms`: @vite-pwa/sveltekit only
					// installs its own required prerendered/client URL-rewriting transform when
					// `manifestTransforms` is left unset (`if (!options.manifestTransforms)` in
					// the plugin's SvelteKit context module). Setting it ourselves silently
					// disables that rewrite and breaks every route's precache URL - confirmed by
					// trying it and seeing raw "client/_app/..." and "prerendered/pages/*.html"
					// paths leak into the manifest instead of clean route names.
				},
				manifest: {
					name: 'Trailune',
					short_name: 'Trailune',
					description: 'Track every journey.',
					display: 'standalone',
					theme_color: '#2c1a14',
					background_color: '#faf8f6',
					icons: [
						{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
						{ src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }
					]
				}
			}
		)
	],
	test: {
		environment: 'jsdom',
		setupFiles: ['./vitest-setup.ts']
	}
});
