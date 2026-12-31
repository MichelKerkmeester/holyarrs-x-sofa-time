<script lang="ts">
	// Variant D: the month answers first. A headline names the busiest day with
	// its count, and under it a quiet grid of small cells carries the day number
	// with the play count on a coloured pill. No cell fills with red, so the
	// page stays calm and the eye reads the headline before the pattern.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { monthGrid, monthLabel, busiestDayLabel, type MonthDay } from '#lib/mediaservers/month.svelte.ts';
	import { weekdayHeads, cellLabel, nextFocus, focusDate } from './parts.ts';
	import type { ActivityMonthProps } from './types.ts';

	let { month, days, onday, onmonth }: ActivityMonthProps = $props();

	const today = new Date();
	const cells = $derived(monthGrid(month, days, today));
	const heads = weekdayHeads();

	// The busiest day of the month: most plays, the earliest date on a tie,
	// the same order the server summary uses.
	const busiest = $derived.by(() => {
		const list = [...days].sort((a: MonthDay, b: MonthDay) => b.plays - a.plays || a.date.localeCompare(b.date));
		return list.length && list[0].plays > 0 ? list[0] : null;
	});

	let focus = $state<string | null>(null);
	let root = $state<HTMLElement>();
	const tabDate = $derived(focus ?? (cells.find((c) => c.today && c.inMonth)?.date ?? cells.find((c) => c.inMonth)?.date ?? ''));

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
	{#if busiest}
		<div class="headline">
			<p class="label">{t('mediaservers.month.wrapped.busiestDay')}</p>
			<p class="line">
				<span class="big">{busiestDayLabel(busiest.date)}</span>
				<span class="sub">{tn('mediaservers.month.wrapped.busiestPlays', busiest.plays)}</span>
			</p>
		</div>
	{/if}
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
									class="cell"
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
									<span class="num">{cell.day}</span>
									{#if cell.plays > 0}<span class="pill lvl{cell.level}" aria-hidden="true">{cell.plays}</span>{/if}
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
		<span class="mark lvl0"></span>
		<span class="mark lvl1"></span>
		<span class="mark lvl2"></span>
		<span class="mark lvl3"></span>
		<span>{t('mediaservers.month.legendMore')}</span>
	</p>
</div>

<style>
	.wrap {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
	}
	.headline {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.label {
		font: var(--t-footnote);
		color: var(--text-muted);
		text-transform: uppercase;
		letter-spacing: var(--tracking-body);
	}
	.line {
		display: flex;
		align-items: baseline;
		gap: var(--s-3);
		flex-wrap: wrap;
	}
	.big {
		font: var(--t-title2);
		text-wrap-style: balance;
	}
	.sub {
		font: var(--t-callout);
		color: var(--text-muted);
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
	.cell {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--s-1);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-1);
		border-radius: var(--r-sm);
		background: transparent;
		color: var(--text);
		font: var(--t-footnote);
		text-align: center;
	}
	.cell:hover:not(.ahead) {
		background: var(--surface-2);
	}
	.cell:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.cell.today {
		box-shadow: inset 0 0 0 2px var(--text);
	}
	.cell.ahead {
		color: var(--text-muted);
		cursor: default;
	}
	.num {
		font-weight: 600;
	}
	.pill {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: var(--count-h);
		min-height: var(--count-h);
		padding: var(--count-pad);
		border-radius: var(--count-r);
		font: var(--count-font);
		background: var(--surface-3);
		color: var(--text);
	}
	.pill.lvl1,
	.mark.lvl1 {
		background: color-mix(in oklab, var(--accent) 30%, var(--surface-2));
	}
	.pill.lvl2,
	.mark.lvl2 {
		background: color-mix(in oklab, var(--accent) 55%, var(--surface-2));
	}
	.pill.lvl3,
	.mark.lvl3 {
		background: color-mix(in oklab, var(--accent) 85%, var(--surface-2));
		color: var(--on-accent);
	}
	.legend {
		display: flex;
		align-items: center;
		gap: var(--s-1);
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.mark {
		width: var(--count-h);
		height: var(--count-h);
		border-radius: var(--count-r);
		background: var(--surface-2);
	}
</style>
