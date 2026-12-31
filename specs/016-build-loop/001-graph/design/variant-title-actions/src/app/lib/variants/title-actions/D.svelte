<script lang="ts">
	import Action from './Action.svelte';
	import type { TitleActionsProps } from './types.ts';

	let { items }: TitleActionsProps = $props();
	const lead = $derived(items.find(i => i.primary));
	const side = $derived(items.filter(i => ['check', 'trailer', 'watched', 'list'].includes(i.id)));
	const tools = $derived(items.filter(i => !i.primary && !side.includes(i)));
</script>

<div class="title-actions mosaic">
	<div class="main" class:split={lead && side.length > 0}>
		{#if lead}<Action item={lead} shape="tile" />{/if}
		{#if side.length}
			<div class="side">
				{#each side as item (item.id)}<Action {item} shape="cell" />{/each}
			</div>
		{/if}
	</div>
	{#if tools.length}
		<div class="tools">
			{#each tools as item (item.id)}<Action {item} shape="caption" />{/each}
		</div>
	{/if}
</div>

<style>
	.mosaic {
		inline-size: min(100%, calc(7 * var(--s-16)));
		display: grid;
		gap: var(--s-2);
	}
	.main, .side { display: grid; gap: var(--s-1); }
	.main.split { grid-template-columns: 1fr 1.15fr; gap: var(--s-2); }
	.main :global(button.ui-act.title-key.tile) { padding: var(--s-3) !important; gap: var(--s-3); border-radius: var(--r-panel); }
	.side :global(button.ui-act.title-key.cell) { padding-inline: var(--s-2) !important; }
	.tools {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: minmax(var(--tap), 1fr);
		background: var(--surface-1);
		border: var(--border-w) solid var(--line-strong);
		border-radius: var(--r-card);
	}
	.tools :global(button.ui-act.title-key.caption) {
		border: none;
		background: transparent;
		justify-content: start;
	}
</style>
