<script lang="ts">
	// The Watch page: the shows a person is partway through, from GET /api/v1/my/up-next.
	// The page reads as a list (UpNextRow) or a poster grid (PosterCell); the pick saves to the account.
	// From 768 px up the newest show stands as a header and the desktop grid splits into two groups.
	// Missing episodes offer Download to managers and Ask to others; the running
	// downloads of these shows stand in a panel beside the list.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { to } from '#lib/core/paths.ts';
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
	import type { DownloadRow } from '#lib/core/types.ts';
	import { searchBody } from '#lib/discover/index.ts';
	import { DownloadingPanel, PosterCell, UpNextHero, UpNextRow, askBody, inProgressDownloads, isMissingNext, readView, saveView, saveWatchSort, sortShows, splitWatch, startSort, startView, watchCode, type UpNextAnswer, type UpNextShow, type WatchSort, type WatchView } from '#lib/mediafiles/index.ts';

	let answer = $state<UpNextAnswer | null>(null);
	let failed = $state(false);
	let loading = $state(true);
	let sort = $state<WatchSort>('last');
	// The address (?view=) wins, then the saved pick, then the list.
	let view = $state<WatchView>(startView(page.url.searchParams.get('view'), readView()));
	// Item ids whose Download press queued a search; their buttons read Searching until the next read.
	let pressed = $state<ReadonlySet<number>>(new Set());
	// Title ids asked for during this visit; the button reads Asked until the page opens again.
	let asked = $state<ReadonlySet<number>>(new Set());
	// The moving downloads of the page's shows, from GET /api/v1/downloads/view.
	let downloadRows = $state<DownloadRow[]>([]);
	// The saved split days, and the hero chosen on the first read of this visit.
	let days = $state(30);
	let heroId = $state<number | null>(null);
	const canManage = $derived(session.can('manage_library') && !session.kid);
	const mayAsk = $derived(session.can('ask') && !canManage);
	const sortWord = $derived(sort.startsWith('last') ? t('watch.sortLast') : t('watch.sortName'));
	const sortItems = $derived<MenuItem[]>([
		{ label: t('watch.sortLast'), checked: sort === 'last' || sort === 'last-asc', onselect: () => pickSort('last') },
		{ label: t('watch.sortName'), checked: sort === 'name' || sort === 'name-desc', onselect: () => pickSort('name') }
	]);
	const sorted = $derived(answer ? sortShows(answer.shows, sort) : []);
	const split = $derived(splitWatch(sorted, days));
	// The hero keeps its show for the visit; later reads draw that show with fresh data.
	const hero = $derived(answer?.shows.find((s) => s.title_id === heroId) ?? null);
	const panelRows = $derived(answer ? inProgressDownloads(downloadRows, answer.shows.map((s) => s.title_id)) : []);
	// The moving download of the hero show, for its header line.
	const heroRow = $derived(hero ? panelRows.find((r) => r.title_id === hero.title_id && r.phase === 'downloading') : undefined);

	// Choosing the current sort again turns the order round; the pick saves to the account.
	function pickSort(base: 'last' | 'name') {
		const round: WatchSort = base === 'last' ? 'last-asc' : 'name-desc';
		const next: WatchSort = sort === base ? round : base;
		sort = next;
		saveWatchSort(next);
	}

	// Changing the view reads nothing again; the pick saves to the account.
	function pickView(v: WatchView) {
		view = v;
		saveView(v);
	}

	// One read at a time, at most one every 2 seconds, and only the newest reply is used.
	let seq = 0;
	let lastRead = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function read() {
		lastRead = Date.now();
		const mine = ++seq;
		try {
			const a = await api.get<UpNextAnswer>('/my/up-next');
			if (mine !== seq) return;
			answer = a;
			failed = false;
			days = a.days ?? 30;
			// The hero is chosen again only when its show left the answer.
			if (heroId === null || !a.shows.some((s) => s.title_id === heroId)) {
				heroId = splitWatch(a.shows, days).hero?.title_id ?? null;
			}
			// The new states replace the Searching words of earlier presses.
			pressed = new Set();
			try {
				const d = await api.get<{ downloads: DownloadRow[] }>('/downloads/view?limit=100&rest=0');
				if (mine === seq) downloadRows = d?.downloads ?? [];
			} catch {
				// A failed panel read keeps the last rows and shows no toast.
			}
		} catch {
			if (mine !== seq) return;
			// A failed refresh keeps the list on screen.
			failed = true;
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
		void read();
		const offs = ['title', 'slot', 'import', 'resync', 'download'].map((topic) => live.on(topic, scheduleRead));
		const onVisible = () => {
			if (document.visibilityState === 'visible') scheduleRead();
		};
		document.addEventListener('visibilitychange', onVisible);
		return () => {
			offs.forEach((off) => off());
			document.removeEventListener('visibilitychange', onVisible);
			clearTimeout(timer);
		};
	});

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
			await read();
		} catch (e) {
			toasts.push(t('watch.download.failed', { name: show.name, code }), 'fail', { body: message(e) });
		}
	}

	async function ask(show: UpNextShow) {
		const code = watchCode(show);
		try {
			const title = await api.get<{ ids?: Record<string, string> }>(`/titles/${show.title_id}`);
			const body = askBody(show, title?.ids);
			if (!body) {
				toasts.push(t('watch.ask.noId', { name: show.name }), 'warn');
				return;
			}
			const r = await api.post<{ joined?: boolean; already?: boolean }>('/asks', body);
			asked = new Set(asked).add(show.title_id);
			if (r?.already) toasts.push(t('watch.ask.already'), 'info');
			else if (r?.joined) toasts.push(t('watch.ask.joined', { name: show.name }), 'info');
			else toasts.push(t('watch.ask.sent', { name: show.name, code }), 'info');
			await read();
		} catch (e) {
			toasts.push(t('watch.ask.failed', { name: show.name }), 'fail', { body: message(e) });
		}
	}
