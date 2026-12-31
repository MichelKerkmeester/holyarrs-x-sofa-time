<script lang="ts">
	import { appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import Plays from './Plays.svelte';
	import { dayCounts, dayParts } from './day-text.ts';
	import type { HistoryDayProps } from './types.ts';

	let { day, today, entries, posterOf, onchanged }: HistoryDayProps = $props();
	const parts = $derived(dayParts(day, today, appLocale()));
	const counts = $derived(dayCounts(entries));
</script>

<section class="day" class:current={day === today} data-testid="history-day" data-day={day}>
	<h2>
		<span class="date"><span>{parts.month}</span>{parts.day}</span>
		<span class="weekday">{parts.weekday}</span>
	</h2>
	<span class="counts">{counts}</span>
	<div class="list"><Plays layout="diary" {entries} {posterOf} {onchanged} /></div>
</section>

<style>
	.day {
		display: grid;
		grid-template-columns: var(--s-12) minmax(min-content, 1fr) fit-content(55%);
		column-gap: var(--s-3);
		margin-block-end: var(--s-4);
		align-items: baseline;
		overflow-wrap: anywhere;
	}
	h2 { display: contents; }
	.date {
		grid-row: 1 / 3;
		align-self: start;
		display: grid;
		text-align: center;
		font: var(--t-title2);
		font-variant-numeric: tabular-nums;
		padding-block: var(--s-1);
		border-radius: var(--r-btn);
		background: var(--surface-2);
	}
	.date span {
		text-transform: uppercase;
		font: var(--t-caption);
		color: var(--text-muted);
	}
	.current .date { background: var(--accent-soft); }
	.current .date span { color: var(--accent-text); }
	.weekday { font: var(--t-headline); }
	.counts {
		color: var(--text-muted);
		font: var(--t-footnote);
		text-align: end;
	}
	.list { grid-column: 2 / -1; }
	@media (min-width: 768px) {
		.day {
			grid-template-columns: calc(2 * var(--s-16)) minmax(0, 1fr);
			grid-template-rows: auto auto 1fr;
			column-gap: var(--s-5);
			row-gap: var(--s-1);
			text-align: center;
		}
		.date {
			grid-row: 1;
			justify-self: center;
			min-inline-size: var(--s-12);
		}
		.weekday, .counts { grid-column: 1; text-align: center; }
		.list {
			align-self: stretch;
			grid-row: 1 / 4;
			padding-inline-start: var(--s-5);
			border-inline-start: var(--border-w) solid var(--line);
			text-align: start;
		}
	}
</style>
