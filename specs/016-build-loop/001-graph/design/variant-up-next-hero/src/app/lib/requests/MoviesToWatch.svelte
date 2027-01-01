<script lang="ts">
	// Movies to watch: the movies of the person's own Watchlist, on the Watch
	// page. The panel layout stands under the Downloading panel on wide
	// screens, the row layout under the Movies heading on a phone. The part
	// reads the lists routes on its own and draws nothing until the first read
	// is done; a failed first read hides it and keeps the page.
	import { onMount } from 'svelte';
	import { appLocale, t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { api } from '#lib/core/api.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import SidePanel from '#lib/ui/SidePanel.svelte';
	import SidePanelRow from '#lib/ui/SidePanelRow.svelte';
	import Movie from '#lib/mediafiles/MovieCell.svelte';
	import {
		actionFor,
		fetchList,
		fetchLists,
		ownWatchlist,
		resolveListDisplay,
		type ListDisplayItem,
		type ListItem
	} from './personal-lists.ts';
	import { releaseDate, releaseWords, watchMovies, type DroppedKey } from './watch-movies.ts';

	let { layout, limit = 6, oncount }: { layout: 'panel' | 'row'; /** The most movies it shows; the count words name them all. */ limit?: number; oncount?: (n: number) => void } = $props();

	let ready = $state(false);
	let listId = $state(0);
	let movies = $state<ListItem[]>([]);
	let display = $state<Map<number, ListDisplayItem>>(new Map());
	const canManage = $derived(session.can('manage_library') && !session.kid);
	const canAsk = $derived(session.can('ask'));
	const shown = $derived(movies.slice(0, limit));

	onMount(() => {
		void read();
	});

	async function read() {
		try {
			const lists = await fetchLists();
			const own = ownWatchlist(lists);
			if (!own) {
				ready = true;
				oncount?.(0);
				return;
			}
			listId = own.id;
			const detail = await fetchList(own.id);
			let dropped: DroppedKey[] = [];
			try {
				const r = await api.get<{ titles: DroppedKey[] }>('/my/dropped');
				dropped = r.titles ?? [];
			} catch {
				// A failed read of the drops hides nothing.
			}
			movies = watchMovies(detail.items ?? [], dropped);
			oncount?.(movies.length);
			display = await resolveListDisplay(movies.slice(0, 6), api.get);
			ready = true;
		} catch {
			// A failed first read hides the part and keeps the page.
			ready = true;
			oncount?.(0);
		}
	}

	// The date comes from the item itself, so no metadata read runs per movie.
	const dateOf = (item: ListItem) => releaseDate(item, appLocale('en-GB'));

	// The grey lines of a movie: its date, and why it cannot be had yet.
	function linesOf(item: ListItem): string[] {
		const rel = item.server_state === 'not_out_yet' ? releaseWords(item) : null;
		return [dateOf(item), rel && t(rel.word === 'in_cinemas' ? 'watch.movies.inCinemas' : 'watch.movies.notOut'), rel?.bySelf && t('watch.movies.bySelf')].filter((x): x is string => !!x);
	}

	// The word at the row end when no button stands there.
	function stateWord(item: ListItem): string {
		if (item.server_state === 'on_server') return t('watch.state.onServer');
		if (item.server_state === 'not_on_server') return t('watch.state.missing');
		return '';
	}

	// The real build routes the press through ListDownload of feature 4 phase
	// 010, which holds the one tap add, the search for a Library title and the
	// ask sheet. The mockup marks the row sent locally, so a press writes
	// nothing and no sheet opens here.
	function press(item: ListItem, action: 'download' | 'request') {
		movies = movies.map((m) => (m.id === item.id ? { ...m, sent: action === 'download' ? 'search' : 'request' } : m));
	}

	// The mockup marks the movie on the page alone, like a press on Download.
	function tick(item: ListItem) {
		movies = movies.map((m) => (m.id === item.id ? { ...m, watched: !m.watched } : m));
	}
</script>

{#snippet actionButton(item: ListItem, name: string, action: 'download' | 'request')}
	{#if action === 'download'}
		<Button
			size="sm"
			variant="primary"
			aria-label={t('watch.movies.downloadAria', { name })}
			onclick={() => press(item, 'download')}
		>
			{t('watch.action.download')}
		</Button>
	{:else}
		<Button size="sm" variant="secondary" aria-label={t('watch.movies.requestAria', { name })} onclick={() => press(item, 'request')}>
			{t('watch.movies.request')}
		</Button>
	{/if}
{/snippet}

{#if ready && movies.length > 0}
	{#if layout === 'panel'}
		<SidePanel title={t('watch.movies.title')} note={t('watch.movies.count', { n: movies.length })} more={t('watch.movies.seeAll', { n: movies.length })} href={to(`/lists/${listId}`)} grow testid="watch-movies-panel">
			{#each shown as item (item.id)}
				{@const d = display.get(item.id)}
				{@const name = d?.name ?? ''}
				{@const action = actionFor(item, canManage, canAsk)}
				<SidePanelRow {name} poster={d?.poster} href={d?.href || undefined} lines={linesOf(item)}>
					{#snippet end()}
						{#if action}{@render actionButton(item, name, action)}{:else}<span class="word">{stateWord(item)}</span>{/if}
					{/snippet}
				</SidePanelRow>
			{/each}
		</SidePanel>
	{:else}
		<div class="row" data-testid="watch-movies-row">
			{#each shown as item (item.id)}
				{@const d = display.get(item.id)}
				{@const name = d?.name ?? ''}
				{@const action = actionFor(item, canManage, canAsk)}
				<div class="cell"><Movie {item} {name} href={d?.href || undefined} poster={d?.poster} {action} onpress={press} ontick={tick} onremove={(m) => { movies = movies.filter((x) => x.id !== m.id); oncount?.(movies.length); }} /></div>
			{/each}
		</div>
	{/if}
{/if}

<style>
	.word { color: var(--text-muted); font: var(--t-footnote); white-space: nowrap; }
	/* The phone row scrolls sideways, two posters to a screen, in line with the posters of the shows above.
	   A card out of view counts as lower than it is, so it never makes the row too tall. */
	.row {
		--cell-tall: 20rem;
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: calc((100% - .75rem) / 2);
		gap: .75rem;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		padding-bottom: .25rem;
	}
	.cell { display: grid; min-width: 0; scroll-snap-align: start; }
</style>
