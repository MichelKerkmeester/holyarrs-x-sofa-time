<script lang="ts">
	// Form C, the day list: no grid at all. The month runs down the page as one row
	// per day that has titles, each row starting with a date tile, and today keeps
	// its row even when it is empty. Best when a month holds few entries and the
	// days that have something deserve a full row. The root only holds the width.
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import { monthRange } from '#lib/discover/calendar.ts';
	import { monthWeeks, type MonthDay } from '#lib/discover/calendar-month.ts';
	import Legend from './Legend.svelte';
	import TitleChip from './TitleChip.svelte';
	import type { CalendarMonthProps } from './types.ts';

	let { entries, year, month, today, offered = true, busy = false, onpick, onday }: CalendarMonthProps = $props();

	const locale = $derived(appLocale());
	const weeks = $derived(monthWeeks(year, month, entries, today, 6));
	const natural = $derived(monthRange(year, month).weeks);
	const name = $derived(new Date(year, month, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' }));
	// Rows only for the days that have titles, and today always, in List order.
	const rows = $derived(weeks.flatMap((week, wi) => week.map((d) => ({ d, wi }))).filter(({ d }) => d.groups.length > 0 || d.today));
	const weekday = (d: MonthDay) => new Date(d.day + 'T00:00:00').toLocaleDateString(locale, { weekday: 'short' });
	// The first of a month and the days of the next month read with their month.
	const tileNum = (d: MonthDay) => (d.date === 1 || !d.inMonth ? `${d.date} ${new Date(d.day + 'T00:00:00').toLocaleDateString(locale, { month: 'short' })}` : `${d.date}`);
</script>

<div class="c" data-testid="cal-month" aria-busy={busy}>
	<div class="in">
		{#if rows.length === 0}
			<!-- A month with no titles reads with the app's own empty words, as the list does. -->
			<EmptyState compact icon="calendar" title={t('discover.calEmpty.nothingComingUpHere')} />
		{:else}
			<div class="drows" role="group" aria-label={name}>
			{#each rows as { d, wi }, i (d.day)}
				<div class="drow" class:out={!d.inMonth} class:past={d.past} class:today={d.today} class:wkstart={i > 0 && rows[i - 1].wi !== wi} class:extra={wi >= natural} data-testid="cal-cell-{d.day}">
					<span class="tile">
						<span class="wd">{weekday(d)}</span>
						<span class="dn">{tileNum(d)}</span>
					</span>
					<span class="body">
						{#if d.today}<span class="tword">{t('discover.calendarGroups.today')}</span>{/if}
						<span class="chips">
							{#each d.groups.slice(0, 2) as g (g.key)}
								<TitleChip {g} day={d.day} {today} {onpick} />
							{/each}
							{#if d.groups.length > 2}
								<button type="button" class="more" onclick={() => onday(d.day)} data-testid="cal-more">{t('discover.calendarMonth.more', { n: d.groups.length - 2 })}</button>
							{/if}
						</span>
					</span>
				</div>
			{/each}
			</div>
		{/if}
		<Legend {offered} />
	</div>
</div>

<style>
	.c { container-type: inline-size; min-width: 0; }
	.in { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	.drows { display: flex; flex-direction: column; min-width: 0; }
	/* One row per day: the date tile at the start, the titles beside it. */
	.drow { display: flex; align-items: flex-start; gap: var(--s-3); min-width: 0; padding-block: var(--s-2); padding-inline: var(--s-2); border-bottom: var(--border-w) solid var(--line); border-radius: var(--r-sm); }
	.drow:last-child { border-bottom: 0; }
	.drow.wkstart { border-top: var(--border-w) solid var(--line-strong); }
	.drow.today { background: color-mix(in srgb, var(--accent-fill) 7%, var(--bg)); outline: var(--border-w) solid color-mix(in srgb, var(--accent-fill) 42%, transparent); }
	.drow.out .wd, .drow.out .dn, .drow.past .wd, .drow.past .dn { color: var(--text-faint); }
	.drow.past .chips { opacity: 0.55; }
	/* The date tile: the weekday over the day number, as a small calendar page. */
	.tile { display: flex; flex-direction: column; align-items: center; gap: var(--s-1); flex: none; min-width: var(--s-10); padding: var(--s-1) var(--s-2); border-radius: var(--r-sm); background: var(--surface-2); }
	.wd { font: var(--t-caption); color: var(--text-muted); text-transform: uppercase; }
	.dn { font: var(--t-headline); font-weight: 600; color: var(--text); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.drow.today .tile { background: var(--accent-fill); }
	.drow.today .wd { color: var(--on-accent); }
	.drow.today .dn { color: var(--on-accent); }
	.body { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; flex: 1; }
	.tword { font: var(--t-caption); font-weight: 600; color: var(--accent-text); }
	.chips { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	.more { align-self: flex-start; border: 0; border-radius: var(--r-sm); padding: var(--s-1) var(--s-2); background: none; color: var(--accent-text); font: var(--t-caption); font-weight: 600; cursor: pointer; }
	.more:hover { background: var(--surface-2); }
	.more:focus-visible { outline: none; box-shadow: var(--focus-ring); }

	@container (max-width: 640px) {
		.drow.extra { display: none; }
		.drow { gap: var(--s-2); padding-inline: var(--s-1); }
		.tile { min-width: var(--s-8); padding: var(--s-1); }
	}
</style>
