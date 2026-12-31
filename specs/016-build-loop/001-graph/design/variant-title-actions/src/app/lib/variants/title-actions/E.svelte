<script lang="ts">
	import Action from './Action.svelte';
	import More from './More.svelte';
	import type { TitleActionsProps } from './types.ts';

	let { items, moreLabel }: TitleActionsProps = $props();
	const lead = $derived(items.find(i => i.primary));
	const visible = $derived(items.filter(i => ['watched', 'list', 'favourite'].includes(i.id)));
	const menu = $derived(items.filter(i => i.id !== 'check' && !i.primary && !visible.includes(i)));
</script>

<div class="title-actions compact">
	{#if lead || menu.length}
		<div class="split" class:alone={!lead} class:complete={lead?.icon === 'check'}>
			{#if lead}<Action item={lead} />{/if}
			{#if menu.length}<More items={menu} label={moreLabel} compact />{/if}
		</div>
	{/if}
	{#each items.filter(i => i.id === 'check') as item (item.id)}<Action {item} />{/each}
	{#if visible.length}
		<div class="record">
			{#each visible as item (item.id)}<Action {item} shape={item.id === 'favourite' ? 'disc' : 'line'} />{/each}
		</div>
	{/if}
</div>

<style>
	.compact {
		display: flex;
		flex-wrap: wrap;
		gap: var(--s-2);
		max-inline-size: 100%;
		align-self: start;
	}
	.split, .record {
		display: flex;
		flex: 1 0 auto;
		max-inline-size: 100%;
		border-radius: var(--r-btn);
		min-inline-size: 0;
	}
	.split { background: var(--accent-fill); overflow: hidden; }
	.split.alone { flex: none; background: var(--on-art-scrim); }
	.complete { background: var(--ok-fill); }
	.split :global(button.ui-act.title-key.lead) {
		flex: 1 !important;
		border-radius: 0;
		border-inline-end: var(--border-w) solid var(--on-art-ring);
		font: var(--t-subhead);
	}
	.record {
		background: var(--surface-1);
		box-shadow: inset 0 0 0 var(--border-w) var(--line-strong);
	}
	.record :global(button.ui-act.title-key.disc) {
		flex: none;
		border: none;
		border-inline-start: var(--border-w) solid var(--line-strong);
		border-radius: 0;
		background: transparent;
	}
	.record :global(button.ui-act.title-key.line) {
		flex: 1 1 auto !important;
		padding-inline: var(--s-2) !important;
		background: transparent;
		border: none;
		border-radius: 0;
	}
	.record :global(button.ui-act.title-key.line + .ui-act.line) { border-inline-start: var(--border-w) solid var(--line-strong); }
</style>
