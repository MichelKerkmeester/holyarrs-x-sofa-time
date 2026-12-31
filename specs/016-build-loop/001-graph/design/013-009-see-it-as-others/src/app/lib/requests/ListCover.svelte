<script lang="ts">
	// A wide list cover: the backdrop of the chosen title, else a plain placeholder.
	// Drawn small for the profile mockup, as feature 4 defines it.
	import Icon from '#lib/ui/Icon.svelte';

	let { url, name, size = 'md' }: { url?: string | null; name: string; size?: 'sm' | 'md' } = $props();
</script>

<span class="list-cover {size}">
	{#if url}
		<img src={url} alt="" loading="lazy" decoding="async" />
	{:else}
		<span class="ph" aria-hidden="true"><Icon name="list" size={size === 'sm' ? 18 : 24} /></span>
	{/if}
</span>

<style>
	.list-cover { position: relative; flex: none; display: block; width: 96px; aspect-ratio: 16 / 9; border-radius: var(--r-card); overflow: hidden; background: var(--surface-2); }
	.list-cover.sm { width: 72px; }
	.list-cover img { width: 100%; height: 100%; object-fit: cover; display: block; }
	.ph { width: 100%; height: 100%; display: grid; place-items: center; color: var(--text-muted); }
</style>
