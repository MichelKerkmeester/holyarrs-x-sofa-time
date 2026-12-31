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
	import Poster from '#lib/ui/Poster.svelte';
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

	let { layout, oncount }: { layout: 'panel' | 'row'; oncount?: (n: number) => void } = $props();

	let ready = $state(false);
	let listId = $state(0);
	let movies = $state<ListItem[]>([]);
	let display = $state<Map<number, ListDisplayItem>>(new Map());
	const canManage = $derived(session.can('manage_library') && !session.kid);
	const canAsk = $derived(session.can('ask'));
	// The panel and the row show the first six; the count words name them all.
	const shown = $derived(movies.slice(0, 6));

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
		<aside class="panel" aria-label={t('watch.movies.title')} data-testid="watch-movies-panel">
			<div class="p-head">
				<h2 class="p-title">{t('watch.movies.title')}</h2>
				<span class="n">{t('watch.movies.count', { n: movies.length })}</span>
			</div>
			{#each shown as item (item.id)}
				{@const d = display.get(item.id)}
				{@const name = d?.name ?? ''}
				{@const rel = item.server_state === 'not_out_yet' ? releaseWords(item) : null}
				{@const action = actionFor(item, canManage, canAsk)}
				<div class="p-row">
					<a class="p-pic" href={d?.href || undefined} tabindex="-1" aria-hidden="true">
						<Poster src={d?.poster} {name} />
					</a>
					<div class="p-main">
						<a class="p-name" href={d?.href || undefined}>{name}</a>
						{#if dateOf(item)}<p class="p-sub">{dateOf(item)}</p>{/if}
						{#if rel}
							<p class="p-sub">{rel.word === 'in_cinemas' ? t('watch.movies.inCinemas') : t('watch.movies.notOut')}</p>
							{#if rel.bySelf}<p class="p-sub">{t('watch.movies.bySelf')}</p>{/if}
						{/if}
					</div>
					<div class="p-end">
						{#if action}{@render actionButton(item, name, action)}{:else}<span class="word">{stateWord(item)}</span>{/if}
					</div>
				</div>
			{/each}
			<a class="p-open" href={to(`/lists/${listId}`)}>{t('watch.movies.seeAll', { n: movies.length })}</a>
		</aside>
	{:else}
		<div class="row" data-testid="watch-movies-row">
			{#each shown as item (item.id)}
				{@const d = display.get(item.id)}
				{@const name = d?.name ?? ''}
				{@const rel = item.server_state === 'not_out_yet' ? releaseWords(item) : null}
				{@const action = actionFor(item, canManage, canAsk)}
				<div class="cell">
					<a class="pic" href={d?.href || undefined} tabindex="-1" aria-hidden="true">
						<Poster src={d?.poster} {name} />
					</a>
					<a class="name" href={d?.href || undefined}>{name}</a>
					{#if dateOf(item)}<p class="sub">{dateOf(item)}</p>{/if}
					{#if rel}
						<p class="sub">{rel.word === 'in_cinemas' ? t('watch.movies.inCinemas') : t('watch.movies.notOut')}</p>
					{:else if !action}
						<p class="sub">{stateWord(item)}</p>
					{/if}
					{#if action}{@render actionButton(item, name, action)}{/if}
				</div>
			{/each}
		</div>
	{/if}
{/if}

<style>
	/* In a taller column the panel grows with it: the movies share the room up to a limit, the link stays at the foot. */
	.panel {
		flex: 1 0 auto;
		display: flex;
		flex-direction: column;
		gap: .75rem;
		padding: 1rem;
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.p-head { display: flex; align-items: baseline; gap: .5rem; }
	.p-title { font: var(--t-headline); font-weight: 600; }
	.n { color: var(--text-muted); font: var(--t-footnote); }
	.p-row { flex: 1 0 auto; max-height: 7rem; display: flex; gap: .75rem; align-items: flex-start; }
	.p-pic { flex: none; width: 2.75rem; }
	.p-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: .125rem; }
	.p-name {
		color: var(--text);
		font: var(--t-subhead);
		font-weight: 600;
		text-decoration: none;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.p-name:hover { text-decoration: underline; }
	.p-sub { color: var(--text-muted); font: var(--t-footnote); }
	.p-end { flex: none; display: flex; align-items: center; }
	.word { color: var(--text-muted); font: var(--t-footnote); white-space: nowrap; }
	.p-open { margin-block-start: auto; color: var(--text-muted); font: var(--t-footnote); font-weight: 600; text-decoration: none; }
	.p-open:hover { text-decoration: underline; color: var(--text); }
	/* The phone row scrolls sideways, two posters to a screen, so no word
	   under a poster is ever cut. */
	.row {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: calc((100% - .625rem) / 2);
		gap: .75rem;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		padding-bottom: .25rem;
	}
	.cell { display: flex; flex-direction: column; align-items: flex-start; gap: .25rem; min-width: 0; scroll-snap-align: start; }
	.pic { display: block; width: 100%; }
	.name { color: var(--text); font: var(--t-footnote); font-weight: 600; text-decoration: none; overflow-wrap: anywhere; }
	.name:hover { text-decoration: underline; }
	.sub { color: var(--text-muted); font: var(--t-footnote); }
	.cell :global(.ui-btn) { margin-top: .125rem; }
</style>
