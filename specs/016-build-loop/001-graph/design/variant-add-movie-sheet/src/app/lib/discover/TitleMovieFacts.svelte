<script lang="ts">
	// The release facts of a movie that is not out on digital or disc yet: the
	// In cinemas now card while it is in cinemas, and the card with its dates.
	// A movie out on digital or disc shows no card. The Watched row fills when
	// the title has a play (phase 006); the Your lists row comes with phase 008.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import type { LookupMovie } from '#lib/core/types.ts';

	let {
		movie,
		now,
		onArt = false,
		watchedAt = null,
		listNames = null
	}: {
		movie: LookupMovie;
		now: number;
		/** On the hero art: the on-art tokens keep the card readable in both themes. */
		onArt?: boolean;
		/** The newest watched day of the title, when it has a play. */
		watchedAt?: string | null;
		/** The counted list names, or an empty list for None. */
		listNames?: string[] | null;
	} = $props();

	const at = (v?: string | null) => (v ? Date.parse(v) : NaN);
	// Out on digital or disc: a home date has passed, so no card shows.
	const homeDates = $derived([movie.digital_date, movie.physical_date].filter((d): d is string => typeof d === 'string' && !!d));
	const out = $derived(homeDates.some((d) => at(d) <= now));
	// The next home date still to come, for the Digital or disc row.
	const nextHome = $derived(homeDates.filter((d) => at(d) > now).sort()[0]);
	// In cinemas now: the cinema date has passed and no home date has.
	const cinema = $derived(at(movie.cinema_date));
	const inCinemas = $derived(!out && Number.isFinite(cinema) && cinema <= now);
</script>

{#if !out}
	<div class="mv-facts" class:on-art={onArt} data-testid="movie-facts">
		{#if inCinemas}
			<section class="mv-card">
				<h3 class="mv-now"><span class="mv-dot" aria-hidden="true"></span>{t('discover.movieFacts.inCinemasNow')}</h3>
				<p class="mv-text">{t('discover.movieFacts.notOutYet')}</p>
			</section>
		{/if}
		<section class="mv-card">
			<dl class="mv-rows">
				{#if Number.isFinite(cinema)}<div><dt>{t('discover.movieFacts.inCinemas')}</dt><dd>{date(movie.cinema_date)}</dd></div>{/if}
				<div><dt>{t('discover.movieFacts.digitalOrDisc')}</dt><dd>{nextHome ? date(nextHome) : t('discover.movieFacts.noDateYet')}</dd></div>
				{#if watchedAt}<div><dt>{t('discover.titleWatched.watched')}</dt><dd>{date(watchedAt)}</dd></div>{/if}
				{#if listNames}<div><dt>{t('discover.titleMovieFacts.yourLists')}</dt><dd>{listNames.length ? listNames.join(', ') : t('discover.titleMovieFacts.none')}</dd></div>{/if}
			</dl>
		</section>
	</div>
{/if}

<style>
	.mv-facts { display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; }
	.mv-card { padding: var(--s-3) var(--s-4); border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-1); }
	.mv-now { display: flex; align-items: center; gap: var(--s-2); margin: 0 0 var(--s-2); color: var(--text); font: 700 15px/20px var(--font-ui); }
	.mv-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--accent-fill); }
	.mv-text { margin: 0; color: var(--text-muted); font: var(--t-callout); }
	.mv-rows { display: grid; margin: 0; }
	.mv-rows div { display: flex; justify-content: space-between; gap: var(--s-3); padding: var(--s-2) 0; border-top: 1px solid var(--line); font: var(--t-callout); }
	.mv-rows div:first-child { padding-top: 0; border-top: 0; }
	.mv-rows div:last-child { padding-bottom: 0; }
	.mv-rows dt { color: var(--text-muted); }
	.mv-rows dd { margin: 0; color: var(--text); font-variant-numeric: tabular-nums; text-align: end; }
	/* On the hero art the card keeps the on-art tokens, in both themes. */
	.on-art .mv-card { background: var(--on-art-scrim-mid); border-color: var(--on-art-ring); }
	.on-art .mv-now { color: var(--on-art); }
	.on-art .mv-text { color: var(--on-art-soft); }
	.on-art .mv-rows div { border-top-color: var(--on-art-ring); }
	.on-art .mv-rows dt { color: var(--on-art-muted); }
	.on-art .mv-rows dd { color: var(--on-art); }
</style>