</script>

<PageHeader title={t('watch.title')}>
	{#snippet actions()}
		<!-- Below 768 px one button shows the icon of the other view and switches to it. -->
		<span class="phone-only">
			<IconButton
				icon={view === 'grid' ? 'menu' : 'grid'}
				tipSide="below-end"
				label={view === 'grid' ? t('watch.viewListAria') : t('watch.viewGridAria')}
				variant="tinted"
				onclick={() => pickView(view === 'grid' ? 'list' : 'grid')}
			/>
		</span>
	{/snippet}
</PageHeader>

{#if loading}
	{#if view === 'grid'}
		<div class="grid" aria-hidden="true">
			{#each Array.from({ length: 6 }) as _, i (i)}
				<div class="sk-cell"><Skeleton shape="poster" /><span class="sk-code"><Skeleton /></span></div>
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
	{#if answer.shows.length > 0}
		<!-- From 768 px up the newest show stands as a header, directly under the
		     page title and above the Up next heading, in both views. -->
		{#if hero}
			<div class="wide-only">
				<UpNextHero show={hero}>
					{#snippet status()}
						{#if heroRow}
							<p class="hero-status">{t('watch.panel.heroLine', { s: heroRow.episodes?.[0]?.season ?? 0, percent: Math.round(heroRow.progress * 100) })}</p>
						{/if}
					{/snippet}
					{#snippet actions(s)}
						{#if canManage && isMissingNext(s)}
							<Button size="sm" variant="primary" icon="download" onclick={() => download(s)}>{t('watch.action.download')}</Button>
						{:else if mayAsk && isMissingNext(s) && !s.next.keep_up_to_date}
							<Button size="sm" variant="secondary" icon={asked.has(s.title_id) ? 'check' : 'plus'} aria-disabled={asked.has(s.title_id) || undefined} onclick={() => ask(s)}>
								{asked.has(s.title_id) ? t('watch.state.asked') : t('watch.action.ask')}
							</Button>
						{/if}
					{/snippet}
				</UpNextHero>
			</div>
		{/if}
		<div class="head">
			<h2 class="up-next">
				<a class="up-next-link" href={to('/watch/up-next')}>{t('watch.upNext')}<span class="n">{tn('watch.shows', answer.shows.length)}</span></a>
				<a class="view-all phone-only" href={to('/watch/up-next')}>{t('watch.viewAll', { n: answer.shows.length })}</a>
			</h2>
			<div class="controls">
				<Menu label={`${t('watch.sortLabel')}: ${sortWord}`} variant="button" width={200} align="end" items={sortItems}>
					{#snippet trigger()}
						<span>{sortWord}</span>
						<Icon name="chevronDown" size={14} />
					{/snippet}
				</Menu>
				<!-- From 768 px up the switch stands in the controls bar beside the sort pill. -->
				<span class="wide-only">
					<SegmentedControl
						label={t('watch.viewLabel')}
						value={view}
						onchange={(v) => pickView(v as WatchView)}
						options={[
							{ value: 'grid', label: t('watch.viewGrid') },
							{ value: 'list', label: t('watch.viewList') }
						]}
					/>
				</span>
			</div>
		</div>
		{#if !answer.enabled}
			<p class="off-note"><Icon name="info" size={16} /><span>{t('watch.watchHistoryOffText')}</span></p>
		{/if}
		<div class="watch-body" class:with-panel={panelRows.length > 0}>
			<div class="watch-main">
				{#if view === 'grid'}
					<!-- The desktop grid splits into the two groups; the phone grid stays flat. -->
					<div class="wide-only">
						{#if split.recent.length > 0}
							<section class="group" data-testid="watch-group-recent">
								<h3 class="g-head">{t('watch.groups.recent')}<span class="n">{tn('watch.shows', split.recent.length)}</span></h3>
								<div class="grid">
									{#each split.recent as show (show.title_id)}
										<PosterCell {show} canDownload={canManage} canAsk={mayAsk} searching={pressed.has(show.next.item_id)} asked={asked.has(show.title_id)} ondownload={download} onask={ask} />
									{/each}
								</div>
							</section>
						{/if}
						{#if split.away.length > 0}
							<section class="group" data-testid="watch-group-away">
								<h3 class="g-head">{t('watch.groups.away')}<span class="n">{tn('watch.shows', split.away.length)}</span></h3>
								<div class="grid">
									{#each split.away as show (show.title_id)}
										<PosterCell {show} canDownload={canManage} canAsk={mayAsk} searching={pressed.has(show.next.item_id)} asked={asked.has(show.title_id)} ondownload={download} onask={ask} />
									{/each}
								</div>
							</section>
						{/if}
					</div>
					<div class="phone-only-block">
						<div class="grid">
							{#each sorted as show (show.title_id)}
								<PosterCell {show} canDownload={canManage} canAsk={mayAsk} phoneAction searching={pressed.has(show.next.item_id)} asked={asked.has(show.title_id)} ondownload={download} onask={ask} />
							{/each}
						</div>
					</div>
				{:else}
					<div class="list">
						{#each sorted as show (show.title_id)}
							<UpNextRow {show} canDownload={canManage} canAsk={mayAsk} searching={pressed.has(show.next.item_id)} asked={asked.has(show.title_id)} ondownload={download} onask={ask} />
						{/each}
					</div>
				{/if}
			</div>
			{#if panelRows.length > 0}
				<div class="watch-side">
					<DownloadingPanel rows={panelRows} shows={answer.shows} />
				</div>
			{/if}
		</div>
	{:else if !answer.enabled}
		<EmptyState icon="watch" title={t('watch.watchHistoryOffTitle')} text={t('watch.watchHistoryOffText')} />
	{:else if !answer.linked}
		<EmptyState icon="watch" title={t('watch.notLinkedTitle')} text={t('watch.notLinkedText')} />
	{:else}
		<EmptyState icon="watch" title={t('watch.emptyTitle')} text={t('watch.emptyText')} />
	{/if}
{/if}

<style>
	.head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; margin-bottom: 12px; }
	.up-next { font: var(--t-title2); letter-spacing: var(--t-title2-track); }
	.up-next-link { color: var(--text); text-decoration: none; }
	.up-next-link:hover { text-decoration: underline; }
	.view-all { margin-inline-start: 12px; color: var(--text-muted); font: var(--t-subhead); font-weight: 600; text-decoration: none; white-space: nowrap; }
	.view-all:hover { text-decoration: underline; }
	.n { margin-inline-start: 10px; color: var(--text-muted); font: var(--t-body); font-weight: 400; }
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
	.hero-status { color: var(--text-muted); font: var(--t-subhead); }
	.watch-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; }
	.watch-main { min-width: 0; }
	.watch-side { min-width: 0; }
	.group { margin-bottom: 20px; }
	.g-head { margin-bottom: 10px; font: var(--t-headline); font-weight: 600; }
	.list { border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-1); overflow: hidden; }
	/* Three equal columns on a phone; from 768 px up as many 168 px cards as fit. */
	.grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px 10px; }
	.sk-cell { min-width: 0; }
	.sk-code { display: block; width: 60%; margin-top: 6px; }
	.sk-row { display: flex; align-items: center; gap: 16px; padding: 12px 16px; }
	.sk-row + .sk-row { border-top: 1px solid var(--line); }
	.sk-pic { flex: none; width: 48px; }
	.sk-main { flex: 1; min-width: 0; }
	.phone-only { display: none; }
	.phone-only-block { display: none; }
	@media (min-width: 768px) {
		.grid { grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 20px 16px; }
	}
	@media (min-width: 1024px) {
		/* The side column exists only while the panel shows. Without it the
		   list takes the full width. */
		.watch-body.with-panel { grid-template-columns: minmax(0, 1fr) 320px; gap: var(--s-4); align-items: start; }
	}
	@media (max-width: 767px) {
		.phone-only { display: inline-flex; }
		.phone-only-block { display: block; }
		.wide-only { display: none; }
	}
</style>
