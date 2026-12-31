<script lang="ts">
	// Variant B: the month as a diary. Days with plays stand as rows in a flat
	// list: the weekday and the day number at the start, a dot that carries the
	// strength of the day, and the play count as words at the end. Today wears
	// its own pill and stays even without plays. The days without plays fold
	// into one quiet line, so a phone does not scroll thirty rows. The eye
	// reads a log instead of a calendar.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { monthGrid, monthLabel } from '#lib/mediaservers/month.svelte.ts';
	import { shortDayLabel, cellLabel } from './parts.ts';
	import type { ActivityMonthProps } from './types.ts';

	let { month, days, onday }: ActivityMonthProps = $props();

	const today = new Date();
	const all = $derived(monthGrid(month, days, today).filter((c) => c.inMonth));
	// Days with plays stand as rows. Today stays even without plays, so its
	// pill shows. The rest folds into one quiet line under the list.
	const shown = $derived(all.filter((c) => c.plays > 0 || c.today));
	const rest = $derived(all.filter((c) => c.plays === 0 && !c.today).length);
</script>

<div class="wrap">
	<ul class="rows" aria-label={monthLabel(month)}>
		{#each shown as cell (cell.date)}
			<li>
				<button
					type="button"
					class="row"
					class:ahead={cell.ahead}
					data-date={cell.date}
					aria-label={cellLabel(cell, today)}
					aria-disabled={cell.ahead || undefined}
					onclick={() => !cell.ahead && onday?.(cell.date)}
				>
					<span class="dot lvl{cell.level}" aria-hidden="true"></span>
					<span class="when">{shortDayLabel(cell.date)}</span>
					{#if cell.today}<span class="pill">{t('mediaservers.month.today')}</span>{/if}
					{#if cell.plays > 0}<span class="count">{tn('mediaservers.month.day.plays', cell.plays)}</span>{/if}
				</button>
			</li>
		{/each}
	</ul>
	{#if rest > 0}
		<p class="quiet">{tn('mediaservers.month.variant.restDays', rest)}</p>
	{/if}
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
	.wrap {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	.rows {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.rows li + li {
		border-top: var(--border-w) solid var(--line);
	}
	.row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-2) var(--s-3);
		border-radius: var(--r-sm);
		background: transparent;
		color: var(--text);
		font: var(--t-callout);
		text-align: start;
	}
	@media (min-width: 768px) {
		/* A mouse does not need the phone target, so desktop rows stay dense. */
		.row {
			min-height: var(--s-8);
			padding: var(--s-1) var(--s-3);
		}
	}
	.row:hover:not(.ahead) {
		background: var(--surface-2);
	}
	.row:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.row.ahead {
		color: var(--text-muted);
		cursor: default;
	}
	.dot {
		flex: none;
		width: var(--s-2);
		height: var(--s-2);
		border-radius: 50%;
		background: var(--surface-3);
	}
	.dot.lvl1,
	.sq.lvl1 {
		background: color-mix(in oklab, var(--accent) 30%, var(--surface-2));
	}
	.dot.lvl2,
	.sq.lvl2 {
		background: color-mix(in oklab, var(--accent) 55%, var(--surface-2));
	}
	.dot.lvl3,
	.sq.lvl3 {
		background: color-mix(in oklab, var(--accent) 85%, var(--surface-2));
	}
	.ahead .dot {
		background: var(--surface-2);
	}
	.when {
		font-weight: 600;
	}
	.pill {
		padding: var(--pill-pad);
		min-height: var(--pill-h);
		display: inline-flex;
		align-items: center;
		border-radius: var(--pill-r);
		background: var(--accent-soft);
		color: var(--accent-text);
		font: var(--pill-font);
	}
	.count {
		margin-inline-start: auto;
	}
	.quiet {
		font: var(--t-footnote);
		color: var(--text-muted);
		padding-inline: var(--s-3);
	}
	.legend {
		display: flex;
		align-items: center;
		gap: var(--s-1);
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.sq {
		width: var(--s-2);
		height: var(--s-2);
		border-radius: 50%;
		background: var(--surface-3);
	}
</style>
