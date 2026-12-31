<script lang="ts">
	// The Add titles page: one search field over movies and shows, on and off the server.
	// Each result adds itself to the list with one call; nothing downloads.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { ApiError } from '#lib/core/api.ts';
	import { goto } from '$app/navigation';
	import { to } from '#lib/core/paths.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import Button from '#lib/ui/Button.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import TitleSearchField from './TitleSearchField.svelte';
	import WatchlistSuggestions from './WatchlistSuggestions.svelte';
	import { addListItem, searchTitles, watchlistSuggestions, type ListAnswer, type SearchResult } from './personal-lists.ts';

	let { list, watchlist = null }: { list: ListAnswer; watchlist?: ListAnswer | null } = $props();

	const listHref = $derived(to(`/lists/${list.id}`));
	// Keys already on the list, so a result reads Added instead of offering a second add.
	const existing = $derived(new Set(list.items.map((i) => `${i.kind}:${i.tmdb_id || i.ref}`)));
	let added = $state<Set<string>>(new Set());
	let term = $state('');
	let results = $state<SearchResult[] | null>(null);
	let searching = $state(false);
	let failed = $state(false);
	let busyKey = $state<string | null>(null);

	let timer: ReturnType<typeof setTimeout> | undefined;
	function typed() {
		clearTimeout(timer);
		const q = term.trim();
		if (!q) {
			results = null;
			failed = false;
			searching = false;
			return;
		}
		searching = true;
		timer = setTimeout(() => void run(q), 250);
	}

	async function run(q: string) {
		failed = false;
		const { results: found, failed: f } = await searchTitles(q);
		// A slow answer never replaces the words now in the field.
		if (term.trim() !== q) return;
		results = found;
		failed = f;
		searching = false;
	}

	const isAdded = (r: SearchResult) => added.has(r.key) || existing.has(r.key) || (!!r.title_id && list.items.some((i) => i.title_id === r.title_id));
	const note = $derived(results && !searching && (results.length > 0 || !failed) ? tn('requests.personalLists.resultCount', results.length) : '');

	async function add(r: SearchResult) {
		if (busyKey !== null || isAdded(r)) return;
		busyKey = r.key;
		try {
			await addListItem(list.id, r);
			added = new Set([...added, r.key]);
		} catch (e) {
			if (e instanceof ApiError && e.status === 404) {
				toasts.push(t('requests.personalLists.listGone'), 'fail');
				void goto(to('/lists'));
				return;
			}
			toasts.push(t('requests.personalLists.addFailed'), 'fail');
		} finally {
			busyKey = null;
		}
	}

	// The word for where a result is; a lookup without the field keeps the old owned mark.
	const word = (r: SearchResult) => {
		switch (r.server_state) {
			case 'on_server':
				return t('requests.personalLists.onServer');
			case 'in_cinemas':
				return t('requests.personalLists.inCinemas');
			case 'not_out_yet':
				return t('requests.personalLists.notOutYet');
			case 'not_on_server':
				return t('requests.personalLists.notOnServer');
			default:
				return r.owned_on?.length ? t('requests.personalLists.onServer') : t('requests.personalLists.notOnServer');
		}
	};
	const line = (r: SearchResult) =>
		`${t('requests.personalLists.resultLine', { kind: t(r.kind === 'movie' ? 'requests.personalLists.movie' : 'requests.personalLists.show'), year: r.year ?? '' })} ${word(r)}`;

	// The own Watchlist offers its first titles while no search is running.
	const suggestions = $derived(watchlistSuggestions(watchlist, list.id, list.items));
</script>

