<script lang="ts">
	import { appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import Plays from './Plays.svelte';
	import { dayCounts, dayHeading } from './day-text.ts';
	import type { HistoryDayProps } from './types.ts';

	let { day, today, entries, posterOf, onchanged }: HistoryDayProps = $props();
	const heading = $derived(dayHeading(day, today, appLocale()));
	const counts = $derived(dayCounts(entries));
</script>

<section class="day" data-testid="history-day" data-day={day}>
	<header>
		<h2>{heading}</h2>
		<span>{counts}</span>
	</header>
	<Plays layout="card" {entries} {posterOf} {onchanged} />
</section>

<style>
	.day { margin-block-end: var(--s-4); }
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
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		overflow: hidden;
	}
	header {
		padding: var(--s-2) var(--s-3);
		background: var(--surface-2);
	}
</style>
