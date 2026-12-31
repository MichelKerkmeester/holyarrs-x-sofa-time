<script lang="ts">
	// Form B, the poster month: every day that has titles stands on its poster, at
	// every width. The day number sits on a small chip in the corner, the count and
	// the day's mark on the other corners, and the whole cell is the pick. The
	// roomiest of the five forms. The root only holds the width the form answers to.
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { monthRange } from '#lib/discover/calendar.ts';
	import { monthWeeks, cellMark, cellPoster, cellName, type MonthDay } from '#lib/discover/calendar-month.ts';
	import { sized } from '#lib/core/tmdb-image.ts';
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
	const poster = (d: MonthDay) => {
		const p = cellPoster(d.groups);
		return p ? sized(p, 'poster', 400) : null;
	};
	const nameOne = (d: MonthDay) => cellName(d.day, d.groups[0], today);
	const nameMany = (d: MonthDay) => `${nameOne(d)}, ${t('discover.calendarGroups.comingOut', { n: d.groups.length })}`;
</script>

<div class="b" data-testid="cal-month" aria-busy={busy}>
	<div class="in">
		<Heads />
		<div class="weeks" role="group" aria-label={name}>
			{#each weeks as week, wi (wi)}
				<div class="wk" class:extra={wi >= natural}>
					{#each week as d (d.day)}
						<div class="cell" class:out={!d.inMonth} class:past={d.past} class:today={d.today} class:has={d.groups.length > 0} data-testid="cal-cell-{d.day}">
							{#if d.groups.length}
								<button type="button" class="pcell" onclick={() => (d.groups.length === 1 ? onpick(d.groups[0]) : onday(d.day))} aria-label={d.groups.length === 1 ? nameOne(d) : nameMany(d)} data-testid={d.groups.length > 1 ? 'cal-more' : 'cal-chip'}>
									{#if poster(d)}<img src={poster(d)} alt="" loading="lazy" decoding="async" />{/if}
									{#if d.today}<span class="tring" aria-hidden="true"></span>{/if}
									<span class="num">{d.date}</span>
									{#if d.groups.length > 1}<span class="pcount">{d.groups.length}</span>{/if}
									{#if cellK(d)}<span class="pmark"><Mark k={cellK(d)} /></span>{/if}
								</button>
							{:else}
								{#if d.today}<span class="tring" aria-hidden="true"></span>{/if}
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
	.b { container-type: inline-size; min-width: 0; }
	.in { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	/* Separated poster cells, not one hairline grid. */
	.weeks { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; }
	.wk { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: var(--s-2); }
	.cell { position: relative; aspect-ratio: 2 / 3; min-width: 0; border-radius: var(--r-card); background: var(--surface-2); overflow: hidden; }
	.cell.out { background: color-mix(in srgb, var(--surface-2) 50%, var(--bg)); }
	/* The today ring stands over the poster, so the picture cannot hide it. */
	.tring { position: absolute; inset: 0; z-index: 1; border-radius: inherit; box-shadow: inset 0 0 0 calc(var(--border-w) * 2) var(--accent-fill); pointer-events: none; }
	.pcell { position: absolute; inset: 0; display: block; border: 0; padding: 0; background: none; cursor: pointer; }
	.pcell:focus-visible { outline: none; box-shadow: inset 0 0 0 calc(var(--border-w) * 2) var(--accent-fill); }
	.pcell img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
	.cell.out .pcell img, .cell.past .pcell img { opacity: 0.55; }
	/* The day number on a chip in the page colour, so it reads over any poster. */
	.num { position: absolute; top: var(--s-1); inset-inline-start: var(--s-1); z-index: 2; padding-inline: var(--s-1); border-radius: var(--r-pill); background: var(--bg); color: var(--text); font: var(--t-footnote); font-weight: 600; font-variant-numeric: tabular-nums; pointer-events: none; }
	.cell.today .num { background: var(--accent-fill); color: var(--on-accent); }
	.cell.out .num, .cell.past .num { color: var(--text-muted); }
	.num.bare { position: static; display: block; margin: var(--s-1); background: none; color: var(--text-faint); font-weight: 400; }
	.pcount { position: absolute; bottom: var(--s-1); inset-inline-start: var(--s-1); z-index: 2; display: grid; place-items: center; min-width: var(--count-h); height: var(--count-h); padding: var(--count-pad); border-radius: var(--count-r); background: var(--bg); color: var(--text); font: var(--count-font); font-variant-numeric: tabular-nums; }
	.pmark { position: absolute; bottom: var(--s-1); inset-inline-end: var(--s-1); z-index: 2; display: grid; place-items: center; width: var(--s-5); height: var(--s-5); border-radius: 50%; background: var(--bg); color: var(--text-muted); }

	@container (max-width: 640px) {
		.wk.extra { display: none; }
		.weeks { gap: var(--s-1); }
		.wk { gap: var(--s-1); }
		.num { font: var(--t-caption); font-weight: 600; padding-inline: var(--s-1); }
		.pmark { width: var(--s-4); height: var(--s-4); }
	}
</style>
