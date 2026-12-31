<!-- The own Watchlist on the Lists page: a TV shows shelf and a Movies shelf in the Rows view, two wide tiles in the Covers view. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { detailPath, to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import PosterCard from '#lib/ui/PosterCard.svelte';
	import Shelf from '#lib/ui/Shelf.svelte';
	import ListCover from './ListCover.svelte';
	import {
		episodeCode,
		itemCountText,
		movieCaption,
		shelfCounts,
		shelfItems,
		showCaption,
		type DisplayResolver,
		type ListItem,
		type PersonalList,
		type ShelfSort
	} from './personal-lists.ts';

	let {
		list,
		items,
		resolver,
		view = 'rows',
		phone = false,
		kid = false,
		ondownload
	}: {
		list: PersonalList;
		/** The unwatched items of the own Watchlist. */
		items: ListItem[];
		resolver: DisplayResolver;
		view?: 'rows' | 'covers';
		phone?: boolean;
		/** A Kid account asks instead of downloading. */
		kid?: boolean;
		ondownload?: (kind: 'movie' | 'show', items: ListItem[]) => void;
	} = $props();

	// The sort holds while the page is open; nothing is saved.
	let showSort = $state<ShelfSort>('watched');
	let movieSort = $state<ShelfSort>('release');

	const shows = $derived(items.filter((it) => it.kind === 'show'));
	const movies = $derived(items.filter((it) => it.kind === 'movie'));
	const showCounts = $derived(shelfCounts(shows, 'show'));
	const movieCounts = $derived(shelfCounts(movies, 'movie'));
	// A shelf draws at most 20 posters; the counts and the button cover every item.
	const drawn = (of: ListItem[]) => of.slice(0, 20);

	const sortWord = (s: ShelfSort) =>
		s === 'watched'
			? t('requests.personalLists.sortLastWatched')
			: s === 'release'
				? t('requests.personalLists.sortReleaseDate')
				: s === 'list'
					? t('requests.personalLists.sortListOrder')
					: t('requests.personalLists.sortName');

	function sortMenu(current: ShelfSort, first: ShelfSort, pick: (s: ShelfSort) => void): MenuItem[] {
		return ([first, 'list', 'name'] as ShelfSort[]).map((s) => ({ label: sortWord(s), checked: s === current, onselect: () => pick(s) }));
	}

	const nameOf = (it: ListItem) => resolver.get(it)?.name ?? '';
	const progressOf = (it: ListItem) => (it.kind === 'show' && it.seen_episodes > 0 && it.aired_episodes > 0 ? Math.round((it.seen_episodes / it.aired_episodes) * 100) : undefined);
	const captionOf = (it: ListItem) => (it.kind === 'show' ? showCaption(it, phone) : movieCaption(it));
	const sendWord = (n: number) => (kid ? t('requests.personalLists.requestCount', { n }) : t('requests.personalLists.downloadCount', { n }));

	// The Covers view: the first title of each shelf in its first sort lends its backdrop and its next line.
	const showTile = $derived(shelfItems(shows, 'show', 'watched', nameOf)[0]);
	const movieTile = $derived(shelfItems(movies, 'movie', 'release', nameOf)[0]);
</script>

{#if view === 'covers'}
	<div class="tiles">
		{#if shows.length}
			<a class="tile" href={to(`/lists/${list.id}?kind=show`)}>
				<ListCover display={showTile ? resolver.get(showTile) : undefined} shape="wide" />
				<span class="tname">{t('requests.personalLists.shelfShows')}</span>
				<span class="line">{itemCountText(showCounts.total)}</span>
				{#if showTile?.next_episode}<span class="line">{t('requests.personalLists.tileNext', { name: nameOf(showTile), code: episodeCode(showTile) })}</span>{/if}
			</a>
		{/if}
		{#if movies.length}
			<a class="tile" href={to(`/lists/${list.id}?kind=movie`)}>
				<ListCover display={movieTile ? resolver.get(movieTile) : undefined} shape="wide" />
				<span class="tname">{t('requests.personalLists.shelfMovies')}</span>
				<span class="line">{itemCountText(movieCounts.total)}</span>
				{#if movieCounts.inCinemas > 0}<span class="line">{t('requests.personalLists.tileCinemas', { n: movieCounts.inCinemas })}</span>{/if}
			</a>
		{/if}
	</div>
{:else}
	<div class="shelves">
		{#if shows.length}
			<Shelf
				title={t('requests.personalLists.shelfShows')}
				href={to(`/lists/${list.id}?kind=show`)}
				seeAll={t('requests.personalLists.viewAll', { n: showCounts.total })}
				item="var(--wl-item)"
				listKey={showSort}
				items={drawn(shelfItems(shows, 'show', showSort, nameOf))}
				key={(it: ListItem) => it.id}
			>
				{#snippet tools()}
					<div class="tools">
						<Menu variant="button" text={sortWord(showSort)} label={sortWord(showSort)} items={sortMenu(showSort, 'watched', (s) => (showSort = s))} width={200} />
						<span class="count">{t('requests.personalLists.onServerCount', { n: showCounts.onServer })}</span>
						{#if !phone && showCounts.notOut > 0}<span class="count">{t('requests.personalLists.notOutCount', { n: showCounts.notOut })}</span>{/if}
						{#if showCounts.missing > 0}<Button size="sm" variant="secondary" icon={kid ? undefined : 'download'} onclick={() => ondownload?.('show', shows)}>{sendWord(showCounts.missing)}</Button>{/if}
					</div>
				{/snippet}
				{#snippet card(it: ListItem)}
					{@const d = resolver.get(it)}
					<PosterCard title={d?.name ?? ''} href={to(detailPath(it.kind, it.tmdb_id))} image={d?.poster ?? null} subtitle={captionOf(it)} progress={progressOf(it)} />
				{/snippet}
			</Shelf>
		{/if}
		{#if movies.length}
			<Shelf
				title={t('requests.personalLists.shelfMovies')}
				href={to(`/lists/${list.id}?kind=movie`)}
				seeAll={t('requests.personalLists.viewAll', { n: movieCounts.total })}
				item="var(--wl-item)"
				listKey={movieSort}
				items={drawn(shelfItems(movies, 'movie', movieSort, nameOf))}
				key={(it: ListItem) => it.id}
			>
				{#snippet tools()}
					<div class="tools">
						<Menu variant="button" text={sortWord(movieSort)} label={sortWord(movieSort)} items={sortMenu(movieSort, 'release', (s) => (movieSort = s))} width={200} />
						<span class="count">{t('requests.personalLists.onServerCount', { n: movieCounts.onServer })}</span>
						{#if !phone && movieCounts.notOut > 0}<span class="count">{t('requests.personalLists.notOutCount', { n: movieCounts.notOut })}</span>{/if}
						{#if movieCounts.missing > 0}<Button size="sm" variant="secondary" icon={kid ? undefined : 'download'} onclick={() => ondownload?.('movie', movies)}>{sendWord(movieCounts.missing)}</Button>{/if}
					</div>
				{/snippet}
				{#snippet card(it: ListItem)}
					{@const d = resolver.get(it)}
					<PosterCard title={d?.name ?? ''} href={to(detailPath(it.kind, it.tmdb_id))} image={d?.poster ?? null} subtitle={captionOf(it)} progress={progressOf(it)} />
				{/snippet}
			</Shelf>
		{/if}
	</div>
{/if}

<style>
	.shelves { display: flex; flex-direction: column; gap: 28px; min-width: 0; }
	.tools { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 14px; min-width: 0; }
	.count { color: var(--text-muted); font: var(--t-callout); white-space: nowrap; }
	.tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--shelf-gap); min-width: 0; }
	.tile { display: flex; flex-direction: column; gap: 6px; min-width: 0; color: var(--text); }
	.tname { font: var(--t-headline); margin-top: 4px; }
	.line { color: var(--text-muted); font: var(--t-callout); }
</style>
