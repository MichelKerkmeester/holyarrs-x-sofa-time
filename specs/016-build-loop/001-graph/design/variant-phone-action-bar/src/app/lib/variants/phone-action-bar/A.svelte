<script lang="ts">
	// A: Floating dock. The bar detaches from the bottom edge as one rounded
	// card with a shadow, inset from the sides. The main action and, once the
	// hero row scrolls past, a hairline and the three round icon controls share
	// that one floating surface, so the bar reads as an object of the title.
	import type { PhoneActionBarProps } from './types.ts';
	import { createBarShell } from './shell.svelte.ts';

	let {
		anchor = '[data-title-actions]',
		titleKey,
		label,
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

<nav class="pab-dock" class:inline aria-label={label} data-testid="title-phone-bar" bind:this={bar}>
	<div class="pab-row">
		<div class="pab-main">{@render main()}</div>
		{#if past && (watched || lists || favourite)}
			<span class="pab-div" aria-hidden="true"></span>
			<div class="pab-caps">
				{#if watched}<span class="pab-cap">{@render watched('icon')}</span>{/if}
				{#if lists}<span class="pab-cap">{@render lists('icon')}</span>{/if}
				{#if favourite}<span class="pab-cap">{@render favourite('icon')}</span>{/if}
			</div>
		{/if}
	</div>
</nav>

<style>
	.pab-dock { display: none; }
	@media (max-width: 767px) {
		.pab-dock { display: block; position: fixed; z-index: 35; inset: auto var(--s-3) calc(var(--s-3) + env(safe-area-inset-bottom, 0px)); }
	}
	/* Inline draws the same card inside a box, at any window width. */
	.pab-dock.inline { display: block; position: absolute; z-index: 35; inset: auto var(--s-3) var(--s-3); }
	.pab-row {
		display: flex; align-items: center; gap: var(--s-2); padding: var(--s-2);
		background: var(--surface-1); border: var(--border-w) solid var(--line); border-radius: var(--r-panel);
		box-shadow: var(--shadow-lift);
	}
	.pab-main { flex: 1; min-width: 0; display: flex; }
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
	.pab-div { flex: none; align-self: stretch; width: var(--border-w); margin-inline: var(--s-1); background: var(--line); }
	.pab-caps { flex: none; display: flex; align-items: center; gap: var(--s-1); }
	.pab-cap { display: flex; align-items: center; justify-content: center; min-width: var(--tap); min-height: var(--tap); }
</style>
