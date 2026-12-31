<!--
	One day group of the Watched history page: the heading with the weekday
	and the date, the counts of the day and one row per entry.
-->
<script lang="ts">
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import HistoryEntry from './HistoryEntry.svelte';
	import type { HistoryEntryView } from './plays.ts';

	let {
		day,
		today,
		entries,
		posterOf,
		onchanged
	}: {
		day: string;
		today: string;
		entries: HistoryEntryView[];
		posterOf: (e: HistoryEntryView) => string;
		onchanged: () => void;
	} = $props();

	const locale = $derived(appLocale());

	// "28 Dec" for the date part, the weekday before it.
	const datePart = $derived(
		new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`))
	);
	const heading = $derived(
		day === today
			? t('mediafiles.history.today', { date: datePart })
			: t('mediafiles.history.dayOther', {
					weekday: new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`)),
					date: datePart
				})
	);
	const episodes = $derived(entries.filter((e) => e.kind === 'show').length);
	const movies = $derived(entries.length - episodes);
	const counts = $derived(
		[episodes ? t(episodes === 1 ? 'mediafiles.history.episodesOne' : 'mediafiles.history.episodesOther', { n: episodes }) : '', movies ? t(movies === 1 ? 'mediafiles.history.moviesOne' : 'mediafiles.history.moviesOther', { n: movies }) : '']
			.filter(Boolean)
			.join(', ')
	);
</script>

<section class="day" data-testid="history-day" data-day={day}>
	<header>
		<h2>{heading}</h2>
		<span class="counts">{counts}</span>
	</header>
	{#each entries as entry (entry.id ?? `${entry.kind}:${entry.tmdb_id}:${entry.season}:${entry.episode}:${entry.watched_at}`)}
		<HistoryEntry {entry} poster={posterOf(entry)} {onchanged} />
	{/each}
</section>

<style>
	.day {
		margin-bottom: 20px;
	}
	header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		padding: 0 4px 6px;
	}
	h2 {
		margin: 0;
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.counts {
		flex: none;
		color: var(--text-muted);
		font: var(--t-callout);
	}
</style>
