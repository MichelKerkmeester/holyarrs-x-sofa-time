<!-- The featured personal list on the Lists page: name, badge, count and bar, a sort control, and one poster per title. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import { detailPath, to } from '#lib/core/paths.ts';
	import Badge from '#lib/ui/Badge.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { dragScroll } from '#lib/ui/drag-scroll.ts';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import PosterCard from '#lib/ui/PosterCard.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { featuredCaption, maySend, serverWord, type DisplayResolver, type ListItem, type PersonalList } from './personal-lists.ts';

	let {
		list,
		items,
		resolver,
		kid = false,
		canSend = true,
		ondownload
	}: {
		list: PersonalList;
		items: ListItem[];
		resolver: DisplayResolver;
		/** A Kid account asks instead of downloading. */
		kid?: boolean;
		/** Whether this person may send a title at all. */
		canSend?: boolean;
		ondownload?: (item: ListItem) => void;
	} = $props();

	type FeaturedSort = 'notwatched' | 'list';
	// The sort holds while the page is open; nothing is saved. List order is the open state,
	// so a watched title with its check mark is visible without scrolling the row.
	let sort = $state<FeaturedSort>('list');

	const sortWord = (s: FeaturedSort) => (s === 'notwatched' ? t('requests.personalLists.sortNotWatched') : t('requests.personalLists.sortListOrder'));
	const sortItems: MenuItem[] = $derived(
		(['notwatched', 'list'] as FeaturedSort[]).map((s) => ({ label: sortWord(s), checked: s === sort, onselect: () => (sort = s) }))
	);

	// Not watched first in list order, then the watched ones, newest watch first; List order keeps the saved order.
	const sorted = $derived(
		[...items].sort((a, b) => {
			if (sort === 'list') return a.position - b.position || a.id - b.id;
			if (a.watched !== b.watched) return a.watched ? 1 : -1;
			if (a.watched && b.watched) return (b.last_watched_at ?? '').localeCompare(a.last_watched_at ?? '') || a.position - b.position;
			return a.position - b.position || a.id - b.id;
		})
	);
	// The card draws at most 20 posters; the count and View all cover every title.
	const drawn = $derived(sorted.slice(0, 20));

	const name = $derived(list.name);
	const href = $derived(to(`/lists/${list.id}`));
	const count = $derived(t('requests.personalLists.watchedCount', { watched: list.watched ?? 0, total: list.total ?? items.length }));
	const pct = $derived(list.total ? Math.round(((list.watched ?? 0) / list.total) * 100) : 0);
	const badge = $derived(list.shared ? t('requests.personalLists.shared') : t('requests.personalLists.private'));

	const progressOf = (it: ListItem) =>
		!it.watched && it.kind === 'show' && it.seen_episodes > 0 && it.aired_episodes > 0 ? Math.round((it.seen_episodes / it.aired_episodes) * 100) : undefined;
	const sendLabel = (it: ListItem) => (kid ? t('requests.personalLists.request') : t('requests.personalLists.download'));
</script>

<article class="featured">
	<header>
		<div class="titles">
			<div class="namerow">
				<a class="name" {href}>{name}</a>
				<Badge label={badge} />
			</div>
			<div class="countrow">
				<span class="count">{count}</span>
				<ProgressBar value={pct} label={count} size="sm" />
			</div>
		</div>
		<Menu variant="button" text={sortWord(sort)} label={sortWord(sort)} items={sortItems} width={200} />
	</header>
	<div class="row" use:dragScroll>
		{#each drawn as it (it.id)}
			{@const d = resolver.get(it)}
			<div class="cell">
				<PosterCard
					title={d?.name ?? ''}
					href={to(detailPath(it.kind, it.tmdb_id))}
					image={d?.poster ?? null}
					subtitle={featuredCaption(it, date)}
					progress={progressOf(it)}
					owned={it.watched ? { state: 'available', label: t('requests.personalLists.watched') } : null}
				/>
				<div class="under">
					{#if canSend && maySend(it, !kid, kid)}
						<Button size="sm" variant="secondary" icon={kid ? undefined : 'download'} onclick={() => ondownload?.(it)}>{sendLabel(it)}</Button>
					{:else}
						<span class="word">{serverWord(it)}</span>
					{/if}
				</div>
			</div>
		{/each}
	</div>
	{#if items.length > 20}
		<a class="all" {href}>{t('requests.personalLists.viewAll', { n: items.length })}</a>
	{/if}
</article>

<style>
	.featured { display: flex; flex-direction: column; gap: 14px; min-width: 0; padding: 16px; border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-1); }
	header { display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 10px 16px; }
	.titles { display: flex; flex-direction: column; gap: 8px; min-width: 0; flex: 1; }
	.namerow { display: flex; align-items: center; gap: 10px; min-width: 0; }
	.name { font: var(--t-title3); letter-spacing: var(--t-title3-track); color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.name:hover { color: var(--accent-text); }
	.countrow { display: flex; align-items: center; gap: 12px; min-width: 0; }
	.count { color: var(--text-muted); font: var(--t-callout); white-space: nowrap; }
	.countrow :global(.ui-progress) { flex: 1; max-width: 240px; }
	/* The last column peeks in, so the row reads as scrollable; drag or swipe reaches the rest. */
	.row { display: grid; grid-auto-flow: column; grid-auto-columns: calc((100% - 3 * var(--shelf-gap)) / 4.4); gap: var(--shelf-gap); overflow-x: auto; overscroll-behavior-x: contain; scroll-snap-type: x mandatory; scrollbar-width: none; padding-bottom: 4px; }
	.row::-webkit-scrollbar { display: none; }
	.cell { display: flex; flex-direction: column; gap: 8px; min-width: 0; scroll-snap-align: start; }
	.under { min-height: 32px; display: flex; align-items: center; }
	.word { color: var(--text-muted); font: var(--t-footnote); }
	.all { align-self: flex-start; color: var(--accent-text); font: var(--t-callout); font-weight: 500; min-height: 44px; display: inline-flex; align-items: center; }
	.all:hover { text-decoration: underline; text-underline-offset: 3px; }
	@media (max-width: 767px) {
		/* The name takes the first row, the sort control wraps below it. */
		.titles { flex: 1 1 100%; }
		.row { grid-auto-columns: calc((100% - var(--shelf-gap)) / 2.2); }
	}
</style>
