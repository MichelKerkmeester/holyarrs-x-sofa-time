<script lang="ts">
	// The Up next page: every show with its next episode, sorted and split into
	// the two dated groups, with the Dropped section at the end. The cards carry
	// the dots menu with Drop show. The search field and the filter match the
	// list names too: the lists and their items are read once, on the first
	// focus of the search field or the first opening of the filter, so the page
	// load does not wait for them. A failed list read leaves the list choice
	// out and the search matches the rest.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { onMount, tick, type Component } from 'svelte';
	import { page } from '$app/state';
	import Button from '#lib/ui/Button.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import A from '#lib/variants/watch-filter/A.svelte';
	import B from '#lib/variants/watch-filter/B.svelte';
	import C from '#lib/variants/watch-filter/C.svelte';
	import D from '#lib/variants/watch-filter/D.svelte';
	import E from '#lib/variants/watch-filter/E.svelte';
	import type { WatchFilterProps } from '#lib/variants/watch-filter/types.ts';
	import { api, message } from '#lib/core/api.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { setTopCrumbs } from '#lib/core/top-crumbs.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { searchBody } from '#lib/discover/index.ts';
	import { fetchList, fetchLists, listName, listNamesByTitle, type ListItem } from '#lib/requests/index.ts';
	import {
		DroppedShows,
		PosterCell,
		SplitDaysControl,
		UpNextFilter,
		bringBack,
		dropTitle,
		filterShows,
		loadDropped,
		saveWatchSort,
		sortShows,
		splitWatch,
		startSort,
		watchCode,
		type DroppedTitle,
		type DropTarget,
		type UpNextAnswer,
		type UpNextShow,
		type WatchSort
	} from '#lib/mediafiles/index.ts';

	let answer = $state<UpNextAnswer | null>(null);
	let rows = $state<UpNextShow[]>([]);
	let failed = $state(false);
	let loading = $state(true);
	let sort = $state<WatchSort>('last');
	// The split days: the answer's value until the owner saves a new one, which
	// regroups the page at once.
	let days = $state(30);
	let wide = $state(true);
	let dropping = $state<ReadonlySet<number>>(new Set());
	// Item ids whose Download press queued a search; their buttons read Searching until the next read.
	let pressed = $state<ReadonlySet<number>>(new Set());
	// The search words and the filter choices.
	let query = $state('');
	let server = $state('all');
	let genre = $state('');
	let list = $state('');
	// The list names per show and every list name, read on the first search
	// focus or filter opening.
	let listNames = $state<Record<string, string>>({});
	let listOptions = $state<string[]>([]);
	let listsRead = false;
	let moreOpen = $state(false);
	const canDownload = $derived(session.can('manage_library') && !session.kid);
	const editable = $derived(session.can('owner'));
	// The Dropped section: closed unless the address asks for it, read on first open.
	let droppedOpen = $state(false);
	let droppedTitles = $state<DroppedTitle[]>([]);
	let droppedLoading = $state(false);
	let droppedFailed = $state(false);
	let droppedLoaded = $state(false);

	const sortWord = $derived(sort.startsWith('last') ? t('watch.sortLast') : t('watch.sortName'));
	const sortItems = $derived<MenuItem[]>([
		{ label: t('watch.sortLast'), checked: sort === 'last' || sort === 'last-asc', onselect: () => pickSort('last') },
		{ label: t('watch.sortName'), checked: sort === 'name' || sort === 'name-desc', onselect: () => pickSort('name') }
	]);
	const genres = $derived([...new Set(rows.flatMap((s) => s.genres ?? []))].sort());
	const shown = $derived(filterShows(rows, { query, server, genre, listNames, list }));
	const filtering = $derived(query.trim() !== '' || server !== 'all' || genre !== '' || list !== '');
	const split = $derived(splitWatch(shown, days));
	const droppedCount = $derived(answer?.dropped ?? 0);

	// The variant forms, picked with ?variant=A to ?variant=E. Without the
	// parameter the page keeps the present filter, sort and days controls.
	const forms: Record<string, Component<WatchFilterProps>> = { A, B, C, D, E };
	const Form = $derived(forms[page.url.searchParams.get('variant') ?? ''] ?? null);

	function pickSort(base: 'last' | 'name') {
		const round: WatchSort = base === 'last' ? 'last-asc' : 'name-desc';
		const next: WatchSort = sort === base ? round : base;
		applySort(next);
	}

	function applySort(next: WatchSort) {
		sort = next;
		rows = sortShows(rows, next);
		saveWatchSort(next);
	}

	function pickFilter(patch: { server?: string; genre?: string; list?: string }) {
		if (patch.server !== undefined) server = patch.server;
		if (patch.genre !== undefined) genre = patch.genre;
		if (patch.list !== undefined) list = patch.list;
	}

	function clearFilters() {
		query = '';
		server = 'all';
		genre = '';
		list = '';
	}

	// The lists and their items, once. The names feed the search and the list
	// choice; a failed read leaves both out.
	async function readLists() {
		if (listsRead) return;
		listsRead = true;
		try {
			const lists = await fetchLists();
			listOptions = lists.map((l) => listName(l)).sort();
			const itemsByList: Record<number, ListItem[]> = {};
			await Promise.all(
				lists.map(async (l) => {
					try {
						itemsByList[l.id] = (await fetchList(l.id)).items ?? [];
					} catch {
						itemsByList[l.id] = [];
					}
				})
			);
			listNames = listNamesByTitle(lists, itemsByList);
		} catch {
			// The search matches the rest.
		}
	}

	function applyFresh(a: UpNextAnswer) {
		answer = a;
		days = a.days ?? 30;
		rows = sortShows(a.shows.map((s) => ({ ...s, pending: false })), sort);
		// The new states replace the Searching words of earlier presses.
		pressed = new Set();
	}

	async function read(): Promise<UpNextAnswer | null> {
		try {
			const a = await api.get<UpNextAnswer>('/my/up-next');
			applyFresh(a);
			failed = false;
			return a;
		} catch {
			failed = true;
			return null;
		} finally {
			loading = false;
		}
	}

	async function readDropped() {
		droppedLoading = true;
		droppedFailed = false;
		try {
			droppedTitles = await loadDropped();
			droppedLoaded = true;
		} catch {
			droppedFailed = true;
		} finally {
			droppedLoading = false;
		}
	}

	function toggleDropped() {
		droppedOpen = !droppedOpen;
		if (droppedOpen && !droppedLoaded) void readDropped();
	}

	onMount(() => {
		setTopCrumbs({ label: t('watch.title'), href: to('/watch') }, t('watch.upNext'));
		sort = startSort(page.url.searchParams.get('sort'));
		const mq = window.matchMedia('(min-width: 768px)');
		wide = mq.matches;
		const onWidth = () => (wide = mq.matches);
		mq.addEventListener('change', onWidth);
		if (page.url.searchParams.get('dropped') === '1') {
			droppedOpen = true;
			void readDropped();
		}
		void read();
		return () => mq.removeEventListener('change', onWidth);
	});

	function without(set: ReadonlySet<number>, id: number): ReadonlySet<number> {
		const next = new Set(set);
		next.delete(id);
		return next;
	}

	// The drop from a card menu: the card leaves at once, the toast offers Undo,
	// and a failed save puts the card back at its old place.
	async function runDrop(show: UpNextShow) {
		if (dropping.has(show.title_id)) return;
		const index = rows.findIndex((r) => r.title_id === show.title_id);
		if (index < 0) return;
		const target: DropTarget = { kind: 'show', tmdb_id: show.tmdb_id, ref: show.ref };
		rows = rows.filter((r) => r.title_id !== show.title_id);
		dropping = new Set(dropping).add(show.title_id);
		await tick();
		const names = document.querySelectorAll<HTMLAnchorElement>('[data-testid="poster-cell"] .name');
		(names[index] ?? names[index - 1])?.focus();
		try {
			await dropTitle(target);
		} catch {
			rows = [...rows.slice(0, index), show, ...rows.slice(index)];
			dropping = without(dropping, show.title_id);
			toasts.push(t('watch.drop.failed', { name: show.name }), 'fail');
			return;
		}
		dropping = without(dropping, show.title_id);
		await read();
		toasts.push(t('watch.drop.done', { name: show.name }), 'ok', {
			action: { label: t('watch.tick.undo'), run: () => void runUndoDrop(show, target) }
		});
	}

	async function runUndoDrop(show: UpNextShow, target: DropTarget) {
		try {
			await bringBack(target);
		} catch {
			toasts.push(t('watch.dropped.backFailed', { name: show.name }), 'fail');
			return;
		}
		await read();
	}

	async function download(show: UpNextShow) {
		const code = watchCode(show);
		try {
			const r = await api.post<{ job_ids?: number[]; imports_again?: number }>(`/titles/${show.title_id}/search`, searchBody({ kind: 'episode', item_id: show.next.item_id }));
			if (!r?.job_ids?.length && !r?.imports_again) {
				toasts.push(t('watch.download.none', { name: show.name }), 'warn');
				return;
			}
			toasts.push(t('watch.download.started', { name: show.name, code }), 'info');
			pressed = new Set(pressed).add(show.next.item_id);
		} catch (e) {
			toasts.push(t('watch.download.failed', { name: show.name, code }), 'fail', { body: message(e) });
		}
	}

	// Bring back from the Dropped section: the row leaves at once, Up next is
	// read again and the toast offers Undo, which sends the old drop time back.
	async function runBack(title: DroppedTitle) {
		const index = droppedTitles.findIndex((d) => d.tmdb_id === title.tmdb_id && d.ref === title.ref);
		droppedTitles = droppedTitles.filter((d) => d !== title);
		try {
			await bringBack({ kind: title.kind, tmdb_id: title.tmdb_id, ref: title.ref });
		} catch {
			droppedTitles = [...droppedTitles.slice(0, index), title, ...droppedTitles.slice(index)];
			toasts.push(t('watch.dropped.backFailed', { name: title.name }), 'fail');
			return;
		}
		await read();
		toasts.push(t('watch.dropped.backDone', { name: title.name }), 'ok', {
			action: { label: t('watch.tick.undo'), run: () => void runUndoBack(title) }
		});
	}

	async function runUndoBack(title: DroppedTitle) {
		try {
			await dropTitle({ kind: title.kind, tmdb_id: title.tmdb_id, ref: title.ref }, { dropped_at: title.dropped_at, import_run_id: title.import_run_id });
		} catch {
			toasts.push(t('watch.dropped.undoFailed', { name: title.name }), 'fail');
			return;
		}
		await read();
		droppedLoaded = false;
		await readDropped();
	}
