<!-- Variant D: no poster wall. Each kind is a vertical list of quiet rows: small poster, name, caption, the server word and a progress bar for partly seen shows. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { detailPath, to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Menu from '#lib/ui/Menu.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import ListCover from '#lib/requests/ListCover.svelte';
	import { episodeCode, itemCountText, serverWord, shelfCounts, shelfItems, type ListItem, type ShelfSort } from '#lib/requests/personal-lists.ts';
	import { captionOf, nameOf, progressOf, sendIcon, sendWord, sortMenuItems, sortWord } from './shared.ts';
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
	// Rows are tall next to posters, so a kind draws fewer of them; View all reaches the rest.
	const drawn = (of: ListItem[]) => of.slice(0, phone ? 4 : 6);
	const posterOf = (it: ListItem) => {
		const d = resolver.get(it);
		return d?.poster || d?.backdrop || '';
	};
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

{#snippet row(it: ListItem)}
	{@const poster = posterOf(it)}
	{@const cap = captionOf(it, phone)}
	{@const prog = progressOf(it)}
	<a class="drow" href={to(detailPath(it.kind, it.tmdb_id))}>
		<span class="thumb">
			{#if poster}<img src={poster} alt="" loading="lazy" />{/if}
		</span>
		<span class="text">
			<span class="name">{name(it)}</span>
			{#if cap}<span class="cap">{cap}</span>{/if}
		</span>
		<span class="side">
			<span class="state">{serverWord(it)}</span>
			{#if prog !== undefined}<span class="dbar"><ProgressBar value={prog} label={t('ui.posterCard.progress', { title: name(it) })} size="sm" /></span>{/if}
		</span>
	</a>
{/snippet}

{#if view === 'covers'}
	<div class="tiles">
		{#if shows.length}
			<a class="tile" href={to(`/lists/${list.id}?kind=show`)}>
				<span class="pic"><ListCover display={showTile ? resolver.get(showTile) : undefined} shape="wide" /></span>
				<span class="text">
					<span class="tname">{t('requests.personalLists.shelfShows')}</span>
					<span class="line">{itemCountText(showCounts.total)}</span>
					{#if showTile?.next_episode}<span class="line">{t('requests.personalLists.tileNext', { name: name(showTile), code: episodeCode(showTile) })}</span>{/if}
				</span>
			</a>
		{/if}
		{#if movies.length}
			<a class="tile" href={to(`/lists/${list.id}?kind=movie`)}>
				<span class="pic"><ListCover display={movieTile ? resolver.get(movieTile) : undefined} shape="wide" /></span>
				<span class="text">
					<span class="tname">{t('requests.personalLists.shelfMovies')}</span>
					<span class="line">{itemCountText(movieCounts.total)}</span>
					{#if movieCounts.inCinemas > 0}<span class="line">{t('requests.personalLists.tileCinemas', { n: movieCounts.inCinemas })}</span>{/if}
				</span>
			</a>
		{/if}
	</div>
{:else}
	<div class="shelves">
		{#if shows.length}
			<section class="shelf">
				<header class="head">
					<div class="top">
						<h2>{t('requests.personalLists.shelfShows')}</h2>
						<a class="all" href={to(`/lists/${list.id}?kind=show`)}>{t('requests.personalLists.viewAll', { n: showCounts.total })}<Icon name="chevronRight" size={15} /></a>
					</div>
					<div class="under">
						<span class="counts">
							<span class="count">{t('requests.personalLists.onServerCount', { n: showCounts.onServer })}</span>
							{#if !phone && showCounts.notOut > 0}<span class="count">{t('requests.personalLists.notOutCount', { n: showCounts.notOut })}</span>{/if}
						</span>
						<span class="tools">
							<Menu variant="button" text={sortWord(showSort)} label={sortWord(showSort)} items={sortMenuItems(showSort, 'watched', (s) => (showSort = s))} width={200} bind:open={showMenu} />
							{#if showCounts.missing > 0}
								<Button size="sm" variant="secondary" icon={sendIcon(kid)} onclick={() => ondownload?.('show', shows)}>{sendWord(kid, showCounts.missing)}</Button>
							{/if}
						</span>
					</div>
				</header>
				<div class="list">
					{#each drawn(shelfItems(shows, 'show', showSort, name)) as it (it.id)}
						{@render row(it)}
					{/each}
				</div>
			</section>
		{/if}
		{#if movies.length}
			<section class="shelf">
				<header class="head">
					<div class="top">
						<h2>{t('requests.personalLists.shelfMovies')}</h2>
						<a class="all" href={to(`/lists/${list.id}?kind=movie`)}>{t('requests.personalLists.viewAll', { n: movieCounts.total })}<Icon name="chevronRight" size={15} /></a>
					</div>
					<div class="under">
						<span class="counts">
							<span class="count">{t('requests.personalLists.onServerCount', { n: movieCounts.onServer })}</span>
							{#if !phone && movieCounts.notOut > 0}<span class="count">{t('requests.personalLists.notOutCount', { n: movieCounts.notOut })}</span>{/if}
						</span>
						<span class="tools">
							<Menu variant="button" text={sortWord(movieSort)} label={sortWord(movieSort)} items={sortMenuItems(movieSort, 'release', (s) => (movieSort = s))} width={200} bind:open={movieMenu} />
							{#if movieCounts.missing > 0}
								<Button size="sm" variant="secondary" icon={sendIcon(kid)} onclick={() => ondownload?.('movie', movies)}>{sendWord(kid, movieCounts.missing)}</Button>
							{/if}
						</span>
					</div>
				</header>
				<div class="list">
					{#each drawn(shelfItems(movies, 'movie', movieSort, name)) as it (it.id)}
						{@render row(it)}
					{/each}
				</div>
			</section>
		{/if}
	</div>
{/if}

<style>
	.shelves {
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		min-width: 0;
	}
	.shelf {
		min-width: 0;
	}
	.head {
		margin-bottom: var(--s-2);
	}
	.top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
	}
	.under {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--s-2) var(--s-3);
		margin-top: var(--s-2);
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
	/* The menu and the button travel together, so the button never wraps onto a line alone. */
	.tools {
		display: inline-flex;
		align-items: center;
		gap: var(--s-2);
		margin-inline-start: auto;
	}
	.list {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.drow {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		align-items: center;
		gap: var(--s-3);
		min-height: var(--tap);
		padding: var(--s-2) var(--s-2);
		color: var(--text);
		border-radius: var(--r-sm);
	}
	.drow + .drow {
		border-top: var(--border-w) solid var(--line);
	}
	.drow:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.thumb {
		display: block;
		width: var(--s-12);
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-2);
	}
	.thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.text {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.name {
		font: var(--t-callout);
		font-weight: 600;
	}
	.cap {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.side {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: var(--s-1);
		flex: none;
	}
	.state {
		color: var(--text-faint);
		font: var(--t-footnote);
		white-space: nowrap;
	}
	.dbar {
		display: block;
		width: var(--s-16);
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--shelf-gap);
		min-width: 0;
	}
	/* The covers tile speaks the row language: picture at the start, words beside it. */
	.tile {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		align-items: center;
		gap: var(--s-3);
		min-width: 0;
		padding: var(--s-2);
		color: var(--text);
		border-radius: var(--r-card);
	}
	.tile:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.pic {
		display: block;
		min-width: 0;
	}
	.tname {
		font: var(--t-headline);
	}
	.line {
		color: var(--text-muted);
		font: var(--t-callout);
	}
	/* Desktop: two columns of rows, so a name and its state word stay within one glance. */
	@media (min-width: 768px) {
		.list {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--s-6);
		}
		.drow,
		.drow + .drow {
			border-top: none;
			border-bottom: var(--border-w) solid var(--line);
		}
	}
	@media (hover: hover) {
		.drow:hover,
		.tile:hover {
			background: var(--surface-2);
		}
	}
	@media (max-width: 767px) {
		.tiles {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
