<script lang="ts">
	import Action from './Action.svelte';
	import type { TitleActionsProps } from './types.ts';

	let { items }: TitleActionsProps = $props();
	const lead = $derived(items.find(i => i.primary));
	const rest = $derived(items.filter(i => !i.primary));
	const more = $derived(lead && rest.length % 2 ? rest.find(i => i.id === 'more') : undefined);
	const cells = $derived(rest.filter(i => i !== more));
</script>

<div class="title-actions sheet">
	{#if lead}
		<div class="heading" class:complete={lead.icon === 'check'}>
			<Action item={lead} />
			{#if more}<Action item={more} shape="disc" />{/if}
		</div>
	{/if}
	{#if cells.length}
		<div class="cells" class:six={cells.length === 6}>
			{#each cells as item (item.id)}<Action {item} shape="cell" />{/each}
		</div>
	{/if}
</div>

<style>
	.sheet {
		container-type: inline-size;
		inline-size: min(100%, calc(8 * var(--s-16)));
		border-radius: var(--r-card);
		background: var(--surface-1);
		box-shadow: inset 0 0 0 var(--border-w) var(--line-strong);
	}
	.heading {
		display: flex;
		background: var(--accent-fill);
		border-start-start-radius: inherit;
		border-start-end-radius: inherit;
	}
	.heading.complete { background: var(--ok-fill); }
	.heading :global(button.ui-act.title-key.lead) {
		flex: 1 !important;
		background: transparent;
		font: var(--t-subhead);
		padding-inline: var(--s-2) !important;
	}
	.heading :global(button.ui-act.title-key.disc) {
		flex: none;
		border: none;
		border-inline-start: var(--border-w) solid var(--on-art-ring);
		border-radius: 0;
		color: var(--text-on-red);
		background: transparent;
	}
	.cells {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.cells :global(button.ui-act.title-key.cell) {
		background: transparent;
		border: none;
		border-radius: 0;
		padding-inline: var(--s-2) !important;
	}
	.cells :global(button.ui-act.title-key.cell:nth-child(n+3)) { border-block-start: var(--border-w) solid var(--line); }
	.cells :global(button.ui-act.title-key.cell:last-child:nth-child(odd)) { grid-column: 1 / -1; }
	@container (min-width: 30rem) {
		.six { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		.six :global(button.ui-act.title-key.cell:nth-child(3)) { border-block-start: none; }
	}
	:global(.actions-anchor) .sheet {
		background: var(--on-art-scrim);
		box-shadow: inset 0 0 0 var(--border-w) var(--on-art-ring);
	}
	:global(.actions-anchor) .cells :global(button.ui-act.title-key.cell) {
		color: var(--on-art);
		border-color: var(--on-art-ring);
	}
	:global(.actions-anchor) .cells :global(button.ui-act.title-key.cell[aria-pressed=true]) {
		background: var(--on-art-fill);
	}
</style>
