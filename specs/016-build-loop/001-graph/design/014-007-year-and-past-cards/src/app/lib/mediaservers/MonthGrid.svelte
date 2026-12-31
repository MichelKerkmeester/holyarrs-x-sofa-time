<script lang="ts">
	// The month as a grid of days, Monday first. A press on a day opens its plays.
	// The fill of a day shows how much was watched: none, one play, two, three or more.
	import { t, pluralKey, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { monthGrid, moveDay, dayLabel, monthLabel, todayKey, type MonthDay } from './month.svelte.ts';

	let {
		month,
		days,
		compact = false,
		onday,
		onmonth
	}: {
		month: string;
		days: MonthDay[];
		compact?: boolean;
		onday?: (date: string) => void;
		onmonth?: (delta: number) => void;
	} = $props();

	const today = new Date();
	const cells = $derived(monthGrid(month, days, today));
	const tk = todayKey(today);
	// One tab stop for the whole grid: the focused day, else today, else the first day.
	let focusDate = $state<string | null>(null);
	const tabDate = $derived(focusDate ?? (cells.some((c) => c.date === tk && c.inMonth) ? tk : (cells.find((c) => c.inMonth)?.date ?? '')));

	// Monday first heads, short weekday names in the app's language.
	const heads = $derived.by(() => {
		const monday = Date.UTC(2026, 10, 30);
		return Array.from({ length: 7 }, (_, i) =>
			new Intl.DateTimeFormat(appLocale(), { weekday: 'short', timeZone: 'UTC' }).format(new Date(monday + i * 86400000))
		);
	});

	function label(cell: (typeof cells)[number]): string {
		const date = dayLabel(cell.date);
		const base = cell.ahead
			? t('mediaservers.month.dayAhead', { date })
			: cell.plays > 0
				? t(pluralKey('mediaservers.month.dayPlays', cell.plays), { date, n: cell.plays })
				: t('mediaservers.month.dayEmpty', { date });
		return cell.today ? `${t('mediaservers.month.today')}, ${base}` : base;
	}

	function key(e: KeyboardEvent, cell: (typeof cells)[number]) {
		if (cell.ahead) return;
		const rtl = document.documentElement.dir === 'rtl';
		const next = moveDay(cell.date, e.key, rtl, today);
		if (!next) return;
		e.preventDefault();
		if (next.slice(0, 7) !== month) {
			onmonth?.(next.slice(0, 7) < month ? -1 : 1);
			return;
		}
		focusDate = next;
		const table = (e.currentTarget as HTMLElement | null)?.closest('table');
		queueMicrotask(() => {
			table?.querySelector<HTMLButtonElement>(`[data-date="${next}"]`)?.focus();
		});
	}
</script>

<div class="grid-wrap">
	<table role="grid" aria-label={monthLabel(month)} class:compact>
		<caption class="sr-only">{monthLabel(month)}</caption>
		<thead>
			<tr>
				{#each heads as h (h)}<th scope="col" aria-label={h}>{h}</th>{/each}
			</tr>
		</thead>
		<tbody>
			{#each Array.from({ length: cells.length / 7 }, (_, w) => w) as w (w)}
				<tr>
					{#each cells.slice(w * 7, w * 7 + 7) as cell (cell.date)}
						<td>
							{#if cell.inMonth}
								<button
									type="button"
									class="day lvl{cell.level}"
									class:today={cell.today}
									class:ahead={cell.ahead}
									data-date={cell.date}
									data-level={cell.level}
									aria-label={label(cell)}
									aria-disabled={cell.ahead || undefined}
									tabindex={cell.date === tabDate ? 0 : -1}
									onfocus={() => (focusDate = cell.date)}
									onclick={() => !cell.ahead && onday?.(cell.date)}
									onkeydown={(e) => key(e, cell)}
								>
									<span class="num">{cell.day}</span>
									{#if compact}
										<span class="dots" aria-hidden="true">
											{#each Array.from({ length: cell.level }, (_, i) => i) as i (i)}<span class="dot"></span>{/each}
										</span>
									{:else if cell.plays > 0}
										<span class="count" aria-hidden="true">{cell.plays}</span>
									{/if}
								</button>
							{/if}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
	<p class="legend" aria-hidden="true">
		<span>{t('mediaservers.month.legendLess')}</span>
		<span class="sq lvl0"></span>
		<span class="sq lvl1"></span>
		<span class="sq lvl2"></span>
		<span class="sq lvl3"></span>
		<span>{t('mediaservers.month.legendMore')}</span>
	</p>
</div>

<style>
	.grid-wrap {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	table {
		width: 100%;
		border-collapse: separate;
		border-spacing: var(--s-1);
		table-layout: fixed;
	}
	caption {
		text-align: start;
	}
	th {
		font: var(--t-footnote);
		color: var(--text-muted);
		font-weight: 500;
		padding-bottom: var(--s-1);
		text-align: center;
	}
	td {
		padding: 0;
	}
	.day {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: space-between;
		width: 100%;
		min-height: 44px;
		aspect-ratio: 1;
		padding: var(--s-1) var(--s-2);
		border-radius: var(--r-sm);
		background: var(--surface-2);
		color: var(--text);
		font: var(--t-footnote);
		text-align: start;
	}
	.day.lvl1 {
		background: color-mix(in oklab, var(--accent) 30%, var(--surface-2));
	}
	.day.lvl2 {
		background: color-mix(in oklab, var(--accent) 55%, var(--surface-2));
	}
	.day.lvl3 {
		background: color-mix(in oklab, var(--accent) 85%, var(--surface-2));
		color: var(--on-accent);
	}
	.day.today {
		box-shadow: inset 0 0 0 2px var(--text);
	}
	.day.ahead {
		background: color-mix(in oklab, var(--surface-2) 40%, transparent);
		color: var(--text-muted);
		cursor: default;
	}
	.num {
		font-weight: 600;
	}
	.count {
		align-self: flex-end;
		font-weight: 600;
	}
	.dots {
		display: flex;
		gap: var(--s-1);
		align-self: center;
	}
	.dot {
		width: var(--s-1);
		height: var(--s-1);
		border-radius: 50%;
		background: currentColor;
	}
	.legend {
		display: flex;
		align-items: center;
		gap: var(--s-1);
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.sq {
		width: var(--s-3);
		height: var(--s-3);
		border-radius: var(--r-sm);
		background: var(--surface-2);
	}
	.sq.lvl1 {
		background: color-mix(in oklab, var(--accent) 30%, var(--surface-2));
	}
	.sq.lvl2 {
		background: color-mix(in oklab, var(--accent) 55%, var(--surface-2));
	}
	.sq.lvl3 {
		background: color-mix(in oklab, var(--accent) 85%, var(--surface-2));
	}
	.compact .day {
		align-items: center;
		padding: var(--s-1);
	}
</style>
