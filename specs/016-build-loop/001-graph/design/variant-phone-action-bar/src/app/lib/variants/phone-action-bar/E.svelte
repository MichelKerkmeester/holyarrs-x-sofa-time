<script lang="ts">
	// E: Floating controls, no strip. There is no bar surface at all. The main
	// action floats at the start edge and, once the hero row scrolls past, the
	// three secondary controls float at the end edge as separate round buttons
	// over the page, with open, clickable space between them, so the bar buries
	// as little of the page as possible.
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

<nav class="pab-float" class:inline aria-label={label} data-testid="title-phone-bar" bind:this={bar}>
	<div class="pab-main">{@render main()}</div>
	{#if past && (watched || lists || favourite)}
		<div class="pab-caps">
			{#if watched}<span class="pab-cap">{@render watched('icon')}</span>{/if}
			{#if lists}<span class="pab-cap">{@render lists('icon')}</span>{/if}
			{#if favourite}<span class="pab-cap">{@render favourite('icon')}</span>{/if}
		</div>
	{/if}
</nav>

<style>
	.pab-float { display: none; }
	@media (max-width: 767px) {
		.pab-float {
			display: flex; align-items: flex-end; justify-content: space-between; gap: var(--s-3);
			position: fixed; z-index: 35; inset: auto 0 0;
			padding: var(--s-3) var(--s-3) calc(var(--s-3) + env(safe-area-inset-bottom, 0px));
			pointer-events: none;
		}
	}
	/* Inline draws the same floating controls inside a box, at any width. */
	.pab-float.inline {
		display: flex; align-items: flex-end; justify-content: space-between; gap: var(--s-3);
		position: absolute; z-index: 35; inset: auto 0 0; padding: var(--s-3);
		pointer-events: none;
	}
	/* Only the controls take the pointer; the space between them stays the page. */
	.pab-main { pointer-events: auto; flex: 0 1 auto; min-width: 0; display: flex; }
	.pab-main :global(.ui-act) {
		max-width: 100%; justify-content: center; gap: var(--s-2);
		background: var(--accent-fill); border-color: var(--accent-fill); color: var(--text-on-red);
		-webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: var(--shadow-lift);
		/* A long word wraps to a second line rather than being cut. */
		height: auto; min-height: var(--tap); padding-block: var(--s-2); white-space: normal;
	}
	/* A single word longer than the pill breaks instead of being cut. */
	.pab-main :global(.cap) { overflow-wrap: break-word; }
	.pab-main :global(.ui-act:hover) { background: var(--accent-fill-hover); border-color: var(--accent-fill-hover); }
	.pab-caps { pointer-events: auto; flex: none; display: flex; align-items: center; gap: var(--s-2); }
	/* Each secondary control floats as its own round button over the page. */
	.pab-cap {
		display: flex; border-radius: var(--r-pill); overflow: hidden;
		background: var(--surface-1); border: var(--border-w) solid var(--line); box-shadow: var(--shadow-card);
	}
	.pab-cap :global(button) { border-radius: var(--r-pill); }
</style>
