<!-- Variant B: each kind is its own panel. The head carries only the title and View all, and every control sits in a footer under the row. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Menu from '#lib/ui/Menu.svelte';
	import ListCover from '#lib/requests/ListCover.svelte';
	import { episodeCode, itemCountText, shelfCounts, shelfItems, type ListItem, type ShelfSort } from '#lib/requests/personal-lists.ts';
	import PosterRow from './PosterRow.svelte';
	import { DRAWN, nameOf, sendIcon, sendWord, sortMenuItems, sortWord } from './shared.ts';
	import type { WatchlistShelfProps } from './types.ts';

	let { list, items, resolver, view = 'rows', phone = false, kid = false, menuOpen = false, ondownload }: WatchlistShelfProps = $props();

	let showSort = $state<ShelfSort>('watched');
	let movieSort = $state<ShelfSort>('release');
	let showMenu = $state(false);
	let movieMenu = $state(false);

	const shows = $derived(items.filter((it) => it.kind === 'show'));
	const movies = $derived(items.filter((it) => it.kind === 'movie'));
	const showCounts = $derived(shelfCounts(shows, 'show'));
	const movieCounts = $derived(shelfCounts(movies, 'movie'));
	const name = (it: ListItem) => nameOf(resolver, it);
	const drawn = (of: ListItem[]) => of.slice(0, DRAWN);
	// The preview page asks for the first shelf's menu open.
	$effect(() => {
		if (!menuOpen) return;
		if (shows.length) showMenu = true;
		else if (movies.length) movieMenu = true;
	});

	// The covers face: the first title of each kind in its first sort lends its backdrop and its next line.
	const showTile = $derived(shelfItems(shows, 'show', 'watched', name)[0]);
	const movieTile = $derived(shelfItems(movies, 'movie', 'release', name)[0]);
</script>

{#if view === 'covers'}
	<div class="panels">
		{#if shows.length}
			<section class="panel">
				<a class="tile" href={to(`/lists/${list.id}?kind=show`)}>
					<ListCover display={showTile ? resolver.get(showTile) : undefined} shape="wide" />
					<span class="tname">{t('requests.personalLists.shelfShows')}</span>
					<span class="line">{itemCountText(showCounts.total)}</span>
					{#if showTile?.next_episode}<span class="line">{t('requests.personalLists.tileNext', { name: name(showTile), code: episodeCode(showTile) })}</span>{/if}
				</a>
			</section>
		{/if}
		{#if movies.length}
			<section class="panel">
				<a class="tile" href={to(`/lists/${list.id}?kind=movie`)}>
					<ListCover display={movieTile ? resolver.get(movieTile) : undefined} shape="wide" />
					<span class="tname">{t('requests.personalLists.shelfMovies')}</span>
					<span class="line">{itemCountText(movieCounts.total)}</span>
					{#if movieCounts.inCinemas > 0}<span class="line">{t('requests.personalLists.tileCinemas', { n: movieCounts.inCinemas })}</span>{/if}
				</a>
			</section>
		{/if}
	</div>
{:else}
	<div class="shelves">
		{#if shows.length}
			<section class="panel">
				<header class="head">
					<h2>{t('requests.personalLists.shelfShows')}</h2>
					<a class="all" href={to(`/lists/${list.id}?kind=show`)}>{t('requests.personalLists.viewAll', { n: showCounts.total })}<Icon name="chevronRight" size={15} /></a>
				</header>
				<PosterRow items={drawn(shelfItems(shows, 'show', showSort, name))} {resolver} {phone} />
				<footer class="foot">
					<Menu variant="button" text={sortWord(showSort)} label={sortWord(showSort)} items={sortMenuItems(showSort, 'watched', (s) => (showSort = s))} width={200} bind:open={showMenu} />
					<span class="right">
						<span class="counts">
							<span class="count">{t('requests.personalLists.onServerCount', { n: showCounts.onServer })}</span>
							{#if !phone && showCounts.notOut > 0}<span class="count">{t('requests.personalLists.notOutCount', { n: showCounts.notOut })}</span>{/if}
						</span>
						{#if showCounts.missing > 0}
							<Button size="sm" variant="secondary" icon={sendIcon(kid)} onclick={() => ondownload?.('show', shows)}>{sendWord(kid, showCounts.missing)}</Button>
						{/if}
					</span>
				</footer>
			</section>
		{/if}
		{#if movies.length}
			<section class="panel">
				<header class="head">
					<h2>{t('requests.personalLists.shelfMovies')}</h2>
					<a class="all" href={to(`/lists/${list.id}?kind=movie`)}>{t('requests.personalLists.viewAll', { n: movieCounts.total })}<Icon name="chevronRight" size={15} /></a>
				</header>
				<PosterRow items={drawn(shelfItems(movies, 'movie', movieSort, name))} {resolver} {phone} />
				<footer class="foot">
					<Menu variant="button" text={sortWord(movieSort)} label={sortWord(movieSort)} items={sortMenuItems(movieSort, 'release', (s) => (movieSort = s))} width={200} bind:open={movieMenu} />
					<span class="right">
						<span class="counts">
							<span class="count">{t('requests.personalLists.onServerCount', { n: movieCounts.onServer })}</span>
							{#if !phone && movieCounts.notOut > 0}<span class="count">{t('requests.personalLists.notOutCount', { n: movieCounts.notOut })}</span>{/if}
						</span>
						{#if movieCounts.missing > 0}
							<Button size="sm" variant="secondary" icon={sendIcon(kid)} onclick={() => ondownload?.('movie', movies)}>{sendWord(kid, movieCounts.missing)}</Button>
						{/if}
					</span>
				</footer>
			</section>
		{/if}
	</div>
{/if}

<style>
	.shelves {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
		min-width: 0;
	}
	.panel {
		min-width: 0;
		padding: var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
	}
	.head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
		margin-bottom: var(--s-3);
	}
	h2 {
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.all {
		display: inline-flex;
		align-items: center;
		gap: var(--s-1);
		min-height: var(--tap);
		flex: none;
		color: var(--accent-text);
		font: var(--t-callout);
		font-weight: 500;
		border-radius: var(--r-sm);
	}
	.all:hover {
		text-decoration: underline;
	}
	.all:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	/* The footer keeps the counts and the button together, so the button never wraps onto a line alone. */
	.foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--s-2) var(--s-3);
		margin-top: var(--s-3);
		padding-top: var(--s-3);
		border-top: var(--border-w) solid var(--line);
	}
	.right {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--s-2) var(--s-3);
		margin-inline-start: auto;
		min-width: 0;
	}
	.counts {
		display: inline-flex;
		flex-wrap: wrap;
		gap: var(--s-2) var(--s-3);
		min-width: 0;
	}
	.count {
		color: var(--text-muted);
		font: var(--t-callout);
		white-space: nowrap;
	}
	.panels {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--shelf-gap);
		min-width: 0;
	}
	.tile {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
		color: var(--text);
		border-radius: var(--r-card);
	}
	.tile:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.tname {
		font: var(--t-headline);
		margin-top: var(--s-1);
	}
	.line {
		color: var(--text-muted);
		font: var(--t-callout);
	}
	@media (max-width: 767px) {
		.panel {
			padding: var(--s-3);
		}
		/* Phone: the sort sits on its own line, the counts and the button share the next. */
		.right {
			width: 100%;
			margin-inline-start: 0;
			justify-content: space-between;
		}
		.panels {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
