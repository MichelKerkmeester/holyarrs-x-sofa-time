<script lang="ts">
	// Variant A: the month as a bar chart. Each week row holds seven days, and
	// every day with plays draws one bar whose height is its play count, with
	// the count written on top of the bar. The calendar shape stays, so the
	// weekday heads and the arrow keys work as they do today. The eye reads the
	// rhythm of the month in heights instead of red fills.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { monthGrid, monthLabel, type MonthDay } from '#lib/mediaservers/month.svelte.ts';
	import { weekdayHeads, cellLabel, nextFocus, focusDate } from './parts.ts';
	import type { ActivityMonthProps } from './types.ts';

	let { month, days, onday, onmonth }: ActivityMonthProps = $props();

	const today = new Date();
	const cells = $derived(monthGrid(month, days, today));
	const heads = weekdayHeads();
	const max = $derived(Math.max(1, ...days.map((d: MonthDay) => d.plays)));

	// One tab stop for the whole grid: the focused day, else today, else the first day.
	let focus = $state<string | null>(null);
	let root = $state<HTMLElement>();
	const tabDate = $derived(focus ?? (cells.find((c) => c.today && c.inMonth)?.date ?? cells.find((c) => c.inMonth)?.date ?? ''));

	// The bar keeps room above it for the count, so the tallest bar stays under the count.
	const height = (plays: number): string => `${Math.max(10, Math.round((plays / max) * 70))}%`;

	function key(e: KeyboardEvent, cell: (typeof cells)[number]) {
		const move = nextFocus(cell, e.key, month, today);
		if (!move) return;
		e.preventDefault();
		if ('monthDelta' in move) {
			onmonth?.(move.monthDelta);
			return;
		}
		focus = move.date;
		focusDate(root ?? null, move.date);
	}
</script>

<div class="wrap" bind:this={root}>
	<table role="grid" aria-label={monthLabel(month)}>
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
									class="day"
									class:today={cell.today}
									class:ahead={cell.ahead}
									data-date={cell.date}
									aria-label={cellLabel(cell, today)}
									aria-disabled={cell.ahead || undefined}
									tabindex={cell.date === tabDate ? 0 : -1}
									onfocus={() => (focus = cell.date)}
									onclick={() => !cell.ahead && onday?.(cell.date)}
									onkeydown={(e) => key(e, cell)}
								>
									<span class="chart" aria-hidden="true">
										{#if cell.plays > 0}
											<span class="count">{cell.plays}</span>
											<span class="bar" style="height: {height(cell.plays)}"></span>
										{/if}
									</span>
									<span class="num">{cell.day}</span>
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
		<span class="marks">
			<span class="mark m1"></span>
			<span class="mark m2"></span>
			<span class="mark m3"></span>
		</span>
		<span>{t('mediaservers.month.legendMore')}</span>
	</p>
</div>

<style>
	.wrap {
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
		display: flex;
		flex-direction: column;
		align-items: stretch;
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-1);
		border-radius: var(--r-sm);
		background: transparent;
		color: var(--text);
		font: var(--t-footnote);
		text-align: center;
	}
	.day:hover:not(.ahead) {
		background: var(--surface-2);
	}
	.day:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.day.today {
		box-shadow: inset 0 0 0 2px var(--text);
	}
	.day.ahead {
		color: var(--text-muted);
		cursor: default;
	}
	.chart {
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		align-items: center;
		height: calc(var(--s-16) + var(--s-8));
		border-bottom: var(--border-w) solid var(--line);
	}
	.count {
		font-weight: 600;
		line-height: 1.2;
	}
	.bar {
		width: var(--s-4);
		min-height: var(--s-1);
		background: var(--accent);
		border-start-start-radius: var(--r-sm);
		border-start-end-radius: var(--r-sm);
	}
	.num {
		padding-top: var(--s-1);
		font-weight: 600;
	}
	.ahead .num {
		font-weight: 500;
	}
	.legend {
		display: flex;
		align-items: flex-end;
		gap: var(--s-1);
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.marks {
		display: inline-flex;
		align-items: flex-end;
		gap: var(--s-1);
		padding-inline: var(--s-1);
	}
	.mark {
		width: var(--s-2);
		background: var(--accent);
		border-start-start-radius: var(--r-sm);
		border-start-end-radius: var(--r-sm);
	}
	.m1 {
		height: var(--s-2);
	}
	.m2 {
		height: var(--s-3);
	}
	.m3 {
		height: var(--s-4);
	}
</style>
