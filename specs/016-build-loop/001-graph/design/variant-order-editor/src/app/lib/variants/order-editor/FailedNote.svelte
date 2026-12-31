<!-- The inline notice a refused save or a failed removal leaves under the header. -->
<script lang="ts">
	import Icon from '#lib/ui/Icon.svelte';

	let { word }: { word: string } = $props();
</script>

<p class="note" role="status">
	<Icon name="alert" size={16} />
	<span>{word}</span>
</p>

<style>
	.note {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		margin: 0 0 var(--s-4);
		padding: var(--s-2) var(--s-3);
		border-radius: var(--r-btn);
		background: color-mix(in srgb, var(--fail) 10%, transparent);
		color: var(--fail-text);
		font: var(--t-callout);
	}
	.note span {
		min-width: 0;
	}
</style>
