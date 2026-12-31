<script lang="ts">
	// Movies to watch: the movies of the person's own Watchlist, on the Watch
	// page. The panel layout stands under the Downloading panel on wide
	// screens, the row layout under the Movies heading on a phone. The part
	// reads the lists routes on its own and draws nothing until the first read
	// is done; a failed first read hides it and keeps the page.
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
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
	import { releaseWords, watchMovies, type DroppedKey } from './watch-movies.ts';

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

	// The year line comes from the item's own release date, so no metadata
	// read runs per movie.
	function yearOf(item: ListItem): string {
		const d = item.release_date ?? '';
		return d.length >= 4 ? d.slice(0, 4) : '';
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
</script>

{#snippet actionButton(item: ListItem, name: string, action: 'download' | 'request')}
	{#if action === 'download'}
		<Button
			size="sm"
			variant="primary"
			icon="download"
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
						{#if rel}
							<p class="p-sub">{rel.word === 'in_cinemas' ? t('watch.movies.inCinemas') : t('watch.movies.notOut')}</p>
							{#if rel.bySelf}<p class="p-sub">{t('watch.movies.bySelf')}</p>{/if}
						{:else if yearOf(item)}
							<p class="p-sub">{yearOf(item)}</p>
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
	.panel {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 14px 16px;
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.p-head { display: flex; align-items: baseline; gap: 10px; }
	.p-title { font: var(--t-headline); font-weight: 600; }
	.n { color: var(--text-muted); font: var(--t-footnote); }
	.p-row { display: flex; gap: 12px; align-items: flex-start; }
	.p-pic { flex: none; width: 44px; }
	.p-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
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
	.p-open { color: var(--text-muted); font: var(--t-footnote); font-weight: 600; text-decoration: none; }
	.p-open:hover { text-decoration: underline; color: var(--text); }
	/* The phone row scrolls sideways, two posters to a screen, so no word
	   under a poster is ever cut. */
	.row {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: calc((100% - 10px) / 2);
		gap: 10px;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		padding-bottom: 4px;
	}
	.cell { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; min-width: 0; scroll-snap-align: start; }
	.pic { display: block; width: 100%; }
	.name { color: var(--text); font: var(--t-footnote); font-weight: 600; text-decoration: none; overflow-wrap: anywhere; }
	.name:hover { text-decoration: underline; }
	.sub { color: var(--text-muted); font: var(--t-footnote); }
	.cell :global(.ui-btn) { margin-top: 2px; }
</style>
