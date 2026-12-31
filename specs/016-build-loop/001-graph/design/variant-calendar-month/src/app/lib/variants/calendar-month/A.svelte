<script lang="ts">
	// Form A, bare lines: no grid box and no chip boxes. The weeks are rows with a
	// hairline between them, and each title is one quiet line with its status mark.
	// The densest and calmest of the five forms. Phones keep the day cells plain,
	// with the count and the day's mark instead of words. The root only holds the
	// width the form answers to; everything visual stands in the inner box.
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { monthRange } from '#lib/discover/calendar.ts';
	import { monthWeeks, cellMark, cellLine, cellName, type MonthDay } from '#lib/discover/calendar-month.ts';
	import { statusKey, statusWord } from '#lib/discover/calendar-status.ts';
	import { entryTitle, type CalGroup } from '#lib/discover/calendar-groups.ts';
	import Heads from './Heads.svelte';
	import Legend from './Legend.svelte';
	import Mark from './Mark.svelte';
	import type { CalendarMonthProps } from './types.ts';

	let { entries, year, month, today, offered = true, busy = false, onpick, onday }: CalendarMonthProps = $props();

	const locale = $derived(appLocale());
	const weeks = $derived(monthWeeks(year, month, entries, today, 6));
	const natural = $derived(monthRange(year, month).weeks);
	const name = $derived(new Date(year, month, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' }));
	// The first of a month reads with its month on wide screens ("1 Dec").
	const num = (d: MonthDay) => (d.date === 1 ? `${d.date} ${new Date(d.day + 'T00:00:00').toLocaleDateString(locale, { month: 'short' })}` : `${d.date}`);
	// A waiting show reads its words instead of a code, as the present grid does.
	const line = (g: CalGroup) => (statusKey(g, today) === 'notInLibrary' ? statusWord('notInLibrary', g, false) : cellLine(g));
	const cellK = (d: MonthDay) => cellMark(d.groups, today);
	const nameOne = (d: MonthDay) => cellName(d.day, d.groups[0], today);
	const nameMany = (d: MonthDay) => `${nameOne(d)}, ${t('discover.calendarGroups.comingOut', { n: d.groups.length })}`;
</script>

<div class="a" data-testid="cal-month" aria-busy={busy}>
	<div class="in">
		<Heads />
		<div class="weeks" role="group" aria-label={name}>
			{#each weeks as week, wi (wi)}
				<div class="wk" class:extra={wi >= natural}>
					{#each week as d (d.day)}
						<div class="cell" class:out={!d.inMonth} class:past={d.past} class:today={d.today} data-testid="cal-cell-{d.day}">
							<span class="chead"><span class="num">{num(d)}</span>{#if d.today}<span class="tword">{t('discover.calendarGroups.today')}</span>{/if}</span>
							<span class="lines">
								{#each d.groups.slice(0, 2) as g (g.key)}
									<button type="button" class="line" onclick={() => onpick(g)} aria-label={cellName(d.day, g, today)} data-testid="cal-chip">
										<Mark k={statusKey(g, today)} />
										<span class="lt">{entryTitle(g.lead)}</span>
										<span class="ll">{line(g)}</span>
									</button>
								{/each}
								{#if d.groups.length > 2}
									<button type="button" class="more" onclick={() => onday(d.day)} data-testid="cal-more">{t('discover.calendarMonth.more', { n: d.groups.length - 2 })}</button>
								{/if}
							</span>
							{#if d.groups.length}
								<button type="button" class="pcell" onclick={() => (d.groups.length === 1 ? onpick(d.groups[0]) : onday(d.day))} aria-label={d.groups.length === 1 ? nameOne(d) : nameMany(d)} data-testid={d.groups.length > 1 ? 'cal-more' : 'cal-chip'}>
									{#if d.groups.length > 1}<span class="pcount">{d.groups.length}</span>{/if}
									{#if cellK(d)}<span class="pmark"><Mark k={cellK(d)} /></span>{/if}
								</button>
							{/if}
						</div>
					{/each}
				</div>
			{/each}
		</div>
		<Legend {offered} />
	</div>
</div>

<style>
	.a { container-type: inline-size; min-width: 0; }
	.in { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	/* Weeks are rows with one hairline between them; no box around the grid. */
	.weeks { display: flex; flex-direction: column; min-width: 0; }
	.wk { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: var(--s-2); padding-block: var(--s-2); border-bottom: var(--border-w) solid var(--line); }
	.wk:last-child { border-bottom: 0; }
	.cell { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; padding: var(--s-1); border-radius: var(--r-sm); }
	.cell.today { background: color-mix(in srgb, var(--accent-fill) 7%, var(--bg)); outline: var(--border-w) solid color-mix(in srgb, var(--accent-fill) 42%, transparent); }
	.cell.out .num, .cell.past .num { color: var(--text-faint); }
	.cell.past .lines { opacity: 0.55; }
	.chead { display: flex; align-items: center; gap: var(--s-2); min-width: 0; }
	.num { font: var(--t-footnote); color: var(--text-muted); white-space: nowrap; }
	.cell.today .num { background: var(--accent-fill); color: var(--on-accent); border-radius: var(--r-pill); padding-inline: var(--s-2); font-weight: 600; }
	.tword { font: var(--t-caption); font-weight: 600; color: var(--accent-text); }
	/* One bare line per title: its mark, its name, its code. */
	.lines { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	.line { display: flex; align-items: center; flex-wrap: wrap; gap: var(--s-1); min-width: 0; padding: var(--s-1); border: 0; border-radius: var(--r-sm); background: none; color: var(--text); text-align: start; cursor: pointer; }
	.line:hover { background: var(--surface-2); }
	.line:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.lt { font: var(--t-footnote); font-weight: 600; min-width: 0; overflow-wrap: break-word; }
	.ll { font: var(--t-caption); color: var(--text-muted); min-width: 0; overflow-wrap: break-word; }
	.more { align-self: flex-start; border: 0; border-radius: var(--r-sm); padding: var(--s-1) var(--s-2); background: none; color: var(--accent-text); font: var(--t-caption); font-weight: 600; cursor: pointer; }
	.more:hover { background: var(--surface-2); }
	.more:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.pcell { display: none; }

	@container (max-width: 640px) {
		.wk.extra { display: none; }
		.weeks { gap: var(--s-1); }
		.wk { gap: var(--s-1); padding-block: 0; border-bottom: 0; }
		/* Phones keep plain day cells: the number, the count and the day's mark. */
		.cell { position: relative; aspect-ratio: 2 / 3; padding: 0; background: var(--surface-2); border-radius: var(--r-card); overflow: hidden; }
		.cell.out { background: color-mix(in srgb, var(--surface-2) 50%, var(--bg)); }
		.cell.today { background: color-mix(in srgb, var(--accent-fill) 7%, var(--surface-2)); outline: none; box-shadow: inset 0 0 0 calc(var(--border-w) * 2) var(--accent-fill); }
		.cell.past .chead, .cell.past .pcell { opacity: 0.55; }
		.chead { position: absolute; top: var(--s-1); inset-inline-start: var(--s-1); z-index: 2; pointer-events: none; }
		.num { font-weight: 600; }
		.cell.today .num { background: none; color: var(--accent-text); padding-inline: 0; }
		.tword { display: none; }
		.lines { display: none; }
		.pcell { display: block; position: absolute; inset: 0; border: 0; padding: 0; background: none; cursor: pointer; }
		.pcell:focus-visible { outline: none; box-shadow: inset 0 0 0 calc(var(--border-w) * 2) var(--accent-fill); }
		.pcount { position: absolute; bottom: var(--s-1); inset-inline-start: var(--s-1); display: grid; place-items: center; min-width: var(--count-h); height: var(--count-h); padding: var(--count-pad); border-radius: var(--count-r); background: var(--bg); color: var(--text); font: var(--count-font); font-variant-numeric: tabular-nums; }
		.pmark { position: absolute; bottom: var(--s-1); inset-inline-end: var(--s-1); display: grid; place-items: center; width: var(--s-5); height: var(--s-5); border-radius: 50%; background: var(--bg); color: var(--text-muted); }
	}
</style>
