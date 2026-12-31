<script lang="ts">
	// The Watch page: the shows a person is partway through, from GET /api/v1/my/up-next.
	// The page reads as a list (UpNextRow) or a poster grid (PosterCell); the pick saves to the account.
	// From 768 px up the newest show stands as a header and the desktop grid splits into two groups.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { to } from '#lib/core/paths.ts';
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
	import { searchBody } from '#lib/discover/index.ts';
	import { PosterCell, UpNextHero, UpNextRow, readView, saveView, saveWatchSort, sortShows, splitWatch, startSort, startView, watchCode, type UpNextAnswer, type UpNextShow, type WatchSort, type WatchView } from '#lib/mediafiles/index.ts';

	let answer = $state<UpNextAnswer | null>(null);
	let failed = $state(false);
	let loading = $state(true);
	let sort = $state<WatchSort>('last');
	// The address (?view=) wins, then the saved pick, then the list.
	let view = $state<WatchView>(startView(page.url.searchParams.get('view'), readView()));
	// Item ids whose Download press queued a search; their buttons read Searching until the next read.
	let pressed = $state<ReadonlySet<number>>(new Set());
	// The saved split days, and the hero chosen on the first read of this visit.
	let days = $state(30);
	let heroId = $state<number | null>(null);
	const canSearch = $derived(session.can('manage_library') && !session.kid);
	const sortWord = $derived(sort.startsWith('last') ? t('watch.sortLast') : t('watch.sortName'));
	const sortItems = $derived<MenuItem[]>([
		{ label: t('watch.sortLast'), checked: sort === 'last' || sort === 'last-asc', onselect: () => pickSort('last') },
		{ label: t('watch.sortName'), checked: sort === 'name' || sort === 'name-desc', onselect: () => pickSort('name') }
	]);
	const sorted = $derived(answer ? sortShows(answer.shows, sort) : []);
	const split = $derived(splitWatch(sorted, days));
	// The hero keeps its show for the visit; later reads draw that show with fresh data.
	const hero = $derived(answer?.shows.find((s) => s.title_id === heroId) ?? null);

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
		const offs = ['title', 'slot', 'import', 'resync'].map((topic) => live.on(topic, scheduleRead));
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
		} catch (e) {
			toasts.push(t('watch.download.failed', { name: show.name, code }), 'fail', { body: message(e) });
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
				<UpNextHero show={hero} />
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
		{#if view === 'grid'}
			<!-- The desktop grid splits into the two groups; the phone grid stays flat. -->
			<div class="wide-only">
				{#if split.recent.length > 0}
					<section class="group" data-testid="watch-group-recent">
						<h3 class="g-head">{t('watch.groups.recent')}<span class="n">{tn('watch.shows', split.recent.length)}</span></h3>
						<div class="grid">
							{#each split.recent as show (show.title_id)}
								<PosterCell {show} />
							{/each}
						</div>
					</section>
				{/if}
				{#if split.away.length > 0}
					<section class="group" data-testid="watch-group-away">
						<h3 class="g-head">{t('watch.groups.away')}<span class="n">{tn('watch.shows', split.away.length)}</span></h3>
						<div class="grid">
							{#each split.away as show (show.title_id)}
								<PosterCell {show} />
							{/each}
						</div>
					</section>
				{/if}
			</div>
			<div class="phone-only-block">
				<div class="grid">
					{#each sorted as show (show.title_id)}
						<PosterCell {show} />
					{/each}
				</div>
			</div>
		{:else}
			<div class="list">
				{#each sorted as show (show.title_id)}
					<UpNextRow {show} canSearch={canSearch} searching={pressed.has(show.next.item_id)} onsearch={download} />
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
	@media (max-width: 767px) {
		.phone-only { display: inline-flex; }
		.phone-only-block { display: block; }
		.wide-only { display: none; }
	}
</style>
