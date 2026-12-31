<script lang="ts">
	// The mark of a status: the icon of the present line, or the hollow ring of a
	// date that is not kept up to date. Shared by all five forms so the mark stays
	// the same wherever the words stand.
	import Icon from '#lib/ui/Icon.svelte';

	let { name, size = 15 }: { name: string; size?: number } = $props();
</script>

{#if name === 'ring'}
	<span class="ring" aria-hidden="true"></span>
{:else if name}
	<Icon {name} {size} />
{/if}

<style>
	.ring { flex: none; width: 13px; height: 13px; border: var(--border-w) solid var(--text-faint); border-radius: 50%; }
</style>
