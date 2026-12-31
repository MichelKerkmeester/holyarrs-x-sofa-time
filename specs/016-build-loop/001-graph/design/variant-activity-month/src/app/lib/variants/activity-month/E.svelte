<script lang="ts">
	// Variant E: the month as roomy day cards. Each week row holds seven cards;
	// a card stacks the day number, the play count as words and the kinds of
	// the day with their counts, and a thin bar at its start edge carries the
	// strength of the day instead of a red fill. The eye reads words per day.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import { monthGrid, monthLabel } from '#lib/mediaservers/month.svelte.ts';
	import { weekdayHeads, cellLabel, nextFocus, focusDate } from './parts.ts';
	import type { ActivityMonthProps } from './types.ts';

	let { month, days, onday, onmonth }: ActivityMonthProps = $props();

	const today = new Date();
	const cells = $derived(monthGrid(month, days, today));
	const heads = weekdayHeads();

	// The kinds of a day, each with its count. The split only shows when both
	// kinds are present, so no count stands twice next to the day's total.
	const byDate = $derived(new Map(days.map((d) => [d.date, d])));
	function kinds(date: string): { icon: 'tv' | 'film'; n: number }[] {
		const d = byDate.get(date);
		if (!d) return [];
		const out: { icon: 'tv' | 'film'; n: number }[] = [];
		if (d.episodes > 0) out.push({ icon: 'tv', n: d.episodes });
		if (d.movies > 0) out.push({ icon: 'film', n: d.movies });
		return out.length > 1 ? out : [];
	}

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
									class="card lvl{cell.level}"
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
									<span class="edge" aria-hidden="true"></span>
									<span class="num">{cell.day}</span>
									{#if cell.plays > 0}
										<span class="plays">
											<span class="wide">{tn('mediaservers.month.day.plays', cell.plays)}</span>
											<span class="narrow">{cell.plays}</span>
										</span>
										<span class="kinds" aria-hidden="true">
											{#each kinds(cell.date) as k (k.icon)}
												<span class="kind"><Icon name={k.icon} size={12} />{k.n}</span>
											{/each}
										</span>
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
	.card {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--s-1);
		width: 100%;
		height: 100%;
		min-height: var(--tap);
		padding: var(--s-1);
		padding-inline-start: calc(var(--s-1) + var(--s-1));
		border-radius: var(--r-sm);
		background: var(--surface-2);
		color: var(--text);
		text-align: start;
		overflow: hidden;
	}
	.card:hover:not(.ahead) {
		background: var(--surface-3);
	}
	.card:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.card.today {
		box-shadow: inset 0 0 0 2px var(--text);
	}
	.card.ahead {
		background: color-mix(in oklab, var(--surface-2) 40%, transparent);
		color: var(--text-muted);
		cursor: default;
	}
	.edge {
		position: absolute;
		inset-block: 0;
		inset-inline-start: 0;
		width: var(--s-1);
		background: transparent;
	}
	.card.lvl1 .edge,
	.mark.lvl1 {
		background: color-mix(in oklab, var(--accent) 30%, var(--surface-2));
	}
	.card.lvl2 .edge,
	.mark.lvl2 {
		background: color-mix(in oklab, var(--accent) 55%, var(--surface-2));
	}
	.card.lvl3 .edge,
	.mark.lvl3 {
		background: color-mix(in oklab, var(--accent) 85%, var(--surface-2));
	}
	.num {
		font: var(--t-title3);
		font-weight: 600;
	}
	.plays {
		font: var(--t-footnote);
		font-weight: 600;
	}
	/* A phone cell is too narrow for the word, so it keeps the bare count,
	   like the present grid keeps dots on the phone. */
	.narrow {
		display: none;
	}
	@media (max-width: 767px) {
		.wide {
			display: none;
		}
		.narrow {
			display: inline;
		}
	}
	.kinds {
		display: flex;
		flex-wrap: wrap;
		gap: var(--s-1) var(--s-2);
		color: var(--text-muted);
	}
	.kind {
		display: inline-flex;
		align-items: center;
		gap: var(--s-1);
		font: var(--t-footnote);
	}
	.legend {
		display: flex;
		align-items: center;
		gap: var(--s-1);
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.mark {
		width: var(--s-1);
		height: var(--s-4);
		border-radius: var(--r-sm);
		background: var(--surface-2);
	}
</style>
