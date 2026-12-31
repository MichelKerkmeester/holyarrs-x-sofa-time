<script lang="ts">
	// The Month grid: weekday heads, the weeks of the shown month, a chip per title on wide
	// screens and a poster cell per day on phones, with the legend under it. It calls no API:
	// the page passes the filtered dates and opens the windows the picks ask for.
	// Every class carries the cm- prefix: the app has a global .chip status pill, and a
	// shorter name would inherit its height and its dot.
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import { monthRange } from './calendar.ts';
	import { monthWeeks, cellMark, cellPoster, cellLine, cellName, type MonthDay } from './calendar-month.ts';
	import { statusIcon, statusKey, statusWord } from './calendar-status.ts';
	import { entryTitle, type CalGroup } from './calendar-groups.ts';
	import { sized } from '#lib/core/tmdb-image.ts';
	import type { CalendarEntry } from '#lib/core/types.ts';

	let {
		entries,
		year,
		month,
		today,
		offered = true,
		busy = false,
		onpick,
		onday
	}: {
		entries: CalendarEntry[];
		year: number;
		month: number;
		today: string;
		/** A manager reads the Download offered legend; others read the short form. */
		offered?: boolean;
		busy?: boolean;
		onpick: (g: CalGroup) => void;
		onday: (day: string) => void;
	} = $props();

	const locale = $derived(appLocale());
	// Six weeks on wide screens; the month's own weeks on phones (the extra week hides under the container query).
	const weeks = $derived(monthWeeks(year, month, entries, today, 6));
	const natural = $derived(monthRange(year, month).weeks);
	const name = $derived(new Date(year, month, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' }));
	// January 1 2024 was a Monday, so the heads run Mon to Sun.
	const heads = $derived(Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i)));
	const headShort = (d: Date) => d.toLocaleDateString(locale, { weekday: 'short' });
	const headNarrow = (d: Date) => d.toLocaleDateString(locale, { weekday: 'narrow' });
	// The first of a month reads with its month on wide screens ("1 Dec"); phones read the bare number.
	const num = (d: MonthDay) => (d.date === 1 ? `${d.date} ${new Date(d.day + 'T00:00:00').toLocaleDateString(locale, { month: 'short' })}` : `${d.date}`);
	// The icon of one group; the hollow ring is a drawn circle, not an icon name.
	const mark = (g: CalGroup) => statusIcon(statusKey(g, today));
	// A waiting show reads its words instead of a code, and has no icon.
	const line = (g: CalGroup) => (statusKey(g, today) === 'notInLibrary' ? statusWord('notInLibrary', g, false) : cellLine(g));
	const cellIcon = (d: MonthDay) => {
		const k = cellMark(d.groups, today);
		return k ? statusIcon(k) : '';
	};
	const poster = (d: MonthDay) => {
		const p = cellPoster(d.groups);
		return p ? sized(p, 'poster', 200) : null;
	};
	// A phone cell with one title opens its window; with several it opens the day's sheet.
	const nameOne = (d: MonthDay) => cellName(d.day, d.groups[0], today);
	const nameMany = (d: MonthDay) => `${nameOne(d)}, ${t('discover.calendarGroups.comingOut', { n: d.groups.length })}`;
</script>

