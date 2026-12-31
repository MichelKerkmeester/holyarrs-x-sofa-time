<script lang="ts">
	import Action from './Action.svelte';
	import type { TitleActionsProps } from './types.ts';

	let { items }: TitleActionsProps = $props();
	const first = $derived(items.filter(i => i.primary || i.id === 'check'));
	const middle = $derived(items.filter(i => ['trailer', 'watched'].includes(i.id)));
	const last = $derived(items.filter(i => !first.includes(i) && !middle.includes(i)));
</script>

<div class="title-actions pairs">
	{#if first.length}
		{#each first as item (item.id)}<Action {item} />{/each}
	{/if}
	{#if middle.length}
		<div class="middle">
			{#each middle as item (item.id)}<Action {item} />{/each}
		</div>
	{/if}
	{#if last.length}
		<div class="last">
			{#each last as item (item.id)}<Action {item} shape={item.id === 'list' ? 'line' : 'disc'} />{/each}
		</div>
	{/if}
</div>

<style>
	.pairs {
		display: grid;
		gap: var(--s-2);
		inline-size: min(100%, calc(6 * var(--s-16)));
	}
	.pairs :global(button.ui-act.title-key) { border-radius: var(--r-pill); }
	.middle {
		display: grid;
		grid-template-columns: 1fr 1.35fr;
		gap: var(--s-2);
	}
	.middle :global(button.ui-act.title-key.line:only-child) { grid-column: 1 / -1; }
	.middle :global(button.ui-act.title-key.line) { padding-inline: var(--s-2) !important; }
	.last {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		background: var(--surface-1);
		border: var(--border-w) solid var(--line-strong);
		border-radius: var(--r-pill);
		padding-inline: var(--s-1);
	}
	.last :global(button.ui-act.title-key) { background: transparent; border: none; }
	.last :global(button.ui-act.title-key.line) {
		flex: 1 !important;
		padding-inline: var(--s-1) !important;
		gap: var(--s-1);
	}
	.last :global(button.ui-act.title-key.disc) { flex: none; }
</style>
