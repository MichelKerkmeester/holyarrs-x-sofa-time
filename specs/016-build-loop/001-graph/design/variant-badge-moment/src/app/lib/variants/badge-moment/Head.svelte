<!--
	The head of a drawn message: the title and the close button, like the header
	the real sheet draws. Only the part page uses it; a real sheet draws its own.
-->
<script lang="ts">
	import IconButton from '#lib/ui/IconButton.svelte';

	let { title, onclose, closeLabel }: { title: string; onclose?: () => void; closeLabel: string } = $props();
</script>

<div class="bm-head">
	<h2>{title}</h2>
	<IconButton icon="x" label={closeLabel} variant="tinted" size="sm" tooltip={false} onclick={() => onclose?.()} />
</div>

<style>
	.bm-head {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		margin-bottom: var(--s-3);
	}
	h2 {
		flex: 1;
		min-width: 0;
		margin: 0;
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
		color: var(--text);
	}
</style>
