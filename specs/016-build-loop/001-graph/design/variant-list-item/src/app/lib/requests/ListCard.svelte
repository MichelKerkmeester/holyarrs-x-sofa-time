<script lang="ts">
	// One list on the Lists page, as a row or as a cover tile. The Watchlist carries no bar.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Badge from '#lib/ui/Badge.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import ListCover from './ListCover.svelte';
	import type { ListSummary } from './personal-lists.ts';

	let { list, view = 'rows' }: { list: ListSummary; view?: 'rows' | 'covers' } = $props();

	const href = $derived(to(`/lists/${list.id}`));
	const watchlist = $derived(list.kind === 'watchlist');
	const name = $derived(watchlist ? t('requests.personalLists.watchlistName') : list.name);
	const total = $derived(list.total ?? 0);
	const countWord = $derived(tn('requests.personalLists.titleCount', total));
	const watchedWord = $derived(total > 0 ? t('requests.personalLists.watchedOf', { watched: list.watched ?? 0, total }) : '');
	const pct = $derived(total > 0 ? ((list.watched ?? 0) / total) * 100 : 0);
	// An empty list has no watched line yet, so its tile shows the title count instead.
	const tileLine = $derived(watchlist || total === 0 ? countWord : watchedWord);
</script>

{#if view === 'rows'}
	<div class="row">
		<a class="main" {href}>
			<span class="thumb"><ListCover backdrop={list.cover_backdrop} {name} /></span>
			<span class="text">
				<span class="name">{name}</span>
				<span class="meta">{countWord}{!watchlist && watchedWord ? ` · ${watchedWord}` : ''}</span>
			</span>
			{#if list.shared}<Badge label={t('requests.personalLists.shared')} />{/if}
		</a>
	</div>
{:else}
	<div class="tile">
		<a class="main" {href}>
			<ListCover backdrop={list.cover_backdrop} {name} />
			<span class="text">
				<span class="name">{name}</span>
				<span class="metaline">
					{#if !watchlist}<Badge label={list.shared ? t('requests.personalLists.shared') : t('requests.personalLists.private')} />{/if}
					<span class="meta">{tileLine}</span>
				</span>
				{#if !watchlist && total > 0}
					<ProgressBar value={pct} label={watchedWord} size="sm" />
				{/if}
			</span>
		</a>
	</div>
{/if}

<style>
	.row {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.main {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: var(--s-3);
		min-height: 64px;
		padding: var(--s-2) var(--s-3);
		color: var(--text);
		text-decoration: none;
		border-radius: var(--r-card);
	}
	.thumb {
		flex: none;
		width: 72px;
	}
	.text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.name {
		font: var(--t-subhead);
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.meta {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.tile {
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		overflow: hidden;
	}
	.tile .main {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--s-2);
		padding: var(--s-2);
	}
	.tile .text {
		padding: 0 var(--s-1) var(--s-1);
		gap: var(--s-1);
	}
	.metaline {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--s-2);
	}
</style>
