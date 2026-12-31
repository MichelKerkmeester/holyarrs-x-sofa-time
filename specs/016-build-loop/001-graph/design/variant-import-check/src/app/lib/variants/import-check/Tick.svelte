<script lang="ts">
	// The tick box of the check step: a real checkbox under a drawn box, so a
	// press on the box reaches the control. Filled with the accent while the
	// part comes in. The hit area reaches the tap size on touch.
	import Icon from '#lib/ui/Icon.svelte';

	let {
		checked = $bindable(false),
		label,
		disabled = false,
		testid
	}: {
		checked?: boolean;
		label: string;
		disabled?: boolean;
		testid?: string;
	} = $props();
</script>

<label class="tick" class:off={disabled}>
	<input type="checkbox" bind:checked aria-label={label} {disabled} data-testid={testid} />
	<span class="box" aria-hidden="true"><Icon name="check" size={12} /></span>
</label>

<style>
	.tick { position: relative; display: inline-grid; place-items: center; flex: none; width: var(--s-6); height: var(--s-6); cursor: pointer; }
	.tick input { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
	.tick.off { cursor: not-allowed; }
	.tick.off input { cursor: not-allowed; }
	.box { display: grid; place-items: center; width: var(--s-5); height: var(--s-5); border: var(--border-w) solid var(--line-strong); border-radius: var(--r-sm); background: var(--surface-1); color: transparent; transition: background var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out); }
	.tick input:checked + .box { border-color: var(--accent); background: var(--accent); color: var(--text-on-red); }
	.tick input:focus-visible + .box { box-shadow: var(--focus-ring); }
	@media (pointer: coarse) {
		.tick::after { content: ''; position: absolute; inset: calc((var(--tap) - var(--s-6)) / -2); }
	}
</style>
