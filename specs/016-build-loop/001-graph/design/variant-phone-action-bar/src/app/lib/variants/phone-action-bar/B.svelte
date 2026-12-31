<script lang="ts">
	// B: Labelled deck. The bar stays attached to the bottom edge but grows a
	// second storey. The main action sits full width on the first storey, and
	// once the hero row scrolls past a second storey opens under it with the
	// three secondary controls as icon-above-word buttons spread across the
	// width, so the quiet controls say their word without opening anything.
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

<nav class="pab-deck" class:inline aria-label={label} data-testid="title-phone-bar" bind:this={bar}>
	<div class="pab-main">{@render main()}</div>
	{#if past && (watched || lists || favourite)}
		<div class="pab-caps">
			{#if watched}<div class="pab-seg">{@render watched('label')}</div>{/if}
			{#if lists}<div class="pab-seg">{@render lists('label')}</div>{/if}
			{#if favourite}<div class="pab-seg">{@render favourite('label')}</div>{/if}
		</div>
	{/if}
</nav>

<style>
	.pab-deck { display: none; }
	@media (max-width: 767px) {
		.pab-deck {
			display: flex; flex-direction: column; gap: var(--s-2); position: fixed; z-index: 35; inset: auto 0 0;
			padding: var(--s-2) var(--s-3) calc(var(--s-2) + env(safe-area-inset-bottom, 0px));
			background: var(--sidebar-bg); border-top: var(--border-w) solid var(--line);
			-webkit-backdrop-filter: blur(20px) saturate(170%); backdrop-filter: blur(20px) saturate(170%);
		}
	}
	/* Inline draws the same deck inside a box, at any window width. */
	.pab-deck.inline {
		display: flex; flex-direction: column; gap: var(--s-2); position: absolute; z-index: 35; inset: auto 0 0;
		padding: var(--s-2) var(--s-3);
		background: var(--sidebar-bg); border-top: var(--border-w) solid var(--line);
	}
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
	.pab-caps { display: flex; align-items: stretch; border-top: var(--border-w) solid var(--line); padding-top: var(--s-1); }
	.pab-seg { flex: 1; min-width: 0; display: flex; justify-content: center; }
	.pab-seg + .seg { border-inline-start: var(--border-w) solid var(--line); }
</style>
