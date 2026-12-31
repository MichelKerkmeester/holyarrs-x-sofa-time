<script lang="ts">
	import Icon from '#lib/ui/Icon.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import Options from './Options.svelte';
	import type { VisibilityChoiceProps } from './types.ts';

	let props: VisibilityChoiceProps = $props();
	const current = $derived(props.options.find(o => o.value === props.value));
	const items = $derived<MenuItem[]>(props.options.map(o => ({
		label: o.label,
		icon: o.icon,
		checked: o.value === props.value,
		disabled: o.disabled || props.disabled,
		onselect: () => {
			if (!props.disabled && !o.disabled && o.value !== props.value) props.onchange?.(o.value);
		}
	})));
</script>

{#if props.options.some(o => o.description)}
	<Options {...props} layout="summary" />
{:else}
	<div class="audience" inert={props.disabled} aria-disabled={props.disabled || undefined}>
		<Menu label={`${props.label}, ${current?.label ?? props.value}`} {items} variant="row" align="end" width={264} panelClass="vc-audience">
			{#snippet trigger()}
				{#if current?.icon}<Icon name={current.icon} size={17} />{/if}
				<span>{current?.label ?? props.value}</span>
				<Icon name="chevronDown" size={15} />
			{/snippet}
		</Menu>
	</div>
{/if}

<style>
	.audience { inline-size: min(100%, 12rem); flex: none; }
	.audience[inert] { opacity: var(--disabled-opacity); }
	.audience :global(.ui-pop) { inline-size: 100%; }
	.audience :global(.trigger.row) {
		min-block-size: var(--tap);
		padding-inline: var(--s-3);
		gap: var(--s-2);
		background: var(--surface-1);
		border: 1px solid var(--line-strong);
		font: var(--t-subhead);
	}
	.audience :global(.trigger.row:is(:hover, [aria-expanded=true])) { background: var(--surface-2); }
	.audience span { flex: 1; overflow-wrap: anywhere; }
	:global(.vc-audience .item) { min-block-size: var(--tap); }
</style>
