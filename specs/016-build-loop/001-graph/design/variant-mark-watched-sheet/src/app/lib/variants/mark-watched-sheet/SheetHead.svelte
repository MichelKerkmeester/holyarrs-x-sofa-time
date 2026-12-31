<script lang="ts">
	// The head every form of the mark sheet shares: the poster, the sheet
	// title, the title name and the close button. The name wraps instead of
	// cutting off, so a long name never ends beside free room. showArt is
	// false for the present form on desktop, where the page behind carries
	// the name; the five forms always show it, so the sheet says which title.
	import IconButton from '#lib/ui/IconButton.svelte';
	import { sized } from '#lib/core/tmdb-image.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';

	let {
		title,
		name,
		poster = null,
		showArt = true,
		closable = false,
		onclose
	}: {
		title: string;
		name: string;
		poster?: string | null;
		showArt?: boolean;
		closable?: boolean;
		onclose: () => void;
	} = $props();
</script>

<div class="top">
	{#if showArt && poster}<img class="poster" src={sized(poster, 'poster', 92)} alt="" />{/if}
	<div class="headtext">
		<h3 class="title">{title}</h3>
		{#if showArt}<p class="name">{name}</p>{/if}
	</div>
	{#if closable}<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="lg" tooltip={false} onclick={onclose} />{/if}
</div>

<style>
	.top { display: flex; align-items: center; gap: var(--s-3); min-width: 0; }
	.poster { flex: none; width: var(--s-12); aspect-ratio: 2 / 3; object-fit: cover; border-radius: var(--r-sm); background: var(--surface-2); }
	.headtext { flex: 1; min-width: 0; }
	.title { margin: 0; font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.name { margin: 0; color: var(--text-muted); font: var(--t-callout); overflow-wrap: anywhere; }
</style>
