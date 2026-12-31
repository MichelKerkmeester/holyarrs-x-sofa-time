<script lang="ts">
	// The app's own switch, with a hit area of the tap size on touch.
	let { checked = $bindable(false), label, testid }: { checked?: boolean; label: string; testid?: string } = $props();
</script>

<label class="switch hit">
	<input type="checkbox" role="switch" aria-label={label} bind:checked data-testid={testid} />
	<span class="sw" aria-hidden="true"></span>
</label>

<style>
	.hit { position: relative; flex: none; }
	@media (pointer: coarse) {
		.hit::after { content: ''; position: absolute; inset-inline: 0; inset-block: calc(var(--s-2) * -1); }
	}
</style>
