<!--
	The Watched history page at /settings/watched-history. The head carries
	the title, the month line, the All, Shows and Movies switch and the month
	switch. Days group the plays of the month by the local day of the viewer,
	the newest whole days first, then Show earlier and Date unknown. Wide
	screens add the show panel beside the list. The variant address parameter
	picks the day form: none keeps the present day, A to E put one variant in
	the list.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import DaySwitch from '#lib/variants/history-day/DaySwitch.svelte';
	import HistoryEntry from '#lib/mediafiles/HistoryEntry.svelte';
	import HistoryShowPanel from '#lib/mediafiles/HistoryShowPanel.svelte';
	import { historyNow, loadHistoryMonth, loadUndated, undatedNow } from '#lib/mediafiles/plays.svelte.ts';
	import { titleArtOf } from '#lib/mediafiles/title-art.ts';
	import { filterKind, firstDays, groupByLocalDay, monthCounts, type KindFilter } from '#lib/mediafiles/history.ts';
	import { todayDay } from '#lib/mediafiles/month-picker.ts';
	import type { HistoryEntryView } from '#lib/mediafiles/plays.ts';

	const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
	const today = todayDay();
	const thisMonth = today.slice(0, 7);
	const locale = $derived(appLocale());

	// The month and the filter live in the address. A missing, bad or future
	// month means the current month.
	const monthParam = $derived(page.url.searchParams.get('month') ?? '');
	const month = $derived(/^\d{4}-\d{2}$/.test(monthParam) && monthParam <= thisMonth ? monthParam : thisMonth);
	const kindParam = $derived(page.url.searchParams.get('kind') ?? '');
	const kind = $derived<KindFilter>(kindParam === 'show' || kindParam === 'movie' ? kindParam : 'all');
	const variant = $derived(page.url.searchParams.get('variant') ?? '');

	const monthName = $derived(
		new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-01T00:00:00Z`))
	);

	// The settings workspace caps its width, so the layout reads the viewport,
	// not the page box. Phones keep the compact head, wide screens add the panel.
	let phone = $state(false);
	let wide = $state(false);
	$effect(() => {
		const pq = matchMedia('(max-width: 767px)');
		const wq = matchMedia('(min-width: 1100px)');
		const set = () => {
			phone = pq.matches;
			wide = wq.matches;
		};
		set();
		pq.addEventListener('change', set);
		wq.addEventListener('change', set);
		return () => {
			pq.removeEventListener('change', set);
			wq.removeEventListener('change', set);
		};
	});

	// One read per month; the loader drops an answer that is not the newest.
	$effect(() => {
		void month;
		void loadHistoryMonth(month, tz);
	});

	const counts = $derived(monthCounts(historyNow.entries));
	const countWord = (n: number, one: string, other: string) => t(n === 1 ? one : other, { n });
	const summary = $derived(
		month === thisMonth
			? t('mediafiles.history.summary', {
					episodes: countWord(counts.episodes, 'mediafiles.history.episodesOne', 'mediafiles.history.episodesOther'),
					movies: countWord(counts.movies, 'mediafiles.history.moviesOne', 'mediafiles.history.moviesOther'),
					month: monthName
				})
			: t('mediafiles.history.summaryPast', {
					episodes: countWord(counts.episodes, 'mediafiles.history.episodesOne', 'mediafiles.history.episodesOther'),
					movies: countWord(counts.movies, 'mediafiles.history.moviesOne', 'mediafiles.history.moviesOther'),
					month: monthName
				})
	);

	function pick(next: Record<string, string>): void {
		const params = new URLSearchParams(page.url.searchParams);
		for (const [k, v] of Object.entries(next)) {
			if (v) params.set(k, v);
			else params.delete(k);
		}
		void goto(`?${params.toString()}`);
	}

	const shift = (delta: number) => {
		const [y, m] = month.split('-').map(Number);
		const d = new Date(Date.UTC(y, m - 1 + delta, 1));
		pick({ month: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`, kind: kind === 'all' ? '' : kind });
	};

	// The phone month list: twelve months ending at the current month, or six
	// after the chosen month when that is earlier.
	const monthItems = $derived.by<MenuItem[]>(() => {
		const end = month < thisMonth ? month : thisMonth;
		const [y, m] = end.split('-').map(Number);
		const out: MenuItem[] = [];
		for (let i = 0; i < 12; i++) {
			const d = new Date(Date.UTC(y, m - 1 - i, 1));
			const value = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
			const label = new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(d);
			out.push({ label, checked: value === month, onselect: () => pick({ month: value === thisMonth ? '' : value, kind: kind === 'all' ? '' : kind }) });
		}
		return out;
	});

	// No counts while the month has not answered yet, so nothing reads as zero.
	const noCounts = $derived((historyNow.loading || historyNow.failed) && !historyNow.entries.length);
	const filterOptions = $derived([
		{ value: 'all' as KindFilter, label: noCounts ? t('mediafiles.history.all') : `${t('mediafiles.history.all')} ${counts.episodes + counts.movies}` },
		{ value: 'show' as KindFilter, label: noCounts ? t('mediafiles.history.shows') : `${t('mediafiles.history.shows')} ${counts.episodes}` },
		{ value: 'movie' as KindFilter, label: noCounts ? t('mediafiles.history.movies') : `${t('mediafiles.history.movies')} ${counts.movies}` }
	]);

	// Posters: Library titles through the brief read, outside titles through
	// their metadata read, once per key.
	let posters = $state<Record<string, string>>({});
	$effect(() => {
		const entries = [...historyNow.entries, ...undatedNow.entries];
		if (!entries.length) return;
		void loadPosters(entries);
	});
	async function loadPosters(entries: HistoryEntryView[]): Promise<void> {
		const ids = [...new Set(entries.filter((e) => e.title_id > 0).map((e) => e.title_id))];
		if (ids.length) {
			const art = await titleArtOf(ids);
			for (const [id, url] of art) posters[`id:${id}`] = url;
		}
		for (const e of entries) {
			if (e.title_id > 0 || !e.tmdb_id) continue;
			const key = `${e.kind}:${e.tmdb_id}`;
			if (key in posters) continue;
			try {
				const m = await api.get<{ poster?: string }>(`/metadata/${e.kind}/${encodeURIComponent(e.tmdb_id)}`);
				posters[key] = m.poster ?? '';
			} catch {
				posters[key] = '';
			}
		}
	}
	const posterOf = (e: HistoryEntryView) => (e.title_id > 0 ? posters[`id:${e.title_id}`] : posters[`${e.kind}:${e.tmdb_id}`]) ?? '';

	const groups = $derived(groupByLocalDay(filterKind(historyNow.entries, kind), tz));
	let showAll = $state(false);
	const shownGroups = $derived(showAll ? groups : firstDays(groups, 10));
	const hasEarlier = $derived(!showAll && groups.length > shownGroups.length);

	// The panel follows the show of the newest show entry of the month.
	const panelEntry = $derived(historyNow.entries.find((e) => e.kind === 'show'));

	const onchanged = () => {
		// The menu updated the month state locally; nothing to re-read here.
	};

	const undatedCounts = $derived(monthCounts(undatedNow.entries));
	const undatedCountsText = $derived(
		[
			undatedCounts.episodes ? countWord(undatedCounts.episodes, 'mediafiles.history.episodesOne', 'mediafiles.history.episodesOther') : '',
			undatedCounts.movies ? countWord(undatedCounts.movies, 'mediafiles.history.moviesOne', 'mediafiles.history.moviesOther') : ''
		]
			.filter(Boolean)
			.join(', ')
	);

	// The list without a date folds open under its button and folds back.
	let undatedAll = $state(false);
	const undatedShown = $derived(undatedAll ? undatedNow.entries : undatedNow.entries.slice(0, 50));
	const toggleUndated = () => {
		if (undatedNow.open) undatedNow.open = false;
		else void loadUndated(tz);
	};
