<script lang="ts">
	// The viewing activity block: the month grid card beside the month's numbers.
	// Phases after this one add their parts through the `after` snippet and inside this file.
	import type { Snippet } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Button from '#lib/ui/Button.svelte';
	import MonthGrid from './MonthGrid.svelte';
	import VisibleTo from './VisibleTo.svelte';
	import DayPlays from './DayPlays.svelte';
	import WrappedCard from './WrappedCard.svelte';
	import WrappedActions from './WrappedActions.svelte';
	import { monthState, loadMonth, monthLabel, currentMonth, browserTimeZone, wrappedHasData } from './month.svelte.ts';
	import { visibility } from './visibility.svelte.ts';

	let {
		month,
		compact = false,
		onmonth,
		after
	}: {
		month: string;
		compact?: boolean;
		onmonth: (delta: number) => void;
		after?: Snippet;
	} = $props();

	const tz = browserTimeZone();
	const answer = $derived(monthState.answer && monthState.answer.month === month ? monthState.answer : null);
	const loading = $derived(monthState.loading && monthState.month === month);
	const error = $derived(monthState.error && monthState.month === month && !monthState.answer);
	const days = $derived(answer?.days ?? []);
	const running = $derived(month === currentMonth());
	const label = $derived(monthLabel(month));

	let dayDate = $state<string | null>(null);
	let dayPlays = $state(0);
	let wrappedOpen = $state(false);
	// The name line reads the display name once, the first time the view opens.
	// The sign-in name never appears on the card, which becomes a shared image.
	let whose = $state('');
	let whoseAsked = false;

	function openWrapped() {
		wrappedOpen = true;
		if (whoseAsked) return;
		whoseAsked = true;
		api
			.get<{ display_name?: string }>('/my/profile')
			.then((p) => (whose = p.display_name ? t('mediaservers.month.wrapped.whose', { name: p.display_name }) : t('mediaservers.month.wrapped.mine')))
			.catch(() => (whose = t('mediaservers.month.wrapped.mine')));
	}

	function openDay(date: string) {
		dayPlays = days.find((d) => d.date === date)?.plays ?? 0;
		dayDate = date;
	}

	const watchTime = $derived.by(() => {
		if (!answer) return null;
		// Nothing watched reads 0 h, not an unknown number.
		if (!answer.summary) return answer.totals.plays === 0 ? t('mediaservers.month.hours', { n: 0 }) : t('mediaservers.month.notKnown');
		return answer.summary.about_hours >= 1 ? t('mediaservers.month.hours', { n: answer.summary.about_hours }) : t('mediaservers.month.underOneHour');
	});

	const note = $derived(
		visibility.state === 'shared'
			? t('mediaservers.month.noteShared')
			: visibility.state === 'private'
				? t('mediaservers.month.notePrivate')
				: t('mediaservers.month.ownersSee')
	);
</script>