</script>

<PageHeader title={t('watch.upNext')} subtitle={answer ? tn('watch.shows', shown.length) : undefined}>
	{#snippet actions()}
		{#if !wide}
			<IconButton icon="back" label={t('frame.top.back')} variant="tinted" onclick={() => history.length > 1 ? history.back() : (location.href = to('/watch'))} />
		{/if}
		{#if wide}
			<label class="search">
				<Icon name="search" size={16} />
				<input type="search" placeholder={t('watch.filter.search')} aria-label={t('watch.filter.search')} bind:value={query} onfocus={() => void readLists()} />
			</label>
		{/if}
		{#if Form}
			<Form
				{server}
				{genre}
				{genres}
				lists={listOptions}
				{list}
				onfilter={pickFilter}
				onopenfilter={() => void readLists()}
				{sort}
				onsort={applySort}
				{days}
				canEditDays={editable}
				ondays={(d) => (days = d)}
			/>
		{:else}
			<UpNextFilter {server} {genre} {genres} lists={listOptions} {list} onchange={pickFilter} onopen={() => void readLists()}>
				{#snippet split()}
					<SplitDaysControl {days} {editable} onsaved={(d) => (days = d)} />
				{/snippet}
			</UpNextFilter>
			{#if !wide}
				<IconButton icon="more" label={t('watch.filter.more')} variant="tinted" aria-haspopup="dialog" onclick={() => (moreOpen = true)} />
			{/if}
			<Menu label={`${t('watch.sortLabel')}: ${sortWord}`} variant="button" width={200} align="end" items={sortItems}>
				{#snippet trigger()}
					<span>{sortWord}</span>
					<Icon name="chevronDown" size={14} />
				{/snippet}
			</Menu>
		{/if}
	{/snippet}
</PageHeader>

<!-- The phone "…" sheet holds the split days control of the present form. -->
<Sheet bind:open={moreOpen} title={t('watch.filter.more')} placement="bottom">
	<div class="sheet-body"><SplitDaysControl {days} {editable} onsaved={(d) => (days = d)} /></div>
</Sheet>

{#if loading}
	<div class="grid" aria-hidden="true">
		{#each Array.from({ length: 8 }) as _, i (i)}
			<div class="sk-cell"><Skeleton shape="poster" /><Skeleton lines={2} /></div>
		{/each}
	</div>
{:else if failed && !answer}
	<LoadError hasData={false} message={t('watch.loadError')} onretry={() => void read()} busy={loading} />
{:else if answer}
	{#if failed}
		<LoadError hasData message={t('watch.loadError')} onretry={() => void read()} />
	{/if}
	{#if rows.length > 0}
		{#if shown.length === 0}
			<div class="none">
				<p>{t('watch.filter.none')}</p>
				<Button variant="secondary" size="sm" onclick={clearFilters}>{t('watch.filter.clear')}</Button>
			</div>
		{:else if wide}
			{#if split.recent.length > 0}
				<section class="group" data-testid="watch-group-recent">
					<h2 class="group-head">{t('watch.groups.recent')}<span class="n">{tn('watch.shows', split.recent.length)}</span></h2>
					<div class="grid">
						{#each split.recent as show (show.title_id)}
							<PosterCell {show} {canDownload} ondownload={download} ondrop={runDrop} dropping={dropping.has(show.title_id)} />
						{/each}
					</div>
				</section>
			{/if}
			{#if split.away.length > 0}
				<section class="group" data-testid="watch-group-away">
					<h2 class="group-head">{t('watch.groups.away')}<span class="n">{tn('watch.shows', split.away.length)}</span></h2>
					<div class="grid">
						{#each split.away as show (show.title_id)}
							<PosterCell {show} {canDownload} ondownload={download} ondrop={runDrop} dropping={dropping.has(show.title_id)} />
						{/each}
					</div>
				</section>
			{/if}
		{:else}
			<div class="grid">
				{#each shown as show (show.title_id)}
					<PosterCell {show} {canDownload} ondownload={download} ondrop={runDrop} dropping={dropping.has(show.title_id)} />
				{/each}
			</div>
		{/if}
	{:else if !answer.enabled}
		<EmptyState icon="watch" title={t('watch.watchHistoryOffTitle')} text={t('watch.watchHistoryOffText')} />
	{:else if !answer.linked}
		<EmptyState icon="watch" title={t('watch.notLinkedTitle')} text={t('watch.notLinkedText')} />
	{:else}
		<EmptyState icon="watch" title={t('watch.emptyTitle')} text={t('watch.emptyText')} />
	{/if}
	<DroppedShows
		count={droppedCount}
		open={droppedOpen}
		titles={droppedTitles}
		loading={droppedLoading}
		failed={droppedFailed}
		ontoggle={toggleDropped}
		onretry={() => void readDropped()}
		onback={(title) => void runBack(title)}
	/>
{/if}

<!-- The phone search stands fixed above the tab bar; the grid keeps clear of it. -->
<label class="search phone-search">
	<Icon name="search" size={16} />
	<input type="search" placeholder={t('watch.filter.search')} aria-label={t('watch.filter.search')} bind:value={query} onfocus={() => void readLists()} />
</label>

<style>
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 18px 16px; }
	.group { margin-top: 22px; }
	.group-head { display: flex; align-items: baseline; font: var(--t-title3); letter-spacing: var(--t-title3-track, normal); margin-bottom: 12px; }
	.n { margin-inline-start: 10px; color: var(--text-muted); font: var(--t-body); font-weight: 400; }
	.sk-cell { display: flex; flex-direction: column; gap: 8px; }
	.search { display: flex; align-items: center; gap: 8px; padding: 0 12px; border: 1px solid var(--line); border-radius: var(--r-btn); background: var(--surface-1); color: var(--text-muted); }
	.search input { flex: 1; min-width: 0; height: 36px; border: 0; background: none; color: var(--text); font: var(--t-subhead); outline: none; }
	.none { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 40px 0; color: var(--text-muted); font: var(--t-subhead); }
	.phone-search { display: none; }
	.sheet-body { padding: var(--s-1); }
	@media (max-width: 767px) {
		.grid { grid-template-columns: repeat(3, 1fr); gap: 14px 10px; padding-bottom: 64px; }
		.phone-search {
			display: flex;
			position: fixed;
			z-index: 30;
			inset-inline: 12px;
			bottom: calc(var(--tabbar) + var(--tabbar-pad) + env(safe-area-inset-bottom) + 8px);
			box-shadow: var(--shadow-pop);
		}
	}
</style>
