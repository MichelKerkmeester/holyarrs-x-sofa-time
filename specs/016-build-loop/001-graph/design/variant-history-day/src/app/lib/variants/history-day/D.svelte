<script lang="ts">
	import { appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import Plays from './Plays.svelte';
	import { dayCounts, dayHeading } from './day-text.ts';
	import type { HistoryDayProps } from './types.ts';

	let { day, today, entries, posterOf, onchanged }: HistoryDayProps = $props();
	const heading = $derived(dayHeading(day, today, appLocale()));
	const counts = $derived(dayCounts(entries));
</script>

<section class="day" class:current={day === today} data-testid="history-day" data-day={day}>
	<header>
		<h2>{heading}</h2>
		<span>{counts}</span>
	</header>
	<Plays layout="timeline" {entries} {posterOf} {onchanged} />
</section>

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--s-1) var(--s-2);
	}
	h2 {
		margin: 0;
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	header span {
		color: var(--text-muted);
		font: var(--t-subhead);
	}

	.day {
		position: relative;
		padding-inline-start: var(--s-6);
		padding-block-end: var(--s-4);
		margin-block-end: 0;
	}
	.day::before, .day::after {
		content: '';
		position: absolute;
	}
	.day::before {
		inset-block: var(--s-6) 0;
		inset-inline-start: var(--s-2);
		border-inline-start: var(--border-w) solid var(--line-strong);
	}
	.day::after {
		inset-block-start: var(--s-2);
		inset-inline-start: var(--s-1);
		inline-size: var(--s-2);
		block-size: var(--s-2);
		border-radius: var(--r-pill);
		background: var(--text-muted);
	}
	.current::after {
		background: var(--accent);
		box-shadow: 0 0 0 var(--s-1) var(--accent-soft);
	}
	header { margin-block-end: var(--s-1); }
	header span {
		background: var(--surface-2);
		border-radius: var(--r-pill);
		padding: var(--s-1) var(--s-2);
		font: var(--t-footnote);
	}
</style>