<div class="view">
	<header class="head">
		<span class="back">
			<IconButton icon="back" label={t('frame.top.back')} href={listHref} variant="tinted" />
		</span>
		<div class="titles">
			<h1>{t('requests.personalLists.addTitlesTitle')}</h1>
			<p>{t('requests.personalLists.toList', { name: list.name })}</p>
		</div>
		<span class="done-top">
			<Button variant="primary" href={listHref}>{t('requests.personalLists.done')}</Button>
		</span>
	</header>

	<TitleSearchField bind:term oninput={typed} label={t('requests.personalLists.searchLabel')} placeholder={t('requests.personalLists.searchPlaceholder')} {note} />

	{#if !term.trim()}
		<WatchlistSuggestions title={t('requests.personalLists.fromWatchlist')} {list} items={suggestions} />
	{/if}

	<div class="body">
		{#if searching}
			{#each [1, 2, 3] as n (n)}
				<div class="result sk" aria-hidden="true">
					<span class="poster"></span>
					<span class="text"><span class="line-sk"></span><span class="line-sk short"></span></span>
				</div>
			{/each}
		{:else if results && results.length > 0}
			{#each results as r (r.key)}
				<div class="result">
					<span class="poster">
						{#if r.poster}<img src={r.poster} alt="" />{:else}<ArtPlaceholder name={r.name} shape="poster" />{/if}
					</span>
					<span class="text">
						<span class="name">{r.name}</span>
						<span class="line">{line(r)}</span>
					</span>
					{#if isAdded(r)}
						<Button variant="secondary" size="sm" icon="check" aria-disabled="true" aria-label={t('requests.personalLists.addedName', { name: r.name })} onclick={() => {}}>
							{t('requests.personalLists.added')}
						</Button>
					{:else}
						<Button variant="primary" size="sm" icon="plus" busy={busyKey === r.key} aria-label={t('requests.personalLists.addName', { name: r.name })} onclick={() => void add(r)}>
							{t('requests.personalLists.add')}
						</Button>
					{/if}
				</div>
			{/each}
			{#if failed}
				<div class="failed">
					<span>{t('requests.personalLists.searchFailed')}</span>
					<Button variant="secondary" size="sm" onclick={() => void run(term.trim())}>{t('requests.personalLists.tryAgain')}</Button>
				</div>
			{/if}
		{:else if results && failed}
			<LoadError hasData={false} message={t('requests.personalLists.searchFailed')} onretry={() => void run(term.trim())} />
		{:else if results}
			<EmptyState icon="search" title={t('requests.personalLists.searchNoResults')} compact />
		{/if}
	</div>

	<div class="done-bottom">
		<Button variant="primary" full href={listHref}>{t('requests.personalLists.done')}</Button>
	</div>
</div>

<style>
	.view {
		display: flex;
		flex-direction: column;
	}
	.head {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		margin-bottom: var(--s-4);
	}
	.back {
		display: none;
	}
	.titles {
		flex: 1;
		min-width: 0;
	}
	h1 {
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
		color: var(--text);
	}
	.titles p {
		margin-top: var(--s-1);
		font: var(--t-body);
		color: var(--text-muted);
	}
	.done-bottom {
		display: none;
	}
	.body {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		margin-top: var(--s-4);
	}
	.result {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-2) var(--s-3);
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		min-height: 72px;
	}
	.poster {
		flex: none;
		width: 48px;
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-3);
	}
	.poster img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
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
		color: var(--text);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.line {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.failed {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
		padding: var(--s-3);
		border-radius: var(--r-card);
		background: color-mix(in srgb, var(--fail) 10%, transparent);
		color: var(--fail-text);
		font: var(--t-body);
	}
	/* The loading rows are the app's own skeleton mark. */
	.result.sk {
		background: var(--surface-1);
	}
	.sk .poster,
	.line-sk {
		display: block;
		border-radius: var(--r-sm);
		background: color-mix(in srgb, var(--text) 8%, transparent);
	}
	.sk .poster {
		height: 72px;
	}
	.line-sk {
		height: 14px;
		width: 60%;
	}
	.line-sk.short {
		width: 35%;
		height: 11px;
	}
	@media (max-width: 767px) {
		/* The phone keeps Done at the bottom edge, above the tab bar the shell pads for. */
		.view {
			min-height: calc(100dvh - var(--tabbar, 56px) - var(--s-8) - var(--s-4) - env(safe-area-inset-bottom));
		}
		.back {
			display: inline-flex;
		}
		.done-top {
			display: none;
		}
		.done-bottom {
			display: block;
			position: sticky;
			bottom: calc(var(--tabbar, 56px) + env(safe-area-inset-bottom));
			margin-top: auto;
			padding-top: var(--s-4);
			padding-bottom: var(--s-3);
			background: var(--bg);
		}
		.done-bottom::before {
			content: '';
			position: absolute;
			bottom: 100%;
			left: 0;
			right: 0;
			height: var(--s-4);
			background: linear-gradient(to top, var(--bg), transparent);
			pointer-events: none;
		}
		h1 {
			font: var(--t-title3);
			letter-spacing: var(--t-title3-track);
			text-align: center;
		}
		.titles p {
			text-align: center;
		}
		.head {
			position: relative;
		}
		.back {
			position: absolute;
			inset-inline-start: 0;
			top: 50%;
			transform: translateY(-50%);
		}
	}
</style>
