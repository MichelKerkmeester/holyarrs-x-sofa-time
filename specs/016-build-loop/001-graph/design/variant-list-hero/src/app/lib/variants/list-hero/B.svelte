<!-- Variant B: no words ever sit on a picture. A small square cover beside the name
     and the facts in one tight block on the plain page, the watched line with its
     bar under the block, and the sort with the round menu in one quiet row.
     On a wide page the whole head folds into one slim row above the rows. -->
<script lang="ts">
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import Badge from '#lib/ui/Badge.svelte';
	import type { ListHeroProps } from './types.ts';
	import { coverOf } from './parts.ts';
	import SortControl from './SortControl.svelte';
	import WatchedLine from './WatchedLine.svelte';
	import HeroBack from './HeroBack.svelte';
	import HeroMenu from './HeroMenu.svelte';

	let { list, watched, total, order = 'not_watched', onorder, onmenu, back = true }: ListHeroProps = $props();

	const cover = $derived(coverOf(list));
	const countWord = $derived(tn('requests.personalLists.titleCount', total));
	const badgeWord = $derived(list.shared ? t('requests.personalLists.shared') : t('requests.personalLists.private'));
</script>

<header class="hero">
	{#if back}<span class="top"><HeroBack tone="surface" /></span>{/if}
	<div class="block">
		{#if cover}
			<span class="thumb"><img src={cover.src} alt="" /></span>
		{/if}
		<div class="words">
			<h1>{list.name}</h1>
			<div class="meta">
				<Badge label={badgeWord} />
				<span class="word">{countWord}</span>
				{#if list.shared && list.owner_name}<span class="word">{t('requests.personalLists.byName', { name: list.owner_name })}</span>{/if}
			</div>
		</div>
	</div>
	<span class="wl"><WatchedLine {watched} {total} /></span>
	<div class="actions">
		<SortControl {order} {onorder} />
		<HeroMenu {onmenu} />
	</div>
</header>

<style>
	.hero {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
	}
	.top {
		display: flex;
	}
	.block {
		display: flex;
		align-items: center;
		gap: var(--s-4);
		min-width: 0;
	}
	.thumb {
		flex: none;
		width: 72px;
		aspect-ratio: 1;
		border-radius: var(--r-card);
		overflow: hidden;
		background: var(--surface-2);
	}
	.thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.words {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	h1 {
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
		color: var(--text);
	}
	.meta {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--s-2);
	}
	.word {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.wl {
		display: block;
		min-width: 0;
	}
	.actions {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
	}
	/* A wide page: one slim row, and the rows start right under it. */
	@media (min-width: 768px) {
		.hero {
			flex-direction: row;
			align-items: center;
			gap: var(--s-4);
		}
		.block {
			flex: 1;
		}
		.thumb {
			width: 48px;
			border-radius: var(--r-sm);
		}
		h1 {
			font: var(--t-title2);
			letter-spacing: var(--t-title2-track);
		}
		.wl {
			flex: none;
			width: 220px;
		}
		.actions {
			flex: none;
			justify-content: flex-end;
		}
	}
</style>