</script>

<svelte:head><title>{t('mediafiles.history.pageTitle')} · HolyArrs</title></svelte:head>

<!-- The button that folds the plays without a date open, and the list itself.
	It stands at the end of the page, under the days and under an empty month. -->
{#snippet undatedPart()}
	{#if historyNow.undated > 0 || undatedNow.open}
		<div class="undated-part">
			<Button variant="secondary" full aria-expanded={undatedNow.open} onclick={toggleUndated}>
				{t('mediafiles.history.undated', { n: historyNow.undated })}
			</Button>
			{#if undatedNow.open}
				<section class="undated" data-testid="undated-list">
					<header>
						<h2>{t('mediafiles.date.unknown')}</h2>
						<span class="counts">{undatedCountsText}</span>
					</header>
					{#if undatedNow.loading}
						{#each Array(3) as _}<div class="skrow"><Skeleton shape="poster" width="44px" height="66px" /><div class="sklines"><Skeleton lines={2} /></div></div>{/each}
					{:else if undatedNow.failed}
						<LoadError hasData={false} message={t('mediafiles.history.loadFailed')} onretry={() => void loadUndated(tz)} />
					{:else}
						{#each undatedShown as entry (entry.id ?? `${entry.kind}:${entry.tmdb_id}:${entry.season}:${entry.episode}`)}
							<HistoryEntry {entry} poster={posterOf(entry)} {onchanged} />
						{/each}
						{#if undatedNow.entries.length > undatedShown.length}
							<Button variant="secondary" full onclick={() => (undatedAll = true)}>{t('mediafiles.history.undatedMore')}</Button>
						{/if}
					{/if}
				</section>
			{/if}
		</div>
	{/if}
{/snippet}

<PageHeader title={t('mediafiles.history.pageTitle')} subtitle={historyNow.failed ? '' : historyNow.loading && !historyNow.entries.length ? t('mediafiles.history.loading') : summary}>
	{#snippet actions()}
		{#if !phone}
			<SegmentedControl options={filterOptions} value={kind} label={t('mediafiles.history.pageTitle')} onchange={(v) => pick({ kind: v === 'all' ? '' : v })} />
			<div class="months">
				<IconButton icon="chevronLeft" label={t('mediafiles.history.previousMonth')} variant="tinted" size="sm" tooltip={false} onclick={() => shift(-1)} />
				<span class="mlabel">{monthName}</span>
				<IconButton icon="chevronRight" label={t('mediafiles.history.nextMonth')} variant="tinted" size="sm" tooltip={false} disabled={month >= thisMonth} onclick={() => shift(1)} />
			</div>
		{/if}
	{/snippet}
</PageHeader>

{#if phone}
	<div class="phone-head">
		<Menu label={monthName} items={monthItems} variant="button" text={monthName} align="start" width={240} />
		<div class="pills" role="group" aria-label={t('mediafiles.history.pageTitle')}>
			{#each filterOptions as o (o.value)}
				<button type="button" class="pill" class:on={kind === o.value} aria-pressed={kind === o.value} onclick={() => pick({ kind: o.value === 'all' ? '' : o.value })}>{o.label}</button>
			{/each}
		</div>
	</div>
{/if}

{#if historyNow.failed}
	<LoadError hasData={false} message={t('mediafiles.history.loadFailed')} onretry={() => void loadHistoryMonth(month, tz)} />
{:else if historyNow.loading && !historyNow.entries.length}
	<div class="skeletons" aria-label={t('mediafiles.history.loading')}>
		{#each Array(5) as _}
			<div class="skrow"><Skeleton shape="poster" width="44px" height="66px" /><div class="sklines"><Skeleton lines={2} /></div></div>
		{/each}
	</div>
{:else if !historyNow.entries.length}
	{#if !historyNow.enabled}
		<EmptyState icon="eyeOff" title={t('mediafiles.history.emptyOffTitle')} text={t('mediafiles.history.emptyOffBody')} />
	{:else if !historyNow.linked}
		<EmptyState icon="cloudOff" title={t('mediafiles.history.emptyUnlinkedTitle')} text={t('mediafiles.history.emptyUnlinkedBody')} />
	{:else}
		<EmptyState icon="clock" title={t('mediafiles.history.emptyMonthTitle')} text={t('mediafiles.history.emptyMonthBody')} />
	{/if}
	{@render undatedPart()}
{:else}
	{#if !historyNow.enabled}
		<EmptyState compact icon="eyeOff" title={t('mediafiles.history.emptyOffTitle')} text={t('mediafiles.history.emptyOffBody')} />
	{:else if !historyNow.linked}
		<EmptyState compact icon="cloudOff" title={t('mediafiles.history.emptyUnlinkedTitle')} text={t('mediafiles.history.emptyUnlinkedBody')} />
	{/if}

	{#if !groups.length}
		<EmptyState compact icon="info" title={t(kind === 'show' ? 'mediafiles.history.emptyShows' : 'mediafiles.history.emptyMovies', { month: monthName })} />
		{@render undatedPart()}
	{:else}
		<div class="cols" class:wide>
			<div class="list">
				{#each shownGroups as g (g.day)}
					<DaySwitch day={g.day} {today} entries={g.entries} {posterOf} {onchanged} {variant} />
				{/each}
				{#if hasEarlier}
					<Button variant="secondary" full onclick={() => (showAll = true)}>{t('mediafiles.history.showEarlier', { month: monthName })}</Button>
				{/if}
				{@render undatedPart()}
			</div>
			{#if wide && panelEntry}
				<HistoryShowPanel entry={panelEntry} {onchanged} />
			{/if}
		</div>
	{/if}
{/if}

<style>
	.months {
		display: flex;
		align-items: center;
		gap: 4px;
	}
	.mlabel {
		min-width: 140px;
		text-align: center;
		font: var(--t-callout);
		font-weight: 600;
	}
	.phone-head {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.pills {
		display: flex;
		gap: 8px;
		overflow-x: auto;
	}
	.pill {
		flex: none;
		min-height: var(--tap);
		padding: 0 16px;
		border: 0;
		border-radius: var(--r-pill);
		background: var(--surface-2);
		color: var(--text);
		font: var(--t-callout);
		font-weight: 600;
		cursor: pointer;
	}
	.pill.on {
		background: var(--text);
		color: var(--bg);
	}
	.cols.wide {
		display: flex;
		gap: 24px;
		align-items: flex-start;
	}
	.cols.wide .list {
		flex: 1;
		min-width: 0;
	}
	.skeletons {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.skrow {
		display: flex;
		gap: 12px;
		align-items: center;
	}
	.skrow .sklines {
		flex: 1;
		min-width: 0;
	}
	.undated-part {
		margin-top: 12px;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.undated header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		padding: 0 4px 6px;
	}
	.undated h2 {
		margin: 0;
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.counts {
		color: var(--text-muted);
		font: var(--t-callout);
	}
</style>