<div class="cm" data-testid="cal-month" aria-busy={busy}>
	<div class="cm-heads" aria-hidden="true">
		{#each heads as h, i (i)}
			<span class="cm-hd"><span class="cm-h-wide">{headShort(h)}</span><span class="cm-h-phone">{headNarrow(h)}</span></span>
		{/each}
	</div>
	<div class="cm-weeks" role="group" aria-label={name}>
		{#each weeks as week, wi (wi)}
			<div class="cm-wk" class:cm-extra={wi >= natural}>
				{#each week as d (d.day)}
					<div class="cm-cell" class:cm-out={!d.inMonth} class:cm-past={d.past} class:cm-today={d.today} class:cm-has={d.groups.length > 0} data-testid="cal-cell-{d.day}">
						<span class="cm-chead"><span class="cm-num"><span class="cm-num-w">{num(d)}</span><span class="cm-num-p">{d.date}</span></span>{#if d.today}<span class="cm-today-word">{t('discover.calendarGroups.today')}</span>{/if}</span>
						<!-- Wide: a chip per title, at most two, then the rest behind one button. -->
						<span class="cm-chips">
							{#each d.groups.slice(0, 2) as g (g.key)}
								<button type="button" class="cm-chip" onclick={() => onpick(g)} aria-label={cellName(d.day, g, today)} data-testid="cal-chip">
									<span class="cm-chip-t">{entryTitle(g.lead)}</span>
									<span class="cm-chip-s"><span class="cm-chip-l">{line(g)}</span>{#if mark(g) === 'ring'}<span class="cm-ring" aria-hidden="true"></span>{:else if mark(g)}<span class="cm-ic" class:cm-ic-accent={mark(g) === 'refresh'}><Icon name={mark(g)} size={12} /></span>{/if}</span>
								</button>
							{/each}
							{#if d.groups.length > 2}
								<button type="button" class="cm-more" onclick={() => onday(d.day)} data-testid="cal-more">{t('discover.calendarMonth.more', { n: d.groups.length - 2 })}</button>
							{/if}
						</span>
						<!-- Phone: one poster cell per day with dates. -->
						{#if d.groups.length}
							<button type="button" class="cm-pcell" onclick={() => (d.groups.length === 1 ? onpick(d.groups[0]) : onday(d.day))} aria-label={d.groups.length === 1 ? nameOne(d) : nameMany(d)} data-testid="cal-pcell-{d.day}">
								{#if poster(d)}<img src={poster(d)} alt="" loading="lazy" decoding="async" />{/if}
								{#if d.groups.length > 1}<span class="cm-pcount">{d.groups.length}</span>{/if}
								{#if cellIcon(d)}
									<span class="cm-picon" class:cm-picon-accent={cellIcon(d) === 'refresh'}>
										{#if cellIcon(d) === 'ring'}<span class="cm-pring" aria-hidden="true"></span>{:else}<Icon name={cellIcon(d)} size={11} />{/if}
									</span>
								{/if}
							</button>
						{/if}
					</div>
				{/each}
			</div>
		{/each}
	</div>
	<ul class="cm-legend" aria-label={t('discover.calendarMonth.legend')}>
		<li><Icon name="refresh" size={14} /><span class="cm-lg-wide">{t('discover.calendarMonth.legendByItself')}</span><span class="cm-lg-phone">{t('discover.calendarMonth.legendByItselfShort')}</span></li>
		<li><span class="cm-ring" aria-hidden="true"></span><span class="cm-lg-wide">{offered ? t('discover.calendarMonth.legendNotKeptOffered') : t('discover.calendarMonth.legendNotKept')}</span><span class="cm-lg-phone">{t('discover.calendarMonth.legendNotKept')}</span></li>
	</ul>
</div>

<style>
	.cm { container-type: inline-size; display: flex; flex-direction: column; gap: 8px; min-width: 0; }
	.cm-heads { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 1px; }
	.cm-hd { font: var(--t-caption); color: var(--text-muted); text-align: center; text-transform: uppercase; letter-spacing: 0.05em; padding-bottom: 2px; }
	.cm-h-phone { display: none; }
	/* One hairline grid: the gaps paint the lines, so no cell draws a double border. */
	.cm-weeks { display: flex; flex-direction: column; gap: 1px; background: var(--line); border: 1px solid var(--line); border-radius: var(--r-panel); overflow: hidden; }
	.cm-wk { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 1px; }
	.cm-cell { position: relative; display: flex; flex-direction: column; gap: 4px; min-width: 0; min-height: 88px; padding: 6px; background: var(--bg); }
	.cm-cell.cm-out { background: color-mix(in srgb, var(--bg) 55%, var(--surface-1)); }
	.cm-cell.cm-out .cm-num { color: var(--text-faint); }
	.cm-cell.cm-past .cm-num { color: var(--text-faint); }
	.cm-cell.cm-past .cm-chips { opacity: 0.55; }
	.cm-cell.cm-today { background: color-mix(in srgb, var(--accent-fill) 7%, var(--bg)); box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--accent-fill) 55%, transparent); }
	.cm-chead { display: flex; align-items: center; gap: 6px; min-width: 0; }
	.cm-num { font: var(--t-footnote); color: var(--text-muted); white-space: nowrap; }
	.cm-num-p { display: none; }
	.cm-cell.cm-today .cm-num { background: var(--accent-fill); color: var(--on-accent); border-radius: var(--r-pill); padding: 0 7px; font-weight: 600; }
	.cm-today-word { font: var(--t-caption); font-weight: 600; color: var(--accent-text); }
	.cm-chips { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
	.cm-chip { display: flex; flex-direction: column; gap: 1px; min-width: 0; padding: 3px 6px; border: 0; border-radius: var(--r-sm); background: var(--surface-2); color: var(--text); text-align: left; cursor: pointer; }
	.cm-chip:hover { background: var(--surface-3); }
	.cm-chip:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	/* Both lines wrap, so a long title or code is never cut. */
	.cm-chip-t { display: block; font: var(--t-footnote); font-weight: 600; line-height: 16px; overflow-wrap: break-word; }
	.cm-chip-s { display: flex; align-items: center; gap: 4px; min-width: 0; font: var(--t-caption); line-height: 14px; color: var(--text-muted); }
	.cm-chip-l { min-width: 0; overflow-wrap: break-word; }
	/* The circling arrow reads as the accent, as the approved status rows do; every other mark stays faint. */
	.cm-ic { display: inline-flex; flex: none; color: var(--text-faint); }
	.cm-ic-accent { color: var(--accent-text); }
	.cm-ic :global(svg) { display: block; }
	.cm-ring { flex: none; width: 11px; height: 11px; border: 1.5px solid var(--text-faint); border-radius: 50%; }
	.cm-more { align-self: flex-start; border: 0; border-radius: var(--r-sm); padding: 2px 6px; background: none; color: var(--accent-text); font: var(--t-caption); font-weight: 600; cursor: pointer; }
	.cm-more:hover { background: var(--surface-2); }
	.cm-more:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.cm-pcell { display: none; }
	.cm-legend { display: flex; flex-wrap: wrap; gap: 4px 18px; list-style: none; margin: 2px 0 0; padding: 0; }
	.cm-legend li { display: inline-flex; align-items: center; gap: 6px; color: var(--text-muted); font: var(--t-footnote); }
	.cm-legend li :global(svg) { color: var(--accent-text); }
	.cm-lg-phone { display: none; }

	/* Phones: the month's own weeks as separate rounded cells, a poster over each day with
	   dates, the short legend. The day number sits on the poster, so it reads white with the
	   same shadow the app gives text over pictures. */
	@container (max-width: 640px) {
		.cm-h-wide { display: none; }
		.cm-h-phone { display: inline; }
		.cm-wk.cm-extra { display: none; }
		.cm-weeks { gap: 6px; background: none; border: 0; border-radius: 0; overflow: visible; }
		.cm-wk { gap: 6px; }
		.cm-cell { min-height: 0; aspect-ratio: 2 / 3; padding: 0; gap: 0; background: var(--surface-2); border-radius: var(--r-card); overflow: hidden; }
		.cm-cell.cm-out { background: color-mix(in srgb, var(--surface-2) 50%, var(--bg)); }
		.cm-cell.cm-today { background: color-mix(in srgb, var(--accent-fill) 7%, var(--surface-2)); box-shadow: none; outline: 2px solid var(--accent-fill); outline-offset: -2px; }
		.cm-cell.cm-past .cm-chead, .cm-cell.cm-past .cm-pcell { opacity: 0.55; }
		.cm-chead { position: absolute; top: 5px; left: 6px; z-index: 2; pointer-events: none; }
		.cm-num-w { display: none; }
		.cm-num-p { display: inline; }
		.cm-num { font: var(--t-title3); font-weight: 700; color: var(--text-muted); white-space: normal; background: none; padding: 0; border-radius: 0; }
		.cm-cell.cm-today .cm-num { background: none; color: var(--text-muted); padding: 0; border-radius: 0; font-weight: 700; }
		.cm-cell.cm-has .cm-num { color: #fff; text-shadow: 0 1px 3px rgb(0 0 0 / 80%), 0 0 12px rgb(0 0 0 / 50%); }
		.cm-cell.cm-out:not(.cm-has) .cm-num { color: var(--text-faint); }
		.cm-today-word { display: none; }
		.cm-chips { display: none; }
		.cm-pcell { display: block; position: absolute; inset: 0; border: 0; padding: 0; background: none; cursor: pointer; }
		.cm-pcell:focus-visible { outline: none; box-shadow: inset 0 0 0 2px var(--accent-fill); }
		.cm-pcell img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
		/* The count sits in the bottom left corner and the status mark in the bottom right,
		   so the day number keeps the whole top row and nothing overlaps. Both stand on a
		   solid chip in the page colour, so they read over any poster, and the mark keeps
		   its normal strength. */
		.cm-pcount { position: absolute; bottom: 4px; left: 4px; z-index: 2; display: grid; place-items: center; min-width: var(--count-h); height: var(--count-h); padding: var(--count-pad); border-radius: var(--count-r); background: var(--bg); color: var(--text); font: var(--count-font); font-variant-numeric: tabular-nums; }
		.cm-picon { position: absolute; right: 4px; bottom: 4px; z-index: 2; display: grid; place-items: center; width: 18px; height: 18px; border-radius: 50%; background: var(--bg); color: var(--text-muted); }
		.cm-picon-accent { color: var(--accent-text); }
		.cm-pring { width: 9px; height: 9px; border: 1.5px solid currentColor; border-radius: 50%; }
		.cm-legend { gap: 4px 12px; }
		.cm-lg-wide { display: none; }
		.cm-lg-phone { display: inline; }
	}
</style>
