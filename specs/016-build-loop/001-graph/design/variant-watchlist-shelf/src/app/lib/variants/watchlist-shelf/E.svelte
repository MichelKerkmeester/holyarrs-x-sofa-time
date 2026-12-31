<!-- Variant E: the server state rides the poster as a pill on the art. The head keeps the sort and View all on the first line, the counts and the button on the second. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import ArtPill from '#lib/ui/ArtPill.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Menu from '#lib/ui/Menu.svelte';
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
	const artOf = (it: ListItem | undefined) => {
		const d = it ? resolver.get(it) : undefined;
		return d?.backdrop || d?.poster || '';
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

{#if view === 'covers'}
	<div class="tiles">
		{#if shows.length}
			<a class="tile" href={to(`/lists/${list.id}?kind=show`)}>
				<span class="art">
					{#if artOf(showTile)}<img src={artOf(showTile)} alt="" loading="lazy" />{/if}
					<span class="pill"><ArtPill text={itemCountText(showCounts.total)} tone="plain" /></span>
				</span>
				<span class="tname">{t('requests.personalLists.shelfShows')}</span>
				{#if showTile?.next_episode}<span class="line">{t('requests.personalLists.tileNext', { name: name(showTile), code: episodeCode(showTile) })}</span>{/if}
			</a>
		{/if}
		{#if movies.length}
			<a class="tile" href={to(`/lists/${list.id}?kind=movie`)}>
				<span class="art">
					{#if artOf(movieTile)}<img src={artOf(movieTile)} alt="" loading="lazy" />{/if}
					<span class="pill"><ArtPill text={itemCountText(movieCounts.total)} tone="plain" /></span>
				</span>
				<span class="tname">{t('requests.personalLists.shelfMovies')}</span>
				{#if movieCounts.inCinemas > 0}<span class="line">{t('requests.personalLists.tileCinemas', { n: movieCounts.inCinemas })}</span>{/if}
			</a>
		{/if}
	</div>
{:else}
	<div class="shelves">
		{#if shows.length}
			<section class="shelf">
				<header class="head">
					<div class="line1">
						<h2>{t('requests.personalLists.shelfShows')}</h2>
						<span class="l1right">
							<Menu variant="button" text={sortWord(showSort)} label={sortWord(showSort)} items={sortMenuItems(showSort, 'watched', (s) => (showSort = s))} width={200} bind:open={showMenu} />
							<a class="all" href={to(`/lists/${list.id}?kind=show`)}>{t('requests.personalLists.viewAll', { n: showCounts.total })}<Icon name="chevronRight" size={15} /></a>
						</span>
					</div>
					<div class="line2">
						<span class="counts">
							<span class="count">{t('requests.personalLists.onServerCount', { n: showCounts.onServer })}</span>
							{#if !phone && showCounts.notOut > 0}<span class="count">{t('requests.personalLists.notOutCount', { n: showCounts.notOut })}</span>{/if}
						</span>
						{#if showCounts.missing > 0}
							<span class="end"><Button size="sm" variant="secondary" icon={sendIcon(kid)} onclick={() => ondownload?.('show', shows)}>{sendWord(kid, showCounts.missing)}</Button></span>
						{/if}
					</div>
				</header>
				<PosterRow items={drawn(shelfItems(shows, 'show', showSort, name))} {resolver} {phone} mark />
			</section>
		{/if}
		{#if movies.length}
			<section class="shelf">
				<header class="head">
					<div class="line1">
						<h2>{t('requests.personalLists.shelfMovies')}</h2>
						<span class="l1right">
							<Menu variant="button" text={sortWord(movieSort)} label={sortWord(movieSort)} items={sortMenuItems(movieSort, 'release', (s) => (movieSort = s))} width={200} bind:open={movieMenu} />
							<a class="all" href={to(`/lists/${list.id}?kind=movie`)}>{t('requests.personalLists.viewAll', { n: movieCounts.total })}<Icon name="chevronRight" size={15} /></a>
						</span>
					</div>
					<div class="line2">
						<span class="counts">
							<span class="count">{t('requests.personalLists.onServerCount', { n: movieCounts.onServer })}</span>
							{#if !phone && movieCounts.notOut > 0}<span class="count">{t('requests.personalLists.notOutCount', { n: movieCounts.notOut })}</span>{/if}
						</span>
						{#if movieCounts.missing > 0}
							<span class="end"><Button size="sm" variant="secondary" icon={sendIcon(kid)} onclick={() => ondownload?.('movie', movies)}>{sendWord(kid, movieCounts.missing)}</Button></span>
						{/if}
					</div>
				</header>
				<PosterRow items={drawn(shelfItems(movies, 'movie', movieSort, name))} {resolver} {phone} mark />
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
		margin-bottom: var(--s-3);
	}
	.line1 {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--s-2) var(--s-3);
	}
	.l1right {
		display: inline-flex;
		align-items: center;
		gap: var(--s-2);
		margin-inline-start: auto;
	}
	.line2 {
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
	/* The button sits at the end of the counts line, never under it alone. */
	.end {
		display: inline-flex;
		align-items: center;
		margin-inline-start: auto;
	}
	.tiles {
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
	.art {
		position: relative;
		display: block;
		aspect-ratio: var(--wide-ratio);
		border-radius: var(--r-card);
		overflow: hidden;
		background: var(--surface-2);
		box-shadow: var(--shadow-card);
		transition: box-shadow var(--dur) var(--ease-out);
	}
	.art img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.pill {
		position: absolute;
		inset-block-start: var(--s-2);
		inset-inline-start: var(--s-2);
	}
	.tname {
		font: var(--t-headline);
		margin-top: var(--s-1);
	}
	.line {
		color: var(--text-muted);
		font: var(--t-callout);
	}
	@media (hover: hover) {
		.tile:hover .art {
			box-shadow: var(--shadow-lift);
		}
	}
	@media (max-width: 767px) {
		.tiles {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
