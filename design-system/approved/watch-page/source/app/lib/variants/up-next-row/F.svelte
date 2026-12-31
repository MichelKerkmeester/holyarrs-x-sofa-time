<script lang="ts">
	// One show in the Up next list. The poster and the words stand on one side and
	// the actions on the other. The bar fills the space between them, so no row
	// has an empty middle. The row writes nothing itself: the page saves and answers.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import DropMenu from '#lib/mediafiles/DropMenu.svelte';
	import NextAction from '#lib/mediafiles/NextAction.svelte';
	import type { RowAct } from '#lib/mediafiles/next-action.ts';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import type { PlayEpisode, PlayTarget } from '#lib/mediafiles/plays.ts';
	import { progressPercent, rawEpisode, watchCode, type UpNextShow } from '#lib/mediafiles/watch-view.ts';

	let {
		show,
		canDownload = false,
		searching = false,
		ondownload,
		pending = false,
		ontick,
		ondrop,
		dropping = false,
		watchHref,
		onact
	}: {
		show: UpNextShow;
		canDownload?: boolean;
		searching?: boolean;
		ondownload?: (show: UpNextShow) => Promise<void> | void;
		pending?: boolean;
		ontick?: (show: UpNextShow, episodes: PlayEpisode[]) => void;
		ondrop?: (show: UpNextShow) => void;
		dropping?: boolean;
		/** The address of the show on the media server. */
		watchHref?: string;
		onact?: (show: UpNextShow, act: RowAct) => void;
	} = $props();

	const href = $derived(to(`/library/${show.title_id}`));
	const code = $derived(watchCode(show));
	const count = $derived(t('watch.hero.progress', { watched: show.watched, total: show.total }));
	const target = $derived<PlayTarget>({ kind: 'show', tmdb_id: show.tmdb_id, ref: show.ref });
	const raw = $derived(rawEpisode(show.next));
</script>

<article class="row" data-testid="up-next-row">
	<a class="pic" {href} tabindex="-1" aria-hidden="true">
		<Poster src={show.poster} name={show.name} />
	</a>
	<div class="main">
		<a class="name" {href}>{show.name}</a>
		<p class="episode"><b>{code}</b>{#if show.next.name}{' '}<span>{show.next.name}</span>{/if}</p>
		{#if show.again}<p class="again">{t('watch.again')}</p>{/if}
	</div>
	<div class="progress">
		<p class="facts"><span>{tn('watch.hero.episodesLeft', show.left)}</span><span>{t('watch.hero.ofTotal', { watched: show.watched, total: show.total })}</span></p>
		<ProgressBar value={progressPercent(show.watched, show.total)} label={count} size="sm" tone="neutral" />
	</div>
	<div class="end">
		<div class="lead"><NextAction {show} {canDownload} {searching} {ondownload} {watchHref} {onact} /></div>
		{#if ontick}
			<PlayTick
				kind="show"
				{target}
				season={raw.season}
				episode={raw.episode}
				displaySeason={show.next.season}
				displayEpisode={show.next.episode}
				name={show.name}
				pressed={false}
				{pending}
				ontick={(episodes) => ontick(show, episodes)}
			/>
		{/if}
		{#if ondrop}
			<DropMenu raised name={show.name} busy={dropping} ondrop={() => ondrop(show)} />
		{/if}
	</div>
</article>

<style>
	.row {
		display: grid;
		grid-template-columns: 3.5rem minmax(0, 1.35fr) minmax(8rem, 1fr) auto;
		grid-template-areas: 'pic main progress end';
		align-items: center;
		/* The first button has one width in every state, so all bars and buttons stand in line. */
		column-gap: 1rem;
		padding: .75rem 1rem;
		content-visibility: auto;
	}
	.pic { grid-area: pic; display: block; }
	.main { grid-area: main; min-width: 0; display: flex; flex-direction: column; gap: .25rem; }
	/* The tap area of the name reaches 44px on a phone without moving the lines apart. */
	.name {
		align-self: flex-start;
		max-width: 100%;
		padding-block: .75rem;
		margin-block: -.75rem;
		color: var(--text);
		font: var(--t-headline);
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.name:hover { text-decoration: underline; }
	.name:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
	.episode { color: var(--text-muted); font: var(--t-subhead); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.episode b { margin-inline-end: .25rem; color: var(--text); font-weight: 600; }
	.again { color: var(--text-muted); font: var(--t-footnote); }
	.progress { grid-area: progress; min-width: 0; display: flex; flex-direction: column; gap: .5rem; }
	.facts { display: flex; justify-content: space-between; gap: .75rem; color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.end { grid-area: end; display: flex; align-items: center; justify-content: flex-end; gap: .5rem; }
	.lead { display: grid; min-width: 9rem; }
	/* In a narrow list, as on a phone, the poster stands beside everything, with the actions on the last line. */
	@container (max-width: 40rem) {
		.row {
			grid-template-columns: 5rem minmax(0, 1fr);
			grid-template-areas: 'pic main' 'pic progress' 'pic end';
			grid-template-rows: auto auto 1fr;
			align-items: start;
			gap: .75rem;
		}
		/* There is room for a long name on two lines. */
		.name { white-space: normal; }
		.end { align-self: end; justify-content: flex-start; gap: .375rem; }
		/* The state leads, the two round buttons close the line. */
		.lead { margin-inline-end: auto; }
	}
</style>
