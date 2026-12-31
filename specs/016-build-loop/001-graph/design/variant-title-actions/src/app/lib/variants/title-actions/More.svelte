<script lang="ts">
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import Icon, { type IconName } from '#lib/ui/Icon.svelte';
	import type { ActionItem } from './types.ts';

	let { items, label, compact = false }: { items: ActionItem[]; label: string; compact?: boolean } = $props();
	const entries = $derived<MenuItem[]>(items.map(item => ({
		label: item.label,
		icon: item.icon as IconName,
		switch: item.on,
		disabled: item.disabled,
		onselect: item.onclick
	})));
</script>

<div class="choices" class:compact>
	<Menu {label} items={entries} variant="row" panelClass="title-choices">
		{#snippet trigger()}
			<Icon name="more" size={20} />
			{#if !compact}<span>{label}</span>{/if}
		{/snippet}
	</Menu>
</div>

<style>
	.choices, .choices :global(.ui-pop) { display: flex; min-inline-size: var(--tap); }
	.choices :global(.ui-pop) { flex: 1; }
	.choices :global(.trigger.row) {
		min-block-size: var(--tap);
		flex-direction: column;
		justify-content: start;
		gap: var(--s-1);
		padding: var(--s-2) var(--s-1);
		color: var(--on-art);
		font: var(--t-footnote);
		overflow-wrap: anywhere;
		text-align: center;
	}
	.compact :global(.trigger.row) { justify-content: center; padding: 0; color: var(--text-on-red); border-radius: inherit; }
	.choices :global(.trigger.row:hover), .choices :global(.trigger.row[aria-expanded=true]) { background: var(--on-art-fill); }
	.choices :global(.trigger.row:focus-visible) {
		outline: calc(2 * var(--border-w)) solid currentColor;
		outline-offset: calc(-1 * var(--s-1));
	}
	:global(.panel.title-choices .item) { min-block-size: var(--tap); }
</style>
