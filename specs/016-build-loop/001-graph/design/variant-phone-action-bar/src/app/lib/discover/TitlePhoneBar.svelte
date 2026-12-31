<script lang="ts">
	// The present phone bar, kept as the form every variant is compared with.
	// It takes the same props type as the five variants, so the page can switch
	// between them; with no new prop set it behaves exactly as before. The phone
	// bar carries the hero row's first action. Once the labelled row leaves the
	// screen above, the same watched, lists and favourite controls join it.
	import type { PhoneActionBarProps } from '#lib/variants/phone-action-bar/types.ts';
	import { createBarShell } from '#lib/variants/phone-action-bar/shell.svelte.ts';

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

<nav class="tpbar" class:inline aria-label={label} data-testid="title-phone-bar" bind:this={bar}>
	<div class="tpbar-row">
		<div class="tpbar-main">{@render main()}</div>
		{#if past && (watched || lists || favourite)}
			<div class="tpbar-capsule">
				{#if watched}<span class="tpbar-seg">{@render watched()}</span>{/if}
				{#if lists}<span class="tpbar-seg">{@render lists()}</span>{/if}
				{#if favourite}<span class="tpbar-seg">{@render favourite()}</span>{/if}
			</div>
		{/if}
	</div>
</nav>

<style>
	.tpbar { display: none; }
	@media (max-width: 767px) {
		.tpbar {
			display: block; position: fixed; z-index: 35; inset: auto 0 0;
			padding: var(--tabbar-pad) var(--s-2) calc(var(--tabbar-pad) + env(safe-area-inset-bottom, 0px));
			background: var(--sidebar-bg); border-top: var(--border-w) solid var(--line);
		}
	}
	/* Inline draws the same form inside a box, at any window width. */
	.tpbar.inline {
		display: block; position: absolute; z-index: 35; inset: auto 0 0;
		padding: var(--tabbar-pad) var(--s-2) var(--tabbar-pad);
		background: var(--sidebar-bg); border-top: var(--border-w) solid var(--line);
	}
	.tpbar-row { display: flex; align-items: center; gap: var(--s-2); height: var(--tabbar, var(--s-16)); }
	.tpbar-main { flex: 1; min-width: 0; display: flex; }
	.tpbar-main :global(.ui-act) {
		flex: 1; width: 100%; justify-content: center; padding-inline: var(--s-3); gap: var(--s-2);
		background: var(--accent-fill); border-color: var(--accent-fill); color: var(--text-on-red);
		-webkit-backdrop-filter: none; backdrop-filter: none;
	}
	.tpbar-main :global(.ui-act:hover) { background: var(--accent-fill-hover); border-color: var(--accent-fill-hover); }
	.tpbar-capsule { flex: none; display: flex; align-items: center; height: 100%; border: var(--border-w) solid var(--line); border-radius: var(--r-pill); background: var(--surface-2); }
	.tpbar-seg { display: flex; align-items: center; justify-content: center; min-width: var(--tap); min-height: var(--tap); }
	.tpbar-seg + .tpbar-seg { border-inline-start: var(--border-w) solid var(--line); }
</style>
