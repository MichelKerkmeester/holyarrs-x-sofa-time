<script lang="ts">
	// D: Main plus More. The strip keeps one row forever. The main action
	// stretches, and once the hero row scrolls past one quiet More button at
	// the end opens the app sheet with the three secondary controls as labelled
	// rows, so the strip never grows and the quiet controls wait one press away.
	import Icon from '#lib/ui/Icon.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import type { PhoneActionBarProps } from './types.ts';
	import { createBarShell } from './shell.svelte.ts';

	let {
		anchor = '[data-title-actions]',
		titleKey,
		label,
		moreLabel,
		past: forced,
		inline = false,
		main,
		watched,
		lists,
		favourite
	}: PhoneActionBarProps = $props();

	let bar = $state<HTMLElement>();
	let moreOpen = $state(false);
	const shell = createBarShell({ inline: () => inline, titleKey: () => titleKey, anchor: () => anchor, forced: () => forced, bar: () => bar });
	const past = $derived(shell.past);
	const caps = $derived([watched, lists, favourite].filter(Boolean).length);
</script>

<nav class="pab-more" class:inline aria-label={label} data-testid="title-phone-bar" bind:this={bar}>
	<div class="pab-main">{@render main()}</div>
	{#if past && caps > 0}
		<button type="button" class="pab-more-btn" aria-label={moreLabel ?? label} aria-expanded={moreOpen} aria-haspopup="dialog" onclick={() => (moreOpen = true)} data-testid="phone-bar-more">
			<Icon name="more" />
		</button>
	{/if}
</nav>

<Sheet bind:open={moreOpen} title={label} placement="bottom" size="sm">
	<div class="pab-rows">
		{#if watched}{@render watched('row')}{/if}
		{#if lists}{@render lists('row')}{/if}
		{#if favourite}{@render favourite('row')}{/if}
	</div>
</Sheet>

<style>
	.pab-more { display: none; }
	@media (max-width: 767px) {
		.pab-more {
			display: flex; align-items: center; gap: var(--s-2); position: fixed; z-index: 35; inset: auto 0 0;
			padding: var(--s-2) var(--s-3) calc(var(--s-2) + env(safe-area-inset-bottom, 0px));
			background: var(--sidebar-bg); border-top: var(--border-w) solid var(--line);
			-webkit-backdrop-filter: blur(20px) saturate(170%); backdrop-filter: blur(20px) saturate(170%);
		}
	}
	/* Inline draws the same strip inside a box, at any window width. */
	.pab-more.inline {
		display: flex; align-items: center; gap: var(--s-2); position: absolute; z-index: 35; inset: auto 0 0;
		padding: var(--s-2) var(--s-3);
		background: var(--sidebar-bg); border-top: var(--border-w) solid var(--line);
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
	.pab-more-btn {
		flex: none; display: grid; place-items: center; width: var(--tap); height: var(--tap); padding: 0;
		border: var(--border-w) solid var(--line); border-radius: var(--r-pill); background: var(--surface-2); color: var(--text); cursor: pointer;
	}
	.pab-more-btn:hover { background: var(--surface-3); }
	.pab-more-btn:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.pab-rows { display: flex; flex-direction: column; gap: var(--s-1); padding: var(--s-1) 0; }
</style>
