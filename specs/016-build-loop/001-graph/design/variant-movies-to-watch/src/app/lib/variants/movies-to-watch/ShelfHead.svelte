<script lang="ts">
	// The head of the shelf, shared by all five forms. The panel names the
	// part, the phone row leaves the title to the page's own Movies heading.
	// The count names every movie of the set, and See all opens the list.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';

	let { layout, total, listId }: { layout: 'panel' | 'row'; total: number; listId: number } = $props();
</script>

<div class="mv-head">
	{#if layout === 'panel'}<h2 class="mv-title">{t('watch.movies.title')}</h2>{/if}
	<span class="mv-count">{t('watch.movies.count', { n: total })}</span>
	<a class="mv-all" href={to(`/lists/${listId}`)}>{t('watch.movies.seeAll', { n: total })}</a>
</div>

<style>
	.mv-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--s-1) var(--s-2);
	}
	.mv-title {
		font: var(--t-headline);
		font-weight: 600;
	}
	.mv-count {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.mv-all {
		margin-inline-start: auto;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
		text-decoration: none;
	}
	.mv-all:hover {
		color: var(--text);
		text-decoration: underline;
	}
</style>
