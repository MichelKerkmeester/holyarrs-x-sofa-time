<script lang="ts">
	// The kept bell, the same in every Library view: whether a title is kept up to date, apart from its status.
	// on: a solid bell with the tick cut out of it (one shape with a tick-shaped hole, so the colour behind shows
	// through; no SVG mask: masks in every row upset repainting in Chromium browsers and left menu ghosts); part: the outlined bell
	// with a tick, for a show that still keeps a season or an episode; off: the plain grey bell. Its words say the
	// same, with the quality the title was added at (keepWords in library-state.ts). bare draws just the bell, for a
	// button that brings its own box and words (a poster's keep button). href makes it a link (a show's bell opens its
	// Library settings, where its seasons and episodes are ticked).
	import Icon from '#lib/ui/Icon.svelte';
	import type { KeepLook } from './library-state.ts';

	let { look, label = '', size = 16, bare = false, href }: { look: KeepLook; label?: string; size?: number; bare?: boolean; href?: string } = $props();

</script>

{#snippet bell()}
	{#if look === 'on'}
		<svg width={size} height={size} viewBox="0 0 256 256" aria-hidden="true" class="solid">
			<path d="M221.8,175.94C216.25,166.38,208,139.33,208,104a80,80,0,1,0-160,0c0,35.34-8.26,62.38-13.81,71.94A16,16,0,0,0,48,200H88.81a40,40,0,0,0,78.38,0H208a16,16,0,0,0,13.8-24.06ZM128,216a24,24,0,0,1-22.62-16h45.24A24,24,0,0,1,128,216ZM173.66,90.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,140.69l50.34-50.35A8,8,0,0,1,173.66,90.34Z" fill="currentColor" fill-rule="evenodd" />
		</svg>
	{:else}
		<Icon name={look === 'part' ? 'bellOn' : 'bell'} {size} />
	{/if}
{/snippet}

{#if bare}
	{@render bell()}
{:else if href}
	<a class="keep {look} link" {href} aria-label={label} title={label} data-testid="keep-bell" data-keep={look}>{@render bell()}</a>
{:else}
	<span class="keep {look}" role="img" aria-label={label} title={label} data-testid="keep-bell" data-keep={look}>{@render bell()}</span>
{/if}

<style>
	.keep { display: grid; place-items: center; flex: none; width: 26px; height: 26px; border-radius: 50%; color: var(--text-muted); }
	.keep.on, .keep.part { color: var(--ok, #2fa36b); background: color-mix(in srgb, var(--ok, #2fa36b) 14%, transparent); }
	.solid { display: block; flex: none; }
	.link { text-decoration: none; transition: box-shadow var(--dur-fast) var(--ease-out); }
	.link:hover { box-shadow: 0 0 0 1.5px currentColor; }
	.link:focus-visible { outline: 2px solid color-mix(in srgb, var(--text, #fff) 35%, transparent); outline-offset: 2px; }
</style>