{#snippet head()}
	<PageHeader title={t('mediaservers.month.title')} subtitle={compact ? undefined : t('mediaservers.month.subtitle')}>
		{#snippet actions()}
			<VisibleTo />
		{/snippet}
	</PageHeader>
{/snippet}

{#if compact}
	<div class="compact-block">
		<div class="compact-head">
			<h2 class="compact-title">{t('mediaservers.month.title')}</h2>
			<VisibleTo />
		</div>
		<div class="card-head">
			<h3 class="month-name">{label}</h3>
			<span class="arrows">
				<IconButton icon="chevronLeft" label={t('mediaservers.month.previous')} size="sm" onclick={() => onmonth(-1)} />
				<IconButton icon="chevronRight" label={t('mediaservers.month.next')} size="sm" disabled={month >= currentMonth()} onclick={() => onmonth(1)} />
			</span>
		</div>
		<MonthGrid {month} {days} compact onday={openDay} {onmonth} />
		{#if answer}
			<p class="totals-line muted">
				{t('mediaservers.month.episodeCount.other', { n: answer.totals.episodes })}
				{t('mediaservers.month.movieCount.other', { n: answer.totals.movies })}
				{t('mediaservers.month.dayCount.other', { n: answer.days.length })}
			</p>
		{/if}
	</div>
{:else}
	{@render head()}
	<div class="layout">
		<section class="card month-card" aria-label={label}>
			<div class="card-head">
				<h2 class="month-name">{label}</h2>
				<span class="arrows">
					<IconButton icon="chevronLeft" label={t('mediaservers.month.previous')} onclick={() => onmonth(-1)} />
					<IconButton icon="chevronRight" label={t('mediaservers.month.next')} disabled={month >= currentMonth()} onclick={() => onmonth(1)} />
				</span>
			</div>
			{#if error}
				<LoadError hasData={false} message={t('mediaservers.month.loadFailed')} onretry={() => void loadMonth(month, tz)} />
			{:else}
				<MonthGrid {month} {days} onday={openDay} {onmonth} />
				{#if loading}
					<p class="state-line muted" role="status">{t('mediaservers.month.loading')}</p>
				{:else if answer}
					{#if answer.source === 'stored'}
						<p class="state-line muted">{t('mediaservers.month.day.erased')}</p>
					{/if}
					{#if answer.totals.plays === 0}
						<p class="state-line muted">{t('mediaservers.month.emptyText', { month: label })}</p>
					{/if}
					{#if !answer.history_enabled}
						<p class="state-line muted">{t('mediaservers.month.historyOff')}</p>
					{/if}
					{#if !answer.exact_days}
						<p class="state-line muted">{t('mediaservers.month.approxDays')}</p>
					{/if}
				{/if}
			{/if}
			{#if answer && wrappedHasData(answer)}
				<div class="open-row">
					<Button variant="primary" data-testid="wrapped-open" onclick={openWrapped}>{t('mediaservers.month.wrapped.open', { month: label })}</Button>
				</div>
			{:else if answer && running}
				<p class="state-line muted">{t('mediaservers.month.wrapped.later', { month: label })}</p>
			{/if}
		</section>
		<aside class="card panel">
			<h2 class="panel-title">{running ? t('mediaservers.month.soFar', { month: label }) : label}</h2>
			{#if answer || loading}
				<dl class="numbers">
					<div>
						<dt>{t('mediaservers.month.episodes')}</dt>
						<dd>{#if answer}{answer.totals.episodes}{:else}<Skeleton width="var(--s-12)" />{/if}</dd>
					</div>
					<div>
						<dt>{t('mediaservers.month.movies')}</dt>
						<dd>{#if answer}{answer.totals.movies}{:else}<Skeleton width="var(--s-12)" />{/if}</dd>
					</div>
					<div>
						<dt>{t('mediaservers.month.activeDays')}</dt>
						<dd>{#if answer}{answer.source === 'stored' ? t('mediaservers.month.notKnown') : answer.days.length}{:else}<Skeleton width="var(--s-12)" />{/if}</dd>
					</div>
					<div>
						<dt>{t('mediaservers.month.watchTime')}</dt>
						<dd>{#if answer}{watchTime}{:else}<Skeleton width="var(--s-12)" />{/if}</dd>
					</div>
				</dl>
				{#if answer?.totals.estimated}
					<p class="estimate muted">{t('mediaservers.month.estimate')}</p>
				{/if}
			{/if}
			<p class="note">
				<Icon name="info" size={16} />
				<span>{note}</span>
			</p>
		</aside>
	</div>
	{@render after?.()}
{/if}

<DayPlays
	date={dayDate}
	plays={dayPlays}
	monthSource={answer?.source ?? 'plays'}
	historyEnabled={answer?.history_enabled ?? true}
	exactDays={answer?.exact_days ?? true}
	{tz}
	onclose={() => (dayDate = null)}
	onstale={() => void loadMonth(month, tz)}
/>

{#if wrappedOpen && answer?.summary}
	<WrappedCard whose={whose} heading={label} summary={answer.summary} estimated={answer.totals.estimated} onclose={() => (wrappedOpen = false)}>
		{#snippet actions()}
			<WrappedActions source={{ period: answer.month, whose, heading: label, summary: answer.summary, estimated: answer.totals.estimated }} />
		{/snippet}
	</WrappedCard>
{/if}

<style>
	.layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--s-4);
		margin-top: var(--s-4);
	}
	@media (min-width: 768px) {
		.layout {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
			align-items: start;
		}
		/* The global .card + .card margin would push the panel down beside the month. */
		.layout > .card + .card {
			margin-top: 0;
		}
	}
	.month-card,
	.panel {
		padding: var(--s-4);
	}
	.card-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
		margin-bottom: var(--s-3);
	}
	.month-name {
		font: var(--t-title3);
	}
	.arrows {
		display: inline-flex;
		gap: var(--s-1);
	}
	.state-line {
		margin-top: var(--s-3);
		font: var(--t-callout);
	}
	.open-row {
		display: flex;
		margin-top: var(--s-3);
	}
	.panel-title {
		font: var(--t-title3);
		margin-bottom: var(--s-4);
	}
	.numbers {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--s-4) var(--s-3);
		margin: 0;
	}
	.numbers dt {
		font: var(--t-footnote);
		color: var(--text-muted);
		order: 2;
	}
	.numbers dd {
		font: var(--t-title2);
		margin: 0;
		order: 1;
	}
	.numbers > div {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.estimate {
		margin-top: var(--s-3);
		font: var(--t-footnote);
	}
	.note {
		display: flex;
		gap: var(--s-2);
		align-items: flex-start;
		margin-top: var(--s-4);
		padding: var(--s-3);
		border-radius: var(--r-sm);
		background: var(--surface-2);
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	@media (max-width: 767px) {
		.layout {
			margin-top: var(--s-3);
			gap: var(--s-3);
		}
		.month-card,
		.panel {
			padding: var(--s-3);
		}
		.numbers {
			gap: var(--s-3);
		}
		.panel-title {
			margin-bottom: var(--s-3);
		}
	}
	.compact-block {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	.compact-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
	}
	.compact-title {
		font: var(--t-title3);
	}
	.totals-line {
		display: flex;
		gap: var(--s-3);
		font: var(--t-footnote);
	}
</style>
