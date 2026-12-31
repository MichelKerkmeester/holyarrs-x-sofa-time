<script lang="ts">
	// The progress panel of a show page: the watched part and the server part
	// in one card with a divider between them. On desktop the card stands at
	// the top right of the hero art. TitlePage hands it to TitleHero as the
	// artOverlay snippet, which Billboard renders as a direct child of the
	// art section, so the card shares the billboard's own layer: it rises
	// with the hero while a popover is open and stays under the panels. On a
	// phone it stands in the action column above the buttons, full width.
	// With one part the card holds that part. With none there is no card.
	// The watched part reads the per-title plays of the stand-in store; the
	// server part reads the season facts of the Library title. The episode
	// list comes from the same read the season cards use.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { untrack } from 'svelte';
	import TitleWatchedProgress from '#lib/mediafiles/TitleWatchedProgress.svelte';
	import TitleServerProgress, { type ServerSeason } from './TitleServerProgress.svelte';
	import { titlePlays, loadTitlePlays } from '#lib/mediafiles/plays.svelte.ts';
	import { titleWatchedTotals, nextEpisode, type AiredEpisode } from '#lib/mediafiles/watched.ts';

	let {
		kind,
		tmdb,
		titleId,
		seasons = [],
		percent,
		phone = false
	}: {
		kind: string;
		tmdb: string;
		titleId?: number;
		seasons?: ServerSeason[];
		percent: (n: number) => number | null;
		phone?: boolean;
	} = $props();

	// The viewer's today, on their own clock.
	const today = $derived(new Date().toISOString().slice(0, 10));

	// The episode list of a show in the Library, the same read the season
	// cards use. A show outside it loads no list here; its metadata seasons
	// load per REQ-009 when the watched answer holds a play, which no picture
	// of this mockup draws.
	let episodes = $state<AiredEpisode[]>([]);
	$effect(() => {
		const id = titleId;
		episodes = [];
		if (kind !== 'show' || !id) return;
		let live = true;
		api
			.get<{ episodes?: AiredEpisode[] }>(`/titles/${id}/episodes?files=1`)
			.then((r) => live && (episodes = r.episodes ?? []))
			.catch(() => {});
		return () => (live = false);
	});

	$effect(() => {
		const k = kind;
		const key = tmdb;
		if (k !== 'show') return;
		untrack(() => void loadTitlePlays(k, key));
	});

	const entry = $derived(kind === 'show' ? titlePlays(kind, tmdb) : undefined);
	const plays = $derived(entry && entry !== 'loading' && entry !== 'error' ? entry.episodes : []);
	const totals = $derived(titleWatchedTotals(episodes, plays, today));
	const next = $derived(nextEpisode(episodes, plays, today));
	const watchedLoading = $derived(entry === 'loading' || entry === undefined);
	// The watched part shows when at least one episode is watched. The server
	// part shows for a show in the Library with aired episodes.
	const watchedShow = $derived(totals.seen > 0);
	const serverShow = $derived(!!titleId && seasons.some((s) => s.number > 0 && (s.aired ?? 0) > 0));
	const card = $derived(kind === 'show' && (watchedShow || serverShow || watchedLoading));
</script>

{#if card}
	<div class="tp-progress" class:phone data-testid="title-progress">
		{#if watchedShow || watchedLoading}
			<TitleWatchedProgress seen={totals.seen} aired={totals.aired} {next} loading={watchedLoading && !watchedShow} />
		{/if}
		{#if (watchedShow || watchedLoading) && serverShow}<div class="tp-div" role="separator"></div>{/if}
		{#if serverShow}
			<TitleServerProgress {seasons} {percent} />
		{/if}
	</div>
{/if}

<style>
	/* The card sits on the hero art, so it keeps the on-art tokens in both
	   themes. On desktop it stands at the art's top right corner, as a direct
	   child of the billboard section; the width follows the side cards of the
	   title page. On a phone it is a full-width block in the action column,
	   above the buttons. */
	.tp-progress {
		position: absolute;
		top: var(--s-4);
		right: var(--s-4);
		z-index: 5;
		width: 300px;
		max-width: calc(100% - var(--s-8));
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
		padding: var(--s-3) var(--s-4);
		border-radius: var(--r-card);
		background: var(--on-art-scrim);
		-webkit-backdrop-filter: blur(20px) saturate(160%);
		backdrop-filter: blur(20px) saturate(160%);
	}
	.tp-progress.phone { position: static; width: auto; flex: 1 1 100%; }
	.tp-div { height: var(--border-w); background: var(--on-art-ring); }
</style>
