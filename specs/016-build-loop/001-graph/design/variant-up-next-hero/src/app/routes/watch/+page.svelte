<script lang="ts">
	// The Watch page: the shows a person is partway through, from GET /api/v1/my/up-next.
	// The tick on a row, card or the header marks the next episode through the
	// feature 1 plays routes, moves the row under the Last watched sort and
	// offers Undo in a toast. A rejected mark restores the previous row. The
	// dots menu drops a show at once with Undo.
	// The header carries the season Download, Check releases, the lists button
	// and the heart. A phone folds the page into a TV shows section and a
	// Movies section; wide screens hold the Downloading and Movies to watch
	// panels beside the list.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { onMount, tick } from 'svelte';
	import { page } from '$app/state';
	import Button from '#lib/ui/Button.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { api, message } from '#lib/core/api.ts';
	import { live } from '#lib/core/live.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { views } from '#lib/core/views.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { searchBody, UpNextHeroActions } from '#lib/discover/index.ts';
	import { MoviesToWatch, fetchList, fetchLists, listNamesByTitle, type ListItem } from '#lib/requests/index.ts';
	import type { DownloadRow } from '#lib/core/types.ts';
	import ModalSamples from '#lib/variants/modals/Samples.svelte';
	import { loadDropped, type DroppedTitle } from '#lib/mediafiles/dropped.ts';
	import {
		DownloadingPanel,
		DroppedShows,
		PosterCell,
		UpNextHero,
		UpNextRow,
		ViewSwitch,
		WatchFilter,
		WatchItem,
		WatchPhoneBar,
		WatchViews,
		addPlay,
		bringBack,
		canTickUpNext,
		dropTitle,
		filterShows,
		inProgressDownloads,
		markEpisodes,
		moveRowToTop,
		readView,
		removePlay,
		restoreTick,
		saveView,
		saveWatchSort,
		sortShows,
		splitWatch,
		startSort,
		startView,
		tickShow,
		unmarkAll,
		watchCode,
		nextKind,
		EXTRA,
		isExtra,
		NO_FILTER,
		picked,
		type DropTarget,
		type ExtraView,
		type FilterPick,
		type PlayEpisode,
		type PlayTarget,
		type TickSnapshot,
		type UpNextAnswer,
		type UpNextShow,
		type WatchSort,
		type WatchView
	} from '#lib/mediafiles/index.ts';

	let answer = $state<UpNextAnswer | null>(null);
	// The rows in display order; every read and sort pick keeps them sorted.
	let rows = $state<UpNextShow[]>([]);
	let failed = $state(false);
	let loading = $state(true);
	let sort = $state<WatchSort>('last');
	let view = $state<WatchView>('list');
	let days = $state(30);
	let wide = $state(true);
	// The two-column body stands from 1024 px up.
	let side = $state(false);
	// The phone sections fold; the folds are not saved.
	let foldShows = $state(false);
	let foldMovies = $state(false);
	// The running downloads of the page's shows, for the Downloading panel and
	// the seasons the header button leaves out.
	let downloadRows = $state<DownloadRow[]>([]);
	// How many movies the Movies to watch part found; the phone Movies heading
	// shows only above 0.
	let movieCount = $state(0);
	// The header show, picked on the first read of the visit and kept while it stays.
	let heroId = $state<number | null>(null);
	let heroPicked = false;
	// Title ids with a mark or its read in flight; their rows keep the optimistic data.
	let pending = $state<ReadonlySet<number>>(new Set());
	// Item ids whose Download press queued a search; their buttons read Searching until the next read.
	let pressed = $state<ReadonlySet<number>>(new Set());
	// Title ids with a drop in flight; their menus stay disabled.
	let dropping = $state<ReadonlySet<number>>(new Set());
	const canDownload = $derived(session.can('manage_library') && !session.kid);
	// The pictures show the large card right after a press on Watched, so the set icon can be judged.
	const marked = $derived(page.url.searchParams.has('marked'));
	const sortWord = $derived(sort.startsWith('last') ? t('watch.sortLast') : t('watch.sortName'));
	const sortItems = $derived<MenuItem[]>([
		{ label: t('watch.sortLast'), checked: sort === 'last' || sort === 'last-asc', onselect: () => pickSort('last') },
		{ label: t('watch.sortName'), checked: sort === 'name' || sort === 'name-desc', onselect: () => pickSort('name') }
	]);
	// A view beside the list and the posters. ?more= opens one for the pictures.
	let extra = $state<ExtraView | null>(isExtra(page.url.searchParams.get('more')) ? (page.url.searchParams.get('more') as ExtraView) : null);
	const switchViews: (ExtraView | 'list' | 'grid')[] = ['list', 'grid', ...EXTRA];
	// Shelves is a phone view. A wide screen shows the posters instead, so the
	// address, a pick and a change of width all land here.
	function landExtra(v: ExtraView | 'list' | 'grid' | null) {
		if (v === 'shelves' && wide) {
			extra = null;
			view = 'grid';
			return;
		}
		extra = isExtra(v) ? v : null;
		if (v === 'list' || v === 'grid') pickView(v);
	}
	function pickAny(v: ExtraView | 'list' | 'grid') {
		landExtra(v);
		// An extra view is saved on the account too, so the page opens on it next time, on every device.
		if (isExtra(v)) views.set('watch.view', v);
	}
	const droppedCount = $derived(answer?.dropped ?? 0);
	let droppedRead = 0;
	let droppedTitles = $state<DroppedTitle[]>([]);
	let droppedFailed = $state(false);
	async function readDropped() {
		const token = ++droppedRead;
		droppedFailed = false;
		try {
			const titles = await loadDropped();
			if (token === droppedRead) droppedTitles = titles;
		} catch {
			if (token === droppedRead) droppedFailed = true;
		}
	}
	// Read again whenever the number changes, so a fresh drop shows its poster at once.
	$effect(() => {
		if (droppedCount) void readDropped();
		else {
			droppedRead++;
			droppedTitles = [];
		}
	});
	// The row leaves at once. A failed save puts it back at its old place.
	async function runBack(title: DroppedTitle) {
		const index = droppedTitles.indexOf(title);
		if (index < 0) return;
		droppedRead++;
		droppedTitles = droppedTitles.filter((d) => d !== title);
		try {
			await bringBack(title);
		} catch {
			// A refresh from another action may already have restored this title.
			if (!droppedTitles.some((row) => row.kind === title.kind && (row.tmdb_id || row.ref) === (title.tmdb_id || title.ref))) {
				droppedTitles.splice(index, 0, title);
			}
			toasts.push(t('watch.dropped.backFailed', { name: title.name }), 'fail');
			return;
		}
		await read();
		toasts.push(t('watch.dropped.backDone', { name: title.name }), 'ok', {
			action: { label: t('watch.tick.undo'), run: () => void dropTitle(title, { dropped_at: title.dropped_at, import_run_id: title.import_run_id }).then(read, () => toasts.push(t('watch.dropped.undoFailed', { name: title.name }), 'fail')) }
		});
	}
	// &picks starts with two choices on.
	let filter = $state<FilterPick>(page.url.searchParams.has('picks') ? { ...NO_FILTER, server: 'not_on_server', genre: 'Drama' } : NO_FILTER);
	let listNames = $state<Record<string, string>>({});
	let listsRead = false;
	const filtering = $derived(picked(filter) > 0);
	const shown = $derived(filtering ? filterShows(rows, { ...filter, listNames } as Parameters<typeof filterShows>[1]) : rows);
	const split = $derived(splitWatch(shown, days));
	// Every view stands in the two groups.
	const parts = $derived([{ key: 'recent', name: t('watch.groups.recent'), shows: split.recent }, { key: 'away', name: t('watch.groups.away'), shows: split.away }].filter((p) => p.shows.length > 0));
	// The side column holds the dropped shows; without that column they are a card above the list.
	const dropSide = $derived(side && droppedCount > 0 && rows.length > 0);
	const hero = $derived(rows.find((r) => r.title_id === heroId) ?? null);
	const panelRows = $derived(inProgressDownloads(downloadRows, rows.map((r) => r.title_id)));
	// The seasons of the header show that are already downloading; the season
	// button leaves them out of its label and its run.
	const heroSeasons = $derived(
		hero ? inProgressDownloads(downloadRows, [hero.title_id]).map((d) => d.episodes?.[0]?.season ?? 0).filter((n) => n > 0) : []
	);
	const hasSide = $derived(panelRows.length > 0 || movieCount > 0 || dropSide);

	// Choosing the current sort again turns the order round; the pick saves to the account.
	function pickSort(base: 'last' | 'name') {
		const round: WatchSort = base === 'last' ? 'last-asc' : 'name-desc';
		const next: WatchSort = sort === base ? round : base;
		sort = next;
		rows = sortShows(rows, next);
		saveWatchSort(next);
	}

	// The lists and their titles, read once when the filter opens. A failed read leaves the lists out.
	async function readLists() {
		if (listsRead) return;
		listsRead = true;
		try {
			const lists = await fetchLists();
			const items: Record<number, ListItem[]> = {};
			await Promise.all(lists.map(async (l) => { items[l.id] = await fetchList(l.id).then((a) => a.items ?? [], () => []); }));
			listNames = listNamesByTitle(lists, items);
		} catch {
			listsRead = false;
		}
	}

	function pickView(v: WatchView) {
		view = v;
		saveView(v);
	}

	// How Watch opens, kept on the account with the other picks, so a phone and a computer open alike.
	const openPick = $derived.by(() => {
		const v = views.get('watch.open');
		return typeof v === 'string' && v ? v : 'last';
	});
	const currentName = $derived(extra ?? view);
	const openTail = $derived<MenuItem[]>([
		{ kind: 'heading', label: t('watch.pref.whenOpens') },
		{ label: t('watch.pref.lastUsed'), checked: openPick === 'last', onselect: () => views.set('watch.open', 'last') },
		{ label: t('watch.pref.alwaysShow', { view: t(`watch.views.${currentName}`) }), checked: openPick === currentName, onselect: () => views.set('watch.open', currentName) }
	]);

	// The fresh answer replaces every row it holds; a row with a mark in flight
	// keeps its optimistic data, and a row the answer no longer holds drops out.
	function applyFresh(a: UpNextAnswer) {
		answer = a;
		if (a.days && a.days >= 1) days = a.days;
		const waiting = rows.filter((r) => pending.has(r.title_id));
		const fresh = a.shows.filter((s) => !pending.has(s.title_id)).map((s) => ({ ...s, pending: false }));
		rows = sortShows([...fresh, ...waiting], sort);
		if (heroId !== null && !rows.some((r) => r.title_id === heroId)) heroId = splitWatch(rows, days).hero?.title_id ?? null;
	}

	// One read at a time, at most one every 2 seconds, and only the newest reply is used.
	let seq = 0;
	let lastRead = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function read(): Promise<UpNextAnswer | null> {
		lastRead = Date.now();
		const mine = ++seq;
		try {
			const a = await api.get<UpNextAnswer>('/my/up-next');
			if (mine !== seq) return null;
			applyFresh(a);
			failed = false;
			// The new states replace the Searching words of earlier presses.
			pressed = new Set();
			if (!heroPicked) {
				heroPicked = true;
				heroId = splitWatch(rows, days).hero?.title_id ?? null;
			}
			return a;
		} catch {
			if (mine !== seq) return null;
			// A failed refresh keeps the list on screen.
			failed = true;
			return null;
		} finally {
			if (mine === seq) loading = false;
		}
	}

	// The downloads of the page's shows, for the panel and the header button.
	async function readDownloads() {
		try {
			const r = await api.get<{ downloads: DownloadRow[] }>('/downloads/view?limit=100&rest=0');
			downloadRows = r.downloads ?? [];
		} catch {
			// A failed read hides the panel and leaves the header button its seasons.
		}
	}

	function scheduleRead() {
		const due = lastRead + 2000 - Date.now();
		if (due <= 0) {
			void read();
			return;
		}
		// One trailing read for the events that arrived in between.
		if (!timer) timer = setTimeout(() => { timer = undefined; void read(); }, due);
	}

	function retry() {
		if (!answer) loading = true;
		void read();
	}

	onMount(() => {
		sort = startSort(page.url.searchParams.get('sort'));
		// The address leads, then the fixed opening view, then the last pick.
		const open = views.get('watch.open');
		const last = views.get('watch.view');
		const start = typeof open === 'string' && open !== 'last' ? open : last;
		view = startView(page.url.searchParams.get('view'), start === 'grid' || start === 'list' ? start : readView());
		if (!extra && !page.url.searchParams.has('view') && typeof start === 'string' && isExtra(start)) extra = start;
		const mq = window.matchMedia('(min-width: 768px)');
		wide = mq.matches;
		// A wide screen never stands on shelves, not even from the address.
		landExtra(extra);
		const onWidth = () => {
			wide = mq.matches;
			landExtra(extra);
		};
		mq.addEventListener('change', onWidth);
		const mqSide = window.matchMedia('(min-width: 1024px)');
		side = mqSide.matches;
		const onSide = () => (side = mqSide.matches);
		mqSide.addEventListener('change', onSide);
		void read();
		void readDownloads();
		const offs = ['title', 'slot', 'import', 'resync'].map((topic) =>
			live.on(topic, () => {
				scheduleRead();
				void readDownloads();
			})
		);
		const onVisible = () => {
			if (document.visibilityState === 'visible') {
				scheduleRead();
				void readDownloads();
			}
		};
		document.addEventListener('visibilitychange', onVisible);
		return () => {
			offs.forEach((off) => off());
			mq.removeEventListener('change', onWidth);
			mqSide.removeEventListener('change', onSide);
			document.removeEventListener('visibilitychange', onVisible);
			clearTimeout(timer);
		};
	});

	// The tick time without milliseconds, so it reads like the server's dates.
	function nowIso(): string {
		return new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
	}

	function without(set: ReadonlySet<number>, id: number): ReadonlySet<number> {
		const next = new Set(set);
		next.delete(id);
		return next;
	}

	// The tick on a row, card or the header: the optimistic row, one mark per
	// chosen episode, a fresh read and a toast with Undo.
	async function runTick(show: UpNextShow, episodes: PlayEpisode[]) {
		if (pending.has(show.title_id) || episodes.length === 0 || !canTickUpNext(show)) return;
		const target: PlayTarget = { kind: 'show', tmdb_id: show.tmdb_id, ref: show.ref };
		const tick = tickShow(rows, show.title_id, nowIso(), episodes.length);
		rows = sort === 'last' ? moveRowToTop(tick.rows, show.title_id) : tick.rows;
		pending = new Set(pending).add(show.title_id);
		let ids: number[] = [];
		try {
			ids = await markEpisodes(addPlay, removePlay, target, episodes);
		} catch {
			rows = restoreTick(rows, tick.snapshot);
			pending = without(pending, show.title_id);
			toasts.push(t('watch.tick.failed', { name: show.name }), 'fail');
			return;
		}
		pending = without(pending, show.title_id);
		const a = await read();
		if (!a) {
			// The mark is saved but the read failed: the row keeps its new counts
			// and its tick stays disabled until the next successful read.
			pending = new Set(pending).add(show.title_id);
			pushMarked(show, episodes, null, ids, tick.snapshot);
			return;
		}
		pushMarked(show, episodes, a.shows.find((s) => s.title_id === show.title_id) ?? null, ids, tick.snapshot);
	}

	// The toast after a mark: one sentence on phone and desktop, the form the
	// spec names, and Undo.
	function pushMarked(show: UpNextShow, episodes: PlayEpisode[], fresh: UpNextShow | null, ids: number[], snapshot: TickSnapshot) {
		const next = fresh?.next ?? null;
		let text: string;
		if (episodes.length > 1) {
			text = next
				? t('watch.tick.markedManyNext', { name: show.name, n: episodes.length, nextSeason: next.season, nextEpisode: next.episode })
				: t('watch.tick.markedMany', { name: show.name, n: episodes.length });
		} else {
			text = t('watch.tick.markedPhone', { name: show.name, season: show.next.season, episode: show.next.episode });
		}
		toasts.push(text, 'ok', { action: { label: t('watch.tick.undo'), run: () => void runUndo(show, ids, snapshot) } });
	}

	// Undo removes the plays the mark created, puts the row back and reads again.
	async function runUndo(show: UpNextShow, ids: number[], snapshot: TickSnapshot) {
		try {
			await unmarkAll(removePlay, ids);
		} catch {
			toasts.push(t('watch.tick.undoFailed', { name: show.name }), 'fail');
			return;
		}
		rows = restoreTick(rows, snapshot);
		await read();
	}

	// The drop from a row, card or the header menu: the row leaves at once, the
	// save answers and the toast offers Undo. A failed save puts the row back at
	// its old place. Focus moves to the next row's name link, or the heading.
	async function runDrop(show: UpNextShow) {
		if (dropping.has(show.title_id)) return;
		const index = rows.findIndex((r) => r.title_id === show.title_id);
		if (index < 0) return;
		const target: DropTarget = { kind: 'show', tmdb_id: show.tmdb_id, ref: show.ref };
		rows = rows.filter((r) => r.title_id !== show.title_id);
		dropping = new Set(dropping).add(show.title_id);
		await tick();
		const names = document.querySelectorAll<HTMLAnchorElement>('[data-testid="up-next-row"] .name, [data-testid="poster-cell"] .name');
		(names[index] ?? names[index - 1] ?? document.querySelector<HTMLAnchorElement>('.up-link'))?.focus();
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

	// The Undo of a drop brings the show back and reads Up next again.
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
</script>

<div class="top" class:cinema={!!hero} data-on={hero ? 'art' : undefined}>
<PageHeader title={t('watch.title')} />
	{#if answer && hero}
		<div class="hero-wrap">
			<UpNextHero show={hero} pending={marked || pending.has(hero.title_id)} ontick={runTick} ondrop={runDrop} dropping={dropping.has(hero.title_id)}>
				{#snippet actions(s)}
					<UpNextHeroActions show={s} part="actions" downloadingSeasons={heroSeasons} releases={false} lead={nextKind(s.next.state) !== 'on_server'}>
						{#snippet fallback()}
							{#if canDownload && nextKind(s.next.state) === 'missing'}
								<Button
									variant="primary"
									icon="download"
									aria-label={t('watch.action.downloadAria', { name: s.name, code: watchCode(s) })}
									onclick={() => void download(s)}
								>
									{t('watch.action.download')}
								</Button>
							{/if}
						{/snippet}
					</UpNextHeroActions>
				{/snippet}
				{#snippet more(s)}
					<UpNextHeroActions show={s} part="more" downloadingSeasons={heroSeasons} />
				{/snippet}
			</UpNextHero>
		</div>
	{/if}
</div>

{#if loading}
	{#if view === 'grid'}
		<div class="grid" aria-hidden="true">
			{#each Array.from({ length: 8 }) as _, i (i)}
				<div class="sk-cell"><Skeleton shape="poster" /><Skeleton lines={2} /></div>
			{/each}
		</div>
	{:else}
		<div class="list" aria-hidden="true">
			{#each Array.from({ length: 4 }) as _, i (i)}
				<div class="sk-row">
					<span class="sk-pic"><Skeleton shape="poster" /></span>
					<span class="sk-main"><Skeleton lines={2} /></span>
				</div>
			{/each}
		</div>
	{/if}
{:else if failed && !answer}
	<LoadError hasData={false} message={t('watch.loadError')} onretry={retry} busy={loading} />
{:else if answer}
	{#if failed}
		<LoadError hasData message={t('watch.loadError')} onretry={retry} />
	{/if}
	<!-- Without a side column the running downloads come first, or they would stand under the whole list. -->
	{#if !side && panelRows.length > 0}
		<div class="running"><DownloadingPanel rows={panelRows} shows={rows} compact /></div>
	{/if}
	{#if !wide}
		<div class="section-head">
			<h2 class="section-title">{t('watch.section.shows')}</h2>
			<IconButton icon={foldShows ? 'chevronDown' : 'chevronUp'} label={t('watch.section.fold', { name: t('watch.section.shows') })} variant="tinted" tooltip={false} aria-expanded={!foldShows} onclick={() => (foldShows = !foldShows)} />
		</div>
	{/if}

	{#if page.url.searchParams.get('modal')}<ModalSamples kind={page.url.searchParams.get('modal') ?? ''} />{/if}
	{#snippet dropped()}
		<DroppedShows panel={dropSide} titles={droppedTitles} count={droppedCount} failed={droppedFailed} onback={runBack} onretry={() => void readDropped()} />
	{/snippet}
	<div class="watch-body" class:with-side={side && hasSide}>
		<!-- The heading has a row of its own, so the panels beside the list start level with the list. -->
		{#if (!foldShows || wide) && rows.length > 0}
			<div class="head">
				<div class="heading">
					<h2 class="up-next">
						<a class="up-link" href={to('/watch/up-next')}>{t('watch.upNext')}{#if filtering}<span class="n" aria-live="polite">{t(wide ? 'watch.filter.shown' : 'watch.filter.shownShort', { n: shown.length, total: rows.length })}</span>{:else if wide}<span class="n">{tn('watch.shows', rows.length)}</span>{/if}</a>
						{#if !wide && !filtering}<a class="view-all" href={to('/watch/up-next')}>{t('watch.viewAll', { n: rows.length })}</a>{/if}
					</h2>
				</div>
				{#if !wide}
					<WatchPhoneBar view={extra ?? view} options={switchViews} tail={openTail} {sortWord} {sortItems} shows={rows} bind:filter {listNames} onpick={pickAny} onopenFilter={() => void readLists()} />
				{:else}
					<div class="ui-bar">
						<WatchFilter part="button" shows={rows} bind:filter {listNames} {wide} onopen={() => void readLists()} />
						<Menu label={`${t('watch.sortLabel')}: ${sortWord}`} title={t('watch.sortLabel')} variant="button" width={200} align="end" items={sortItems}>
							{#snippet trigger()}
								<span>{sortWord}</span>
								<Icon name="chevronDown" size={14} />
							{/snippet}
						</Menu>
						<div><ViewSwitch view={extra ?? view} options={switchViews} {wide} onpick={pickAny} tail={openTail} /></div>
					</div>
				{/if}
				{#if filtering}<div class="chosen-line"><WatchFilter part="chosen" shows={rows} bind:filter {listNames} /></div>{/if}
			</div>
		{/if}
		<div class="watch-main">
			{#if droppedCount && !dropSide && (!foldShows || wide)}
				{@render dropped()}
			{/if}
			{#if !foldShows || wide}
				{#if rows.length > 0}
					{#if !answer.enabled}
						<p class="off-note"><Icon name="info" size={16} /><span>{t('watch.watchHistoryOffText')}</span></p>
					{/if}
					{#if shown.length === 0}
						<EmptyState icon="sliders" title={t('watch.filter.none')} />
					{:else}
						{#each parts as part (part.key)}
							<section class="group">
								<div class="group-head">
									<h3>{part.name}{#if wide}<span class="n">{tn('watch.shows', part.shows.length)}</span>{/if}</h3>
								</div>
								{#if extra}
									<WatchViews kind={extra} shows={part.shows}>
										{#snippet item(show)}
											{#if extra === 'shelves'}
												<PosterCell {show} {canDownload} searching={pressed.has(show.next.item_id)} ondownload={download} pending={pending.has(show.title_id)} ontick={runTick} ondrop={runDrop} dropping={dropping.has(show.title_id)} />
											{:else}
												<WatchItem kind={extra!} {show} {canDownload} searching={pressed.has(show.next.item_id)} ondownload={download} pending={pending.has(show.title_id)} ontick={runTick} ondrop={runDrop} dropping={dropping.has(show.title_id)} />
											{/if}
										{/snippet}
									</WatchViews>
								{:else}
									<div class={view === 'grid' ? 'grid cards' : 'list'}>
										{#each part.shows as show (show.title_id)}
											{#if view === 'grid'}<PosterCell {show} {canDownload} searching={pressed.has(show.next.item_id)} ondownload={download} pending={pending.has(show.title_id)} ontick={runTick} ondrop={runDrop} dropping={dropping.has(show.title_id)} />{:else}<UpNextRow {show} {canDownload} searching={pressed.has(show.next.item_id)} ondownload={download} pending={pending.has(show.title_id)} ontick={runTick} ondrop={runDrop} dropping={dropping.has(show.title_id)} />{/if}
										{/each}
									</div>
								{/if}
							</section>
						{/each}
					{/if}
				{:else if !answer.enabled}
					<EmptyState icon="watch" title={t('watch.watchHistoryOffTitle')} text={t('watch.watchHistoryOffText')} />
				{:else if !answer.linked}
					<EmptyState icon="watch" title={t('watch.notLinkedTitle')} text={t('watch.notLinkedText')} />
				{:else}
					<EmptyState icon="watch" title={t('watch.emptyTitle')} text={t('watch.emptyText')} />
				{/if}
			{/if}

			{#if !side && wide}
				<MoviesToWatch layout="panel" oncount={(n) => (movieCount = n)} />
			{/if}
		</div>

		{#if side}
			<!-- The aside stays mounted while empty, so the movies part can
			     report its count; it shows once a panel has rows. -->
			<aside class="watch-side" class:hidden={!hasSide} class:low={shown.length > 0}>
				{#if panelRows.length > 0}
					<DownloadingPanel rows={panelRows} shows={rows} />
				{/if}
				{#if dropSide}{@render dropped()}{/if}
				<!-- Two movies fewer beside the dropped shows, so the column never runs past the list. -->
				<MoviesToWatch layout="panel" limit={dropSide ? 4 : 6} oncount={(n) => (movieCount = n)} />
			</aside>
		{/if}
	</div>

	{#if !wide}
		{#if movieCount > 0}
			<div class="section-head next">
				<h2 class="section-title">{t('watch.section.movies')}</h2>
				<IconButton icon={foldMovies ? 'chevronDown' : 'chevronUp'} label={t('watch.section.fold', { name: t('watch.section.movies') })} variant="tinted" tooltip={false} aria-expanded={!foldMovies} onclick={() => (foldMovies = !foldMovies)} />
			</div>
		{/if}
		{#if !foldMovies}
			<MoviesToWatch layout="row" oncount={(n) => (movieCount = n)} />
		{/if}
	{/if}

	<!-- The phone tab bar floats over the page end. This space keeps the last
     row or panel clear of it, like the requests page pads its list. -->
	<div class="tab-clear" aria-hidden="true"></div>
{/if}

<style>
	.hero-wrap { margin-bottom: 1.25rem; }
	/* The scene runs under the page title to the edges of the page. */
	.cinema { position: relative; margin: calc(var(--s-6) * -1) calc(var(--gutter) * -1) var(--s-6); }
	.cinema .hero-wrap { margin: 0; }
	.cinema :global(.ui-head) { position: absolute; z-index: 1; inset: var(--s-6) var(--gutter) auto; margin: 0; color: var(--on-art); }
	@media (max-width: 767px) {
		.cinema { margin-block-start: 0; }
		.cinema :global(.ui-head) { inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }
		.cinema :global(.hero) { padding-block-start: calc(5rem + env(safe-area-inset-top)); }
	}
	/* The running downloads stand in the middle between the large card and the first heading. On a dark
	   page that card has no visible edge, so the space inside its foot counts as well. */
	.running { margin-block-end: 2rem; }
	.cinema:has(+ .running) { margin-block-end: 2rem; }
	:global(:root[data-theme='dark']) .cinema:has(+ .running) { margin-block-end: 0; }
	.section-head { display: flex; align-items: center; justify-content: space-between; gap: .75rem; margin: 1.125rem 0 var(--s-5); }
	/* A new section starts well clear of the one above it. */
	.section-head.next { margin-block-start: var(--s-12); }
	/* The space under a heading is always 1.25rem, counted from its words. Taller buttons beside it do not add to it. */
	.section-head > :global(.ui-ibtn), .head > .ui-bar { margin-block: -.5rem; }

	.section-title { font: var(--t-large-title); font-size: 1.875rem; letter-spacing: var(--t-large-title-track); font-weight: 700; }
	.watch-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.25rem; }
	.watch-main { min-width: 0; display: flex; flex-direction: column; gap: 1.25rem; }
	.watch-side { min-width: 0; display: flex; flex-direction: column; gap: 1.25rem; }
	.watch-side.hidden { display: none; }
	/* Align panels with the first card below a group heading. */
	.watch-side.low::before { content: '\200b'; font: var(--t-title3); margin-block-end: calc(var(--s-3) - var(--s-5)); }
	.head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .75rem 1rem; }
	.heading { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem 1.25rem; }
	@media (max-width: 767px) { .heading { width: 100%; justify-content: space-between; column-gap: .625rem; } }
	.up-next { display: flex; flex-wrap: wrap; align-items: baseline; gap: .25rem .875rem; font: var(--t-title2); letter-spacing: var(--t-title2-track); }
	.section-title, .up-next { line-height: 1.2; }
	.chosen-line { flex: 1 0 100%; margin-block-start: .25rem; }
	.up-link { color: var(--text); text-decoration: none; }
	.up-link:hover { text-decoration: underline; }
	.n { margin-inline-start: .625rem; color: var(--text-muted); font: var(--t-callout); font-weight: 500; letter-spacing: normal; font-variant-numeric: tabular-nums; }
	.view-all { position: relative; color: var(--text-muted); font: var(--t-callout); font-weight: 600; letter-spacing: normal; text-decoration: none; }
	.view-all::after { content: ''; position: absolute; inset: -.75rem -.25rem; }
	.view-all:hover { color: var(--text); text-decoration: underline; }
	.off-note {
		display: flex;
		align-items: center;
		gap: .5rem;
		padding: .625rem .875rem;
		border-radius: var(--r-btn);
		background: var(--surface-2);
		color: var(--text-muted);
		font: var(--t-subhead);
	}
	.off-note :global(.icon) { flex: none; }
	/* With the space of a row this makes the same 16px above and below as beside it. */
	.list { container-type: inline-size; padding-block: .25rem; border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-1); box-shadow: var(--shadow-rest); overflow: hidden; }
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(10.5rem, 1fr)); gap: 1.125rem 1rem; }
	.grid.cards { row-gap: 2rem; }
	.group:not(:first-child) { margin-block-start: var(--s-3); }
	.group-head { display: flex; align-items: center; justify-content: space-between; gap: .75rem; margin-block-end: var(--s-3); }
	.group-head h3 { margin: 0; font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.sk-row { display: flex; align-items: center; gap: 1rem; padding: .75rem 1rem; }
	.sk-row + .sk-row { border-top: 1px solid var(--line); }
	.sk-pic { flex: none; width: 3rem; }
	.sk-main { flex: 1; min-width: 0; }
	.sk-cell { display: flex; flex-direction: column; gap: .5rem; }
	@media (min-width: 1024px) {
		/* The side column exists only while a panel shows. Without it the list
		   takes the full width. */
		.watch-body.with-side { grid-template-columns: minmax(0, 1fr) 20rem; column-gap: var(--s-4); align-items: start; }
		.with-side > :is(.head, .watch-main) { grid-column: 1; }
		/* The column is as tall as the list, and its last panel takes what is left. */
		.with-side > .watch-side { grid-column: 2; align-self: stretch; }
	}
	.tab-clear { display: none; }
	@media (max-width: 767px) {
		.grid { grid-template-columns: repeat(3, 1fr); gap: .875rem .625rem; }
		/* Two posters side by side leave room for the button under each. */
		.grid.cards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2rem .75rem; }
		.tab-clear { display: block; height: calc(var(--tabbar) + var(--tabbar-pad) + env(safe-area-inset-bottom, 0px) + 1rem); }
	}
</style>
