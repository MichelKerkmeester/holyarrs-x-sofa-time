<!-- The present form: level cards when options carry a description, a segmented bar otherwise. -->
<script lang="ts">
	import Icon from '#lib/ui/Icon.svelte';
	import Badge from '#lib/ui/Badge.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import type { VisibilityChoiceProps } from './types.ts';

	let { options, value, label, disabled = false, onchange }: VisibilityChoiceProps = $props();

	// Options with a description draw as the present level cards, short ones as the present segmented bar.
	const cards = $derived(options.some((o) => o.description));
</script>

{#if cards}
	<div class="vc-now-cards" role="radiogroup" aria-label={label}>
		{#each options as o (o.value)}
			<button
				type="button"
				role="radio"
				aria-checked={o.value === value}
				class="vc-now-card"
				class:selected={o.value === value}
				disabled={disabled || o.disabled}
				onclick={() => !disabled && !o.disabled && o.value !== value && onchange?.(o.value)}
			>
				<span class="vc-now-icon"><Icon name={o.icon ?? 'eye'} size={22} /></span>
				<span class="vc-now-body">
					<span class="vc-now-title">{o.label}</span>
					{#if o.description}<span class="vc-now-desc">{o.description}</span>{/if}
				</span>
			</button>
		{/each}
	</div>
{:else}
	<SegmentedControl
		{label}
		options={options.map((o) => ({ value: o.value, label: o.label, disabled: o.disabled }))}
		{value}
		wrap
		onchange={(v) => !disabled && onchange?.(v)}
	/>
{/if}

<style>
	.vc-now-cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--s-3); }
	.vc-now-card {
		display: flex; flex-direction: column; align-items: flex-start; gap: var(--s-3);
		padding: var(--s-4); border-radius: var(--r-panel); border: 1.5px solid var(--line);
		background: var(--surface-1); cursor: pointer; text-align: start;
		transition: border-color var(--dur-fast) var(--ease-out), box-shadow var(--dur-fast) var(--ease-out);
	}
	.vc-now-card:hover:not(:disabled) { border-color: var(--line-strong); }
	.vc-now-card.selected { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
	.vc-now-card:disabled { opacity: var(--disabled-opacity); cursor: default; }
	.vc-now-card:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.vc-now-icon { width: 40px; height: 40px; display: grid; place-items: center; border-radius: 50%; background: var(--accent-soft); color: var(--accent-text); }
	.vc-now-body { display: flex; flex-direction: column; gap: var(--s-1); }
	.vc-now-title { font: var(--t-headline); font-weight: 600; display: flex; align-items: center; gap: var(--s-2); }
	.vc-now-desc { font: var(--t-callout); color: var(--text-muted); }
	@media (max-width: 900px) { .vc-now-cards { grid-template-columns: 1fr; } }
</style>
