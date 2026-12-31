<script lang="ts">
	import Action from './Action.svelte';
	import More from './More.svelte';
	import type { TitleActionsProps } from './types.ts';

	let { items, moreLabel }: TitleActionsProps = $props();
	const lead = $derived(items.find(i => i.primary) ?? items.find(i => i.id === 'trailer'));
	const top = $derived(items.filter(i => i === lead || (lead && i.id === 'favourite')));
	const check = $derived(items.find(i => i.id === 'check'));
	const quick = $derived(items.filter(i => (i !== lead && ['trailer', 'watched', 'list'].includes(i.id)) || (!lead && i.id === 'favourite')));
	const others = $derived(items.filter(i => i !== check && !top.includes(i) && !quick.includes(i)));
</script>

<div class="title-actions cinema">
	{#if top.length}
		<div class="top">
			{#each top as item (item.id)}<Action {item} shape={item === lead ? 'line' : 'disc'} />{/each}
		</div>
	{/if}
	{#if check}<Action item={check} />{/if}
	<div class="shortcuts" class:four={quick.length === 3 && others.length > 0}>
		{#each quick as item (item.id)}<Action {item} shape="caption" />{/each}
		{#if others.length === 1}
			<Action item={others[0]} shape="caption" />
		{:else if others.length}
			<More items={others} label={moreLabel} />
		{/if}
	</div>
</div>

<style>
	.cinema {
		box-sizing: border-box;
		inline-size: min(100%, calc(7 * var(--s-16)));
		display: grid;
		gap: var(--s-1);
		padding: var(--s-2) var(--s-2) var(--s-1);
		border-radius: var(--r-panel);
		background: var(--on-art-scrim);
		box-shadow: inset 0 0 0 var(--border-w) var(--on-art-ring);
	}
	.top { display: flex; gap: var(--s-2); }
	.top :global(button.ui-act.title-key.line) {
		flex: 1 !important;
		font: var(--t-subhead);
		gap: var(--s-1);
		padding-inline: var(--s-2) !important;
	}
	.top :global(button.ui-act.title-key.disc) {
		flex: none;
		align-self: center;
		color: var(--on-art);
		background: var(--on-art-fill);
		border-color: var(--on-art-ring);
		border-radius: var(--r-btn);
	}
	.top :global(button.ui-act.title-key.disc[aria-pressed=true]) {
		background: var(--on-art);
		color: var(--accent-fill);
	}
	.cinema :global(button.ui-act.title-key.lead:not(.complete)) { background: var(--on-art); color: var(--on-art-ink); }
	.shortcuts { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(var(--tap), 1fr); }
	.shortcuts.four { grid-template-columns: 1fr 1.9fr 1fr 1fr; }
	.shortcuts :global(button.ui-act.title-key.caption) {
		justify-content: start;
		background: transparent;
		border-color: transparent;
		color: var(--on-art);
	}
	.shortcuts :global(button.ui-act.title-key.caption[aria-pressed=true]) { background: var(--on-art-fill); }
</style>
