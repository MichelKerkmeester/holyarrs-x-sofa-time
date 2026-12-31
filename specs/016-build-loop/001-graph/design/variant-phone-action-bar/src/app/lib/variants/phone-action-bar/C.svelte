<script lang="ts">
	// C: Title chip. The strip carries the title's poster as a full-height art
	// rail at its start edge, like the art of a mini player, so the bar belongs
	// to the title at a glance. The main action sits beside the rail, and once
	// the hero row scrolls past the three round icons join on their own row at
	// the end edge, so the main word keeps the whole width beside the art.
	import { sized } from '#lib/core/tmdb-image.ts';
	import type { PhoneActionBarProps } from './types.ts';
	import { createBarShell } from './shell.svelte.ts';

	let {
		anchor = '[data-title-actions]',
		titleKey,
		label,
		poster = null,
		past: forced,
		inline = false,
		main,
		watched,
		lists,
		favourite
	}: PhoneActionBarProps = $props();

	let bar = $state<HTMLElement>();
	const shell = createBarShell({ inline: () => inline, titleKey: () => titleKey, anchor: () => anchor, forced: () => forced, bar: () => bar });
	const past = $derived(shell.past);
</script>

<nav class="pab-chip" class:inline aria-label={label} data-testid="title-phone-bar" bind:this={bar}>
	{#if poster}<img class="pab-art" src={sized(poster, 'poster', 92)} alt="" />{/if}
	<div class="pab-col">
		<div class="pab-main">{@render main()}</div>
		{#if past && (watched || lists || favourite)}
			<div class="pab-caps">
				{#if watched}<span class="pab-cap">{@render watched('icon')}</span>{/if}
				{#if lists}<span class="pab-cap">{@render lists('icon')}</span>{/if}
				{#if favourite}<span class="pab-cap">{@render favourite('icon')}</span>{/if}
			</div>
		{/if}
	</div>
</nav>

<style>
	.pab-chip { display: none; }
	@media (max-width: 767px) {
		.pab-chip {
			display: flex; align-items: stretch; gap: var(--s-2); position: fixed; z-index: 35; inset: auto 0 0;
			padding: var(--s-2) var(--s-3) calc(var(--s-2) + env(safe-area-inset-bottom, 0px));
			background: var(--sidebar-bg); border-top: var(--border-w) solid var(--line);
			-webkit-backdrop-filter: blur(20px) saturate(170%); backdrop-filter: blur(20px) saturate(170%);
		}
	}
	/* Inline draws the same strip inside a box, at any window width. */
	.pab-chip.inline {
		display: flex; align-items: stretch; gap: var(--s-2); position: absolute; z-index: 35; inset: auto 0 0;
		padding: var(--s-2) var(--s-3);
		background: var(--sidebar-bg); border-top: var(--border-w) solid var(--line);
	}
	/* The poster runs the full height of the strip, cropped like a spine. */
	.pab-art { flex: none; width: var(--tap); align-self: stretch; object-fit: cover; border-radius: var(--r-btn); border: var(--border-w) solid var(--line); }
	.pab-col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--s-2); }
	.pab-main { display: flex; min-width: 0; }
	/* A wrapper span around the button stretches too, so the main fills its place. */
	.pab-main > :global(*) { flex: 1; min-width: 0; }
	.pab-main :global(.ui-act) {
		flex: 1; width: 100%; justify-content: center; padding-inline: var(--s-3); gap: var(--s-2);
		background: var(--accent-fill); border-color: var(--accent-fill); color: var(--text-on-red);
		-webkit-backdrop-filter: none; backdrop-filter: none;
		/* A long word wraps to a second line rather than being cut. */
		height: auto; min-height: var(--tap); padding-block: var(--s-2); white-space: normal;
	}
	/* A single word longer than the pill breaks instead of being cut. */
	.pab-main :global(.cap) { overflow-wrap: break-word; }
	.pab-main :global(.ui-act:hover) { background: var(--accent-fill-hover); border-color: var(--accent-fill-hover); }
	/* The quiet controls join on their own row, at the end edge. */
	.pab-caps { display: flex; justify-content: flex-end; gap: var(--s-1); }
	.pab-cap { display: flex; align-items: center; justify-content: center; min-width: var(--tap); min-height: var(--tap); }
</style>
