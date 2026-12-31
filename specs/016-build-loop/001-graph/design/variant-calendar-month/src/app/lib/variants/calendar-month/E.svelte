<script lang="ts">
	// Form E, the count mesh: every day cell carries its day number, the count of its
	// titles and the day's most pressing mark, and days with titles fill their cell.
	// No title words: the eye reads how busy the month is, and a cell opens its day.
	// The root only holds the width the form answers to; the mesh stands in the inner box.
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { monthRange } from '#lib/discover/calendar.ts';
	import { monthWeeks, cellMark, cellName, type MonthDay } from '#lib/discover/calendar-month.ts';
	import Heads from './Heads.svelte';
	import Legend from './Legend.svelte';
	import Mark from './Mark.svelte';
	import type { CalendarMonthProps } from './types.ts';

	let { entries, year, month, today, offered = true, busy = false, onpick, onday }: CalendarMonthProps = $props();

	const locale = $derived(appLocale());
	const weeks = $derived(monthWeeks(year, month, entries, today, 6));
	const natural = $derived(monthRange(year, month).weeks);
	const name = $derived(new Date(year, month, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' }));
	const cellK = (d: MonthDay) => cellMark(d.groups, today);
	const nameOne = (d: MonthDay) => cellName(d.day, d.groups[0], today);
	const nameMany = (d: MonthDay) => `${nameOne(d)}, ${t('discover.calendarGroups.comingOut', { n: d.groups.length })}`;
</script>

<div class="e" data-testid="cal-month" aria-busy={busy}>
	<div class="in">
		<Heads />
		<div class="weeks" role="group" aria-label={name}>
			{#each weeks as week, wi (wi)}
				<div class="wk" class:extra={wi >= natural}>
					{#each week as d (d.day)}
						<div class="cell" class:out={!d.inMonth} class:past={d.past} class:today={d.today} class:has={d.groups.length > 0} data-testid="cal-cell-{d.day}">
							{#if d.groups.length}
								<button type="button" class="pcell" onclick={() => (d.groups.length === 1 ? onpick(d.groups[0]) : onday(d.day))} aria-label={d.groups.length === 1 ? nameOne(d) : nameMany(d)} data-testid={d.groups.length > 1 ? 'cal-more' : 'cal-chip'}>
									<span class="num">{d.date}</span>
									<span class="count">{d.groups.length}</span>
									{#if cellK(d)}<span class="mark"><Mark k={cellK(d)} /></span>{/if}
								</button>
							{:else}
								<span class="num bare">{d.date}</span>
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
	.e { container-type: inline-size; min-width: 0; }
	.in { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	/* Separated square cells: a mesh of counts, not a hairline grid. */
	.weeks { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	.wk { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: var(--s-1); }
	.cell { position: relative; aspect-ratio: 1; min-width: 0; border-radius: var(--r-sm); }
	.cell.has { background: var(--surface-2); }
	.cell.out { background: color-mix(in srgb, var(--surface-2) 45%, var(--bg)); }
	.cell.out.has { background: color-mix(in srgb, var(--surface-2) 60%, var(--bg)); }
	.cell.today { outline: var(--border-w) solid var(--accent-fill); outline-offset: calc(var(--border-w) * -1); }
	/* A filled today cell draws its ring on the button, over the cell fill. */
	.cell.today:has(.pcell) { outline: none; }
	.cell.today .pcell { box-shadow: inset 0 0 0 calc(var(--border-w) * 2) var(--accent-fill); }
	.pcell { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--s-1); border: 0; padding: var(--s-1); background: none; border-radius: inherit; cursor: pointer; }
	.pcell:hover { background: var(--surface-3); }
	.pcell:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.num { position: absolute; top: var(--s-1); inset-inline-start: var(--s-1); font: var(--t-caption); color: var(--text-muted); font-variant-numeric: tabular-nums; pointer-events: none; }
	.cell.today .num { background: var(--accent-fill); color: var(--on-accent); border-radius: var(--r-pill); padding-inline: var(--s-1); font-weight: 600; }
	.cell.out .num, .cell.past .num { color: var(--text-faint); }
	.num.bare { position: static; display: block; padding: var(--s-1); }
	/* The count leads the cell; the day's mark sits in the far corner. */
	.count { font: var(--t-title3); font-weight: 600; color: var(--text); font-variant-numeric: tabular-nums; }
	.cell.past .count { color: var(--text-muted); }
	.mark { position: absolute; bottom: var(--s-1); inset-inline-end: var(--s-1); display: grid; place-items: center; color: var(--text-muted); }

	@container (max-width: 640px) {
		.wk.extra { display: none; }
		.count { font: var(--t-headline); }
		.num { font: var(--t-caption); }
	}
</style>
