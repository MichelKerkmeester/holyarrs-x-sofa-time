<script lang="ts">
	// A classic field: the label above a full-width select, with an optional line under it.
	let {
		id,
		label,
		value,
		options,
		hint = '',
		onpick
	}: {
		id: string;
		label: string;
		value: string;
		options: { value: string; label: string }[];
		hint?: string;
		onpick?: (value: string) => void;
	} = $props();
</script>

<div class="sf">
	<label for={id}>{label}</label>
	<select {id} class="input" {value} onchange={(e) => onpick?.(e.currentTarget.value)}>
		{#each options as o (o.value)}<option value={o.value} selected={o.value === value}>{o.label}</option>{/each}
	</select>
	{#if hint}<span class="sf-hint">{hint}</span>{/if}
</div>

<style>
	.sf {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
	}
	label {
		color: var(--text);
		font: var(--t-subhead);
		font-weight: 600;
	}
	.sf-hint {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 400;
	}
</style>
