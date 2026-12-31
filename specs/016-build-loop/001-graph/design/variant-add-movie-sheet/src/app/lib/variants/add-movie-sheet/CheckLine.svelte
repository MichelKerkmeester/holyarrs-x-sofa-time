<script lang="ts">
	// The app's classic check line: a real checkbox, the label in bold and its line under it.
	let { label, hint = '', on = false, onchange }: { label: string; hint?: string; on?: boolean; onchange?: (on: boolean) => void } = $props();
</script>

<label class="checkline">
	<input type="checkbox" checked={on} onchange={(e) => onchange?.(e.currentTarget.checked)} />
	<span><b>{label}</b>{#if hint}<br /><span class="cl-hint">{hint}</span>{/if}</span>
</label>

<style>
	.cl-hint {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 400;
	}
</style>
