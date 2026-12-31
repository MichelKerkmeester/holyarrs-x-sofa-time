<script lang="ts">
	// The Watch page: the shows a person is partway through, from GET /api/v1/my/up-next.
	// The tick on a row, card or the header marks the next episode through the
	// feature 1 plays routes, moves the row under the Last watched sort and
	// offers Undo in a toast. A rejected mark restores the previous row. The
	// dots menu drops a show at once with Undo, and a dropped count above 0
	// links to the Dropped section under the list and the empty states.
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
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { api, message } from '#lib/core/api.ts';
	import { live } from '#lib/core/live.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { searchBody } from '#lib/discover/index.ts';
	import {
		PosterCell,
		UpNextHero,
		UpNextRow,
		addPlay,
		bringBack,
		canTickUpNext,
		dropTitle,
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
		type DropTarget,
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
	const sortWord = $derived(sort.startsWith('last') ? t('watch.sortLast') : t('watch.sortName'));
	const sortItems = $derived<MenuItem[]>([
		{ label: t('watch.sortLast'), checked: sort === 'last' || sort === 'last-asc', onselect: () => pickSort('last') },
		{ label: t('watch.sortName'), checked: sort === 'name' || sort === 'name-desc', onselect: () => pickSort('name') }
	]);
	const viewOptions = $derived([
		{ value: 'grid' as WatchView, label: t('watch.viewGrid'), icon: 'grid' as const },
		{ value: 'list' as WatchView, label: t('watch.viewList'), icon: 'list' as const }
	]);
	const split = $derived(splitWatch(rows, days));
	const hero = $derived(rows.find((r) => r.title_id === heroId) ?? null);

	// Choosing the current sort again turns the order round; the pick saves to the account.
	function pickSort(base: 'last' | 'name') {
		const round: WatchSort = base === 'last' ? 'last-asc' : 'name-desc';
		const next: WatchSort = sort === base ? round : base;
		sort = next;
		rows = sortShows(rows, next);
		saveWatchSort(next);
	}

	function pickView(v: WatchView) {
		view = v;
		saveView(v);
	}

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
		view = startView(page.url.searchParams.get('view'), readView());
		const mq = window.matchMedia('(min-width: 768px)');
		wide = mq.matches;
		const onWidth = () => (wide = mq.matches);
		mq.addEventListener('change', onWidth);
		void read();
		const offs = ['title', 'slot', 'import', 'resync'].map((topic) => live.on(topic, scheduleRead));
		const onVisible = () => {
			if (document.visibilityState === 'visible') scheduleRead();
		};
		document.addEventListener('visibilitychange', onVisible);
		return () => {
			offs.forEach((off) => off());
			mq.removeEventListener('change', onWidth);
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

<PageHeader title={t('watch.title')}>
	{#snippet actions()}
		{#if !wide}
			<IconButton
				icon={view === 'list' ? 'grid' : 'list'}
				label={view === 'list' ? t('watch.viewGridAria') : t('watch.viewListAria')}
				variant="tinted"
				onclick={() => pickView(view === 'list' ? 'grid' : 'list')}
			/>
		{/if}
	{/snippet}
</PageHeader>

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
	{#if rows.length > 0}
		{#if wide && hero}
			<div class="hero-wrap">
				<UpNextHero show={hero} pending={pending.has(hero.title_id)} ontick={runTick} ondrop={runDrop} dropping={dropping.has(hero.title_id)}>
					{#snippet actions(s)}
						{#if canDownload && nextKind(s.next.state) === 'missing'}
							<Button
								size="sm"
								variant="primary"
								icon="download"
								aria-label={t('watch.action.downloadAria', { name: s.name, code: watchCode(s) })}
								onclick={() => void download(s)}
							>
								{t('watch.action.download')}
							</Button>
						{/if}
					{/snippet}
				</UpNextHero>
			</div>
		{/if}
		<div class="head">
			<h2 class="up-next">
				<a class="up-link" href={to('/watch/up-next')}>{t('watch.upNext')}<span class="n">{tn('watch.shows', rows.length)}</span></a>
				{#if !wide}<a class="view-all" href={to('/watch/up-next')}>{t('watch.viewAll', { n: rows.length })}</a>{/if}
			</h2>
			<div class="controls">
				<Menu label={`${t('watch.sortLabel')}: ${sortWord}`} variant="button" width={200} align="end" items={sortItems}>
					{#snippet trigger()}
						<span>{sortWord}</span>
						<Icon name="chevronDown" size={14} />
					{/snippet}
				</Menu>
				{#if wide}
					<SegmentedControl label={t('watch.viewLabel')} options={viewOptions} bind:value={view} onchange={pickView} />
				{/if}
			</div>
		</div>
		{#if !answer.enabled}
			<p class="off-note"><Icon name="info" size={16} /><span>{t('watch.watchHistoryOffText')}</span></p>
		{/if}
		{#if view === 'grid'}
			{#if wide}
				{#if split.recent.length > 0}
					<section class="group" data-testid="watch-group-recent">
						<h3 class="group-head">{t('watch.groups.recent')}<span class="n">{tn('watch.shows', split.recent.length)}</span></h3>
						<div class="grid">
							{#each split.recent as show (show.title_id)}
								<PosterCell {show} {canDownload} ondownload={download} pending={pending.has(show.title_id)} ontick={runTick} ondrop={runDrop} dropping={dropping.has(show.title_id)} />
							{/each}
						</div>
					</section>
				{/if}
				{#if split.away.length > 0}
					<section class="group" data-testid="watch-group-away">
						<h3 class="group-head">{t('watch.groups.away')}<span class="n">{tn('watch.shows', split.away.length)}</span></h3>
						<div class="grid">
							{#each split.away as show (show.title_id)}
								<PosterCell {show} {canDownload} ondownload={download} pending={pending.has(show.title_id)} ontick={runTick} ondrop={runDrop} dropping={dropping.has(show.title_id)} />
							{/each}
						</div>
					</section>
				{/if}
			{:else}
				<div class="grid">
					{#each rows as show (show.title_id)}
						<PosterCell {show} {canDownload} ondownload={download} pending={pending.has(show.title_id)} ontick={runTick} ondrop={runDrop} dropping={dropping.has(show.title_id)} />
					{/each}
				</div>
			{/if}
		{:else}
			<div class="list">
				{#each rows as show (show.title_id)}
					<UpNextRow {show} {canDownload} searching={pressed.has(show.next.item_id)} ondownload={download} pending={pending.has(show.title_id)} ontick={runTick} ondrop={runDrop} dropping={dropping.has(show.title_id)} />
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
	{#if (answer.dropped ?? 0) > 0}
		<p class="dropped-link"><a href={to('/watch/up-next?dropped=1')}>{t('watch.dropped.heading', { n: answer.dropped })}</a></p>
	{/if}
{/if}

<style>
	.hero-wrap { margin-bottom: 20px; }
	.head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; margin-bottom: 12px; }
	.up-next { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 14px; font: var(--t-title2); letter-spacing: var(--t-title2-track); }
	.up-link { color: var(--text); text-decoration: none; }
	.up-link:hover { text-decoration: underline; }
	.n { margin-inline-start: 10px; color: var(--text-muted); font: var(--t-body); font-weight: 400; }
	.view-all { color: var(--text-muted); font: var(--t-subhead); font-weight: 400; }
	.controls { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
	.off-note {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-bottom: 12px;
		padding: 10px 14px;
		border-radius: var(--r-btn);
		background: var(--surface-2);
		color: var(--text-muted);
		font: var(--t-subhead);
	}
	.off-note :global(.icon) { flex: none; }
	.list { border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-1); overflow: hidden; }
	.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 18px 16px; }
	.group { margin-top: 22px; }
	.group-head { display: flex; align-items: baseline; font: var(--t-title3); letter-spacing: var(--t-title3-track, normal); margin-bottom: 12px; }
	.sk-row { display: flex; align-items: center; gap: 16px; padding: 12px 16px; }
	.sk-row + .sk-row { border-top: 1px solid var(--line); }
	.sk-pic { flex: none; width: 48px; }
	.sk-main { flex: 1; min-width: 0; }
	.sk-cell { display: flex; flex-direction: column; gap: 8px; }
	.dropped-link { margin-top: 16px; }
	.dropped-link a { color: var(--text-muted); font: var(--t-subhead); }
	.dropped-link a:hover { color: var(--text); text-decoration: underline; }
	@media (max-width: 767px) {
		.grid { grid-template-columns: repeat(3, 1fr); gap: 14px 10px; }
	}
</style>
