<script lang="ts">
	// The full Up next page: every show in progress, sorted, filtered and split into
	// the two groups. The owner changes the split days here; others read them.
	// Managers get one bulk Download banner for the missing next episodes.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { to } from '#lib/core/paths.ts';
	import { setTopCrumbs } from '#lib/core/top-crumbs.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { api, message } from '#lib/core/api.ts';
	import { live } from '#lib/core/live.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { searchBody } from '#lib/discover/index.ts';
	import { PosterCell, SplitDaysControl, UpNextFilter, askBody, filterShows, isMissingNext, missingNextEpisodes, readSort, saveWatchSort, sortShows, splitWatch, startSort, watchCode, type UpNextAnswer, type UpNextShow, type WatchSort } from '#lib/mediafiles/index.ts';

	let answer = $state<UpNextAnswer | null>(null);
	let failed = $state(false);
	let loading = $state(true);
	let sort = $state<WatchSort>('last');
	let days = $state(30);
	let query = $state('');
	let server = $state('all');
	let genre = $state('');
	let moreOpen = $state(false);
	let bulkBusy = $state(false);
	// Item ids whose Download press queued a search; title ids asked for this visit.
	let pressed = $state<ReadonlySet<number>>(new Set());
	let asked = $state<ReadonlySet<number>>(new Set());
	// Folded groups on a phone. A search or filter opens every group.
	let folded = $state<ReadonlySet<string>>(new Set());
	const canManage = $derived(session.can('manage_library') && !session.kid);
	const mayAsk = $derived(session.can('ask') && !canManage);
	const editable = $derived(session.can('owner'));
	const sortWord = $derived(sort.startsWith('last') ? t('watch.sortLast') : t('watch.sortName'));
	const sortItems = $derived<MenuItem[]>([
		{ label: t('watch.sortLast'), checked: sort === 'last' || sort === 'last-asc', onselect: () => pickSort('last') },
		{ label: t('watch.sortName'), checked: sort === 'name' || sort === 'name-desc', onselect: () => pickSort('name') }
	]);
	const filtering = $derived(query.trim() !== '' || server !== 'all' || genre !== '');
	const genres = $derived([...new Set((answer?.shows ?? []).flatMap((s) => s.genres ?? []))].sort());
	const shown = $derived(answer ? filterShows(sortShows(answer.shows, sort), { query, server, genre }) : []);
	const split = $derived(splitWatch(shown, days));
	// The missing next episodes of the shown shows, for the bulk banner.
	const missing = $derived(missingNextEpisodes(shown));
	const names = $derived(missing.map((s) => `${s.name} ${watchCode(s)}`));
	const conjunction = new Intl.ListFormat('en', { style: 'long', type: 'conjunction' });
	const groups = $derived([
		{ key: 'recent', label: t('watch.groups.recent'), shows: split.recent },
		{ key: 'away', label: t('watch.groups.away'), shows: split.away }
	]);

	function pickSort(base: 'last' | 'name') {
		const round: WatchSort = base === 'last' ? 'last-asc' : 'name-desc';
		const next: WatchSort = sort === base ? round : base;
		sort = next;
		saveWatchSort(next);
	}

	function pickFilter(patch: { server?: string; genre?: string }) {
		if (patch.server !== undefined) server = patch.server;
		if (patch.genre !== undefined) genre = patch.genre;
	}

	function clearFilters() {
		query = '';
		server = 'all';
		genre = '';
	}

	function toggleFold(key: string) {
		const next = new Set(folded);
		if (next.has(key)) next.delete(key);
		else next.add(key);
		folded = next;
	}

	function back() {
		if (history.length > 1) history.back();
		else goto(to('/watch'));
	}

	let seq = 0;
	async function read() {
		const mine = ++seq;
		try {
			const a = await api.get<UpNextAnswer>('/my/up-next');
			if (mine !== seq) return;
			answer = a;
			failed = false;
			days = a.days ?? 30;
			pressed = new Set();
		} catch {
			if (mine !== seq) return;
			failed = true;
		} finally {
			if (mine === seq) loading = false;
		}
	}

	onMount(() => {
		sort = startSort(page.url.searchParams.get('sort'), undefined, readSort());
		setTopCrumbs({ label: t('watch.title'), href: to('/watch') }, t('watch.upNext'));
		void read();
		const offs = ['title', 'slot', 'import', 'resync'].map((topic) => live.on(topic, () => void read()));
		return () => {
			offs.forEach((off) => off());
			setTopCrumbs(null);
		};
	});

	// One episode search, without its own toast; the caller reports the count.
	async function searchOne(show: UpNextShow): Promise<boolean> {
		try {
			const r = await api.post<{ job_ids?: number[]; imports_again?: number }>(`/titles/${show.title_id}/search`, searchBody({ kind: 'episode', item_id: show.next.item_id }));
			return !!(r?.job_ids?.length || r?.imports_again);
		} catch {
			return false;
		}
	}

	async function download(show: UpNextShow) {
		const code = watchCode(show);
		const ok = await searchOne(show);
		if (!ok) {
			toasts.push(t('watch.download.failed', { name: show.name, code }), 'fail');
			return;
		}
		toasts.push(t('watch.download.started', { name: show.name, code }), 'info');
		pressed = new Set(pressed).add(show.next.item_id);
		await read();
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

	// One search per missing episode, then one toast for the whole batch.
	async function downloadAll() {
		if (bulkBusy) return;
		bulkBusy = true;
		const targets = missing.filter((s) => !pressed.has(s.next.item_id));
		const results = await Promise.allSettled(targets.map((s) => searchOne(s)));
		const done = results.filter((r) => r.status === 'fulfilled' && r.value).length;
		bulkBusy = false;
		if (done > 0 && done === targets.length) toasts.push(tn('watch.bulk.started', done), 'info');
		else toasts.push(t('watch.bulk.partial', { done, n: targets.length }), 'fail');
		await read();
	}
</script>

<svelte:head><title>{t('watch.upNext')}</title></svelte:head>

<!-- The phone header: the normal title row with its own back button, the filter
     and "…" buttons, and the sort pick in its own row under the title. -->
<div class="phone-head phone-only-block">
	<IconButton icon="back" label={t('watch.back')} variant="tinted" onclick={back} />
	<h1 class="ph-count">{t('watch.upNextCount', { n: shown.length })}</h1>
	<UpNextFilter {server} {genre} {genres} onchange={pickFilter} />
	<IconButton icon="more" label={t('watch.filter.more')} variant="tinted" aria-haspopup="dialog" onclick={() => (moreOpen = true)} />
	<div class="ph-sortrow">
		<Menu label={`${t('watch.sortLabel')}: ${sortWord}`} variant="button" width={200} align="start" items={sortItems}>
			{#snippet trigger()}
				<span class="ph-sort">{sortWord}</span>
				<Icon name="chevronDown" size={14} />
			{/snippet}
		</Menu>
	</div>
</div>

<!-- The desktop header: the heading, the search, the sort pill and the filter. -->
<div class="head wide-only">
	<h1 class="title">{t('watch.upNext')}<span class="n">{tn('watch.shows', shown.length)}</span></h1>
	<div class="controls">
		<label class="search">
			<Icon name="search" size={16} />
			<input type="search" placeholder={t('watch.filter.search')} aria-label={t('watch.filter.search')} bind:value={query} />
		</label>
		<Menu label={`${t('watch.sortLabel')}: ${sortWord}`} variant="button" width={200} align="end" items={sortItems}>
			{#snippet trigger()}
				<span>{sortWord}</span>
				<Icon name="chevronDown" size={14} />
			{/snippet}
		</Menu>
		<UpNextFilter {server} {genre} {genres} onchange={pickFilter}>
			{#snippet split()}
				<SplitDaysControl {days} {editable} onsaved={(d) => (days = d)} />
			{/snippet}
		</UpNextFilter>
	</div>
</div>

{#if loading}
	<div class="grid" aria-hidden="true">
		{#each Array.from({ length: 8 }) as _, i (i)}
			<div class="sk-cell"><Skeleton shape="poster" /><span class="sk-code"><Skeleton /></span></div>
		{/each}
	</div>
{:else if failed && !answer}
	<LoadError hasData={false} message={t('watch.loadError')} onretry={() => void read()} busy={loading} />
{:else if answer}
	{#if failed}
		<LoadError hasData message={t('watch.loadError')} onretry={() => void read()} />
	{/if}
	{#if answer.shows.length === 0}
		{#if !answer.enabled}
			<EmptyState icon="watch" title={t('watch.watchHistoryOffTitle')} text={t('watch.watchHistoryOffText')} />
		{:else if !answer.linked}
			<EmptyState icon="watch" title={t('watch.notLinkedTitle')} text={t('watch.notLinkedText')} />
		{:else}
			<EmptyState icon="watch" title={t('watch.emptyTitle')} text={t('watch.emptyText')} />
		{/if}
	{:else if shown.length === 0}
		<div class="none">
			<p>{t('watch.filter.none')}</p>
			<Button variant="secondary" size="sm" onclick={clearFilters}>{t('watch.filter.clear')}</Button>
		</div>
	{:else}
		<!-- Managers get one banner for every missing next episode of the shown shows. -->
		{#if canManage && missing.length > 0}
			<div class="bulk" data-testid="watch-bulk">
				<div class="bulk-text">
					<p class="bulk-title">{tn('watch.bulk.missing', missing.length)}</p>
					<p class="bulk-names">
						<span class="wide-only">{conjunction.format(names)}</span>
						<span class="phone-only-block">{names.join(', ')}</span>
					</p>
				</div>
				<Button variant="primary" size="sm" icon="download" busy={bulkBusy} onclick={downloadAll}>{t('watch.bulk.download', { n: missing.length })}</Button>
			</div>
		{/if}
		{#each groups as g (g.key)}
			{#if g.shows.length > 0}
				<section class="group" data-testid="up-next-group-{g.key}">
					<h2 class="g-head">
						<button
							type="button"
							class="fold phone-only-block"
							aria-expanded={!folded.has(g.key) || filtering}
							onclick={() => toggleFold(g.key)}
						>
							<Icon name={folded.has(g.key) && !filtering ? 'chevronDown' : 'chevronUp'} size={16} />
							<span>{g.label}</span>
							<span class="n">{tn('watch.shows', g.shows.length)}</span>
						</button>
						<span class="g-label wide-only">{g.label}<span class="n">{tn('watch.shows', g.shows.length)}</span></span>
					</h2>
					{#if !folded.has(g.key) || filtering}
						<div class="grid">
							{#each g.shows as show (show.title_id)}
								<PosterCell
									{show}
									showWord
									canDownload={canManage}
									canAsk={mayAsk}
									searching={pressed.has(show.next.item_id)}
									asked={asked.has(show.title_id)}
									ondownload={download}
									onask={ask}
								/>
							{/each}
						</div>
					{/if}
				</section>
			{/if}
		{/each}
	{/if}
{/if}

<!-- The phone search stands fixed above the tab bar; the grid keeps clear of it. -->
<label class="search phone-search phone-only-block">
	<Icon name="search" size={16} />
	<input type="search" placeholder={t('watch.filter.search')} aria-label={t('watch.filter.search')} bind:value={query} />
</label>

<!-- The phone "…" sheet holds the split days control. -->
<Sheet bind:open={moreOpen} title={t('watch.filter.more')} placement="bottom">
	<div class="sheet-body">
		<SplitDaysControl {days} {editable} onsaved={(d) => (days = d)} />
	</div>
</Sheet>

<style>
	.head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px 16px; margin-bottom: 16px; }
	.title { font: var(--t-title1); letter-spacing: var(--t-title1-track); }
	.n { margin-inline-start: 10px; color: var(--text-muted); font: var(--t-body); font-weight: 400; }
	.controls { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
	.search { display: flex; align-items: center; gap: 8px; padding: 0 12px; border: 1px solid var(--line); border-radius: var(--r-btn); background: var(--surface-1); color: var(--text-muted); }
	.search input { flex: 1; min-width: 0; height: 36px; border: 0; background: none; color: var(--text); font: var(--t-subhead); outline: none; }
	.phone-head { display: grid; grid-template-columns: auto minmax(0, 1fr) auto auto; align-items: center; gap: 10px; margin-bottom: 14px; }
	.ph-count { grid-column: 2; grid-row: 1; min-width: 0; font: var(--t-large-title); font-size: 30px; letter-spacing: var(--t-large-title-track); }
	.ph-sortrow { grid-column: 2 / -1; grid-row: 2; display: flex; }
	.ph-sort { color: var(--text-muted); font: var(--t-footnote); }
	.bulk {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 10px 16px;
		margin-bottom: 16px;
		padding: 12px 16px;
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-2);
	}
	.bulk-text { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
	.bulk-title { font: var(--t-subhead); font-weight: 600; }
	.bulk-names { color: var(--text-muted); font: var(--t-footnote); line-height: 1.4; }
	.group { margin-bottom: 20px; }
	.g-head { margin-bottom: 10px; font: var(--t-headline); font-weight: 600; }
	.g-label { display: inline-flex; align-items: baseline; }
	.fold { display: flex; align-items: center; gap: 8px; width: 100%; padding: 10px 0; border: 0; background: none; color: var(--text); font: var(--t-headline); font-weight: 600; text-align: start; cursor: pointer; }
	.grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px 8px; }
	.none { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 40px 0; color: var(--text-muted); font: var(--t-subhead); }
	.sk-cell { min-width: 0; }
	.sk-code { display: block; width: 60%; margin-top: 6px; }
	.sheet-body { padding: 4px; }
	.phone-only-block { display: none; }
	.phone-search { display: none; }
	@media (min-width: 768px) {
		.grid { grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 20px 16px; }
	}
	@media (max-width: 767px) {
		.phone-only-block { display: flex; }
		/* Two classes, so the head keeps its grid against the rule above. */
		.phone-head.phone-only-block { display: grid; }
		.wide-only { display: none; }
		.fold.phone-only-block { display: flex; }
		.phone-search {
			display: flex;
			position: fixed;
			z-index: 30;
			inset-inline: 12px;
			bottom: calc(var(--tabbar) + var(--tabbar-pad) + env(safe-area-inset-bottom) + 8px);
			box-shadow: var(--shadow-pop);
		}
		.group:last-of-type { padding-bottom: 64px; }
	}
</style>
