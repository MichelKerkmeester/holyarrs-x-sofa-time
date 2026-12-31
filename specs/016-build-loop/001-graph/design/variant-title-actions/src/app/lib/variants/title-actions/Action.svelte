<script lang="ts">
	import ActionButton from '#lib/ui/ActionButton.svelte';
	import Icon, { type IconName } from '#lib/ui/Icon.svelte';
	import type { ActionItem } from './types.ts';

	let { item, shape = 'line' }: {
		item: ActionItem;
		shape?: 'line' | 'disc' | 'caption' | 'tile' | 'cell';
	} = $props();
</script>

<ActionButton
	class="title-key {shape} {item.primary ? 'lead' : ''} {item.primary && item.icon === 'check' ? 'complete' : ''}"
	icon={item.icon as IconName}
	label={item.label}
	caption={shape === 'caption' && item.id === 'more' ? item.caption : item.label}
	pill={shape !== 'disc'}
	pressed={item.on}
	busy={item.busy}
	disabled={item.disabled}
	onclick={item.onclick}
>
	{#snippet glyph()}
		<Icon name={item.icon as IconName} size={shape === 'tile' ? 28 : shape === 'line' || shape === 'cell' ? 18 : 20}
			filled={(item.icon === 'heart' && item.on) || item.icon === 'play'} />
	{/snippet}
</ActionButton>

<style>
	:global(.title-actions button.ui-act.title-key) {
		box-sizing: border-box;
		min-inline-size: var(--tap);
		max-inline-size: 100%;
		/* The hero sizes its own single-line buttons even inside a custom row. */
		height: auto !important;
		min-block-size: var(--tap);
		padding: var(--s-2) var(--s-3);
		gap: var(--s-2);
		background: var(--surface-2);
		border: var(--border-w) solid var(--line-strong);
		border-radius: var(--r-btn);
		color: var(--text);
		font: var(--t-subhead);
		white-space: normal;
		backdrop-filter: none;
		-webkit-backdrop-filter: none;
	}
	:global(.title-actions button.ui-act.title-key .cap) {
		overflow: visible !important;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	:global(.title-actions button.ui-act.title-key svg) { flex: none; }
	:global(.title-actions button.ui-act.title-key.disc) {
		width: var(--tap) !important;
		padding: 0;
		border-radius: var(--r-pill);
	}
	:global(.title-actions button.ui-act.title-key.cell) { justify-content: start; text-align: start; }
	:global(.title-actions button.ui-act.title-key.caption), :global(.title-actions button.ui-act.title-key.tile) {
		flex-direction: column;
		gap: var(--s-1);
		padding-inline: var(--s-1) !important;
	}
	:global(.title-actions button.ui-act.title-key.caption) { font: var(--t-footnote); }
	:global(.title-actions button.ui-act.title-key.lead) {
		background: var(--accent-fill);
		color: var(--text-on-red);
		border-color: transparent;
		font: var(--t-headline);
	}
	:global(.title-actions button.ui-act.title-key.complete) { background: var(--ok-fill); }
	:global(.title-actions button.ui-act.title-key[aria-pressed=true]:where(.disc, .cell, .line, .caption)) {
		background: var(--surface-1);
		color: var(--accent-text);
	}
	:global(.title-actions button.ui-act.title-key:enabled:hover) {
		box-shadow: inset 0 0 0 var(--s-16) color-mix(in srgb, currentColor 9%, transparent);
	}
	:global(.title-actions button.ui-act.title-key:focus-visible) {
		z-index: 1;
		outline: calc(2 * var(--border-w)) solid currentColor;
		outline-offset: calc(-1 * var(--s-1));
	}
	:global(.title-actions button.ui-act.title-key.disc[aria-pressed=true]) {
		background: var(--surface-1);
		color: var(--accent-text);
	}
</style>
