<!-- Variant A: one calm head line with no button in it, and the download or request button opens the row as its first card. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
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

{#snippet showAction()}
	<span class="actioncard">
		<span class="word">{t('requests.personalLists.notOnServer')}</span>
		<Button size="sm" variant="secondary" icon={sendIcon(kid)} onclick={() => ondownload?.('show', shows)}>{sendWord(kid, showCounts.missing)}</Button>
	</span>
{/snippet}

{#snippet movieAction()}
	<span class="actioncard">
		<span class="word">{t('requests.personalLists.notOnServer')}</span>
		<Button size="sm" variant="secondary" icon={sendIcon(kid)} onclick={() => ondownload?.('movie', movies)}>{sendWord(kid, movieCounts.missing)}</Button>
	</span>
{/snippet}

{#if view === 'covers'}
	<div class="tiles">
		{#if shows.length}
			<a class="tile" href={to(`/lists/${list.id}?kind=show`)}>
				<span class="art" class:noart={!artOf(showTile)}>
					{#if artOf(showTile)}<img src={artOf(showTile)} alt="" loading="lazy" />{/if}
					<span class="shade" aria-hidden="true"></span>
					<span class="over">
						<span class="tname">{t('requests.personalLists.shelfShows')}</span>
						<span class="line">{itemCountText(showCounts.total)}</span>
						{#if showTile?.next_episode}<span class="line">{t('requests.personalLists.tileNext', { name: name(showTile), code: episodeCode(showTile) })}</span>{/if}
					</span>
				</span>
			</a>
		{/if}
		{#if movies.length}
			<a class="tile" href={to(`/lists/${list.id}?kind=movie`)}>
				<span class="art" class:noart={!artOf(movieTile)}>
					{#if artOf(movieTile)}<img src={artOf(movieTile)} alt="" loading="lazy" />{/if}
					<span class="shade" aria-hidden="true"></span>
					<span class="over">
						<span class="tname">{t('requests.personalLists.shelfMovies')}</span>
						<span class="line">{itemCountText(movieCounts.total)}</span>
						{#if movieCounts.inCinemas > 0}<span class="line">{t('requests.personalLists.tileCinemas', { n: movieCounts.inCinemas })}</span>{/if}
					</span>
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
						<Menu variant="button" text={sortWord(showSort)} label={sortWord(showSort)} items={sortMenuItems(showSort, 'watched', (s) => (showSort = s))} width={200} bind:open={showMenu} />
					</div>
				</header>
				<PosterRow items={drawn(shelfItems(shows, 'show', showSort, name))} {resolver} {phone} lead={showCounts.missing > 0 ? showAction : undefined} />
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
						<Menu variant="button" text={sortWord(movieSort)} label={sortWord(movieSort)} items={sortMenuItems(movieSort, 'release', (s) => (movieSort = s))} width={200} bind:open={movieMenu} />
					</div>
				</header>
				<PosterRow items={drawn(shelfItems(movies, 'movie', movieSort, name))} {resolver} {phone} lead={movieCounts.missing > 0 ? movieAction : undefined} />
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
	.actioncard {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--s-2);
		width: 100%;
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-card);
		background: var(--surface-2);
		text-align: center;
	}
	.word {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.tiles {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--shelf-gap);
		min-width: 0;
	}
	.tile {
		display: block;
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
	.shade {
		position: absolute;
		inset-inline: 0;
		bottom: 0;
		height: 75%;
		background: linear-gradient(to top, var(--on-art-scrim-mid), var(--on-art-scrim-none));
	}
	.over {
		position: absolute;
		inset-inline: var(--s-3);
		bottom: var(--s-3);
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		color: var(--on-art);
	}
	.tname {
		font: var(--t-headline);
	}
	.line {
		font: var(--t-callout);
		color: var(--on-art-soft);
	}
	.noart .shade {
		display: none;
	}
	.noart .over {
		color: var(--text);
	}
	.noart .line {
		color: var(--text-muted);
	}
	@media (hover: hover) {
		.tile:hover .art {
			box-shadow: var(--shadow-lift);
		}
	}
	@media (min-width: 768px) {
		.head {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			gap: var(--s-2) var(--s-4);
		}
		.top,
		.under {
			display: contents;
		}
		h2 {
			order: 1;
		}
		.counts {
			order: 2;
		}
		.under :global(.ui-pop) {
			order: 3;
		}
		.all {
			order: 4;
			margin-inline-start: auto;
		}
	}
	@media (max-width: 767px) {
		.tiles {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
