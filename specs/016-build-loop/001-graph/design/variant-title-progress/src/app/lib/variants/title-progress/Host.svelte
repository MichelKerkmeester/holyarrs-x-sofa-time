<script lang="ts">
	// The host of the real title page. It keeps the present panel's props and
	// reads, so the page changes one import only. With no ?variant= (or
	// ?variant=now) it renders the present panel untouched; with ?variant=A to
	// E it derives the shared props from the same reads and renders that form.
	import { page } from '$app/state';
	import { untrack } from 'svelte';
	import { api } from '#lib/core/api.ts';
	import { titlePlays, loadTitlePlays } from '#lib/mediafiles/plays.svelte.ts';
	import { titleWatchedTotals, nextEpisode, isAired, type AiredEpisode } from '#lib/mediafiles/watched.ts';
	import TitleProgress from '../../discover/TitleProgress.svelte';
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import type { ProgressSeason, TitleProgressProps } from './types.ts';
	import { inLib } from './shared.ts';

	let {
		kind,
		tmdb,
		titleId,
		seasons = [],
		percent
	}: {
		kind: string;
		tmdb: string;
		titleId?: number;
		seasons?: ProgressSeason[];
		percent: (n: number) => number | null;
	} = $props();

	const picked = $derived(page.url.searchParams.get('variant') ?? 'now');
	const variant = $derived(picked === 'A' || picked === 'B' || picked === 'C' || picked === 'D' || picked === 'E' ? picked : 'now');

	// The viewer's today, on their own clock.
	const today = $derived(new Date().toISOString().slice(0, 10));

	// The same two reads the present panel makes, only while a variant is on.
	let episodes = $state<AiredEpisode[]>([]);
	$effect(() => {
		const id = titleId;
		episodes = [];
		if (variant === 'now' || kind !== 'show' || !id) return;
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
		if (variant === 'now' || k !== 'show') return;
		untrack(() => void loadTitlePlays(k, key));
	});

	const entry = $derived(variant === 'now' || kind !== 'show' ? undefined : titlePlays(kind, tmdb));
	const plays = $derived(entry && entry !== 'loading' && entry !== 'error' ? entry.episodes : []);
	const totals = $derived(titleWatchedTotals(episodes, plays, today));
	const next = $derived(nextEpisode(episodes, plays, today));
	const watchedLoading = $derived(entry === 'loading' || entry === undefined);
	const watchedShow = $derived(totals.seen > 0);
	const serverShow = $derived(!!titleId && seasons.some((s) => s.number > 0 && (s.aired ?? 0) > 0));

	// The shared props, derived with the same rules the present parts use.
	const props = $derived<TitleProgressProps>({
		watched: watchedShow
			? {
					seen: totals.seen,
					aired: totals.aired,
					next,
					seasons: groupEpisodes(episodes, plays, today)
				}
			: null,
		loading: watchedLoading && !watchedShow,
		server: serverShow ? serverProps(seasons, percent) : null
	});

	// Aired episodes per regular season with their watched marks, for the forms
	// that draw episodes.
	function groupEpisodes(list: AiredEpisode[], rows: { season: number; episode: number; watched: boolean }[], day: string) {
		const watched = new Set(rows.filter((p) => p.watched).map((p) => `${p.season}:${p.episode}`));
		const bySeason = new Map<number, { episode: number; watched: boolean }[]>();
		for (const e of list) {
			if (e.season <= 0 || !isAired(e, day)) continue;
			const cells = bySeason.get(e.season) ?? [];
			cells.push({ episode: e.episode, watched: watched.has(`${e.season}:${e.episode}`) });
			bySeason.set(e.season, cells);
		}
		return [...bySeason.entries()]
			.sort((a, b) => a[0] - b[0])
			.map(([number, cells]) => ({ number, episodes: cells.sort((a, b) => a.episode - b.episode) }));
	}

	function serverProps(list: ProgressSeason[], pct: (n: number) => number | null): NonNullable<TitleProgressProps['server']> {
		const regular = list.filter((s) => s.number > 0);
		const aired = regular.reduce((n, s) => n + (s.aired ?? 0), 0);
		const have = regular.reduce((n, s) => n + inLib(s), 0);
		const downloading = regular.filter((s) => (s.downloading ?? 0) > 0).sort((a, b) => a.number - b.number)[0];
		const p = downloading ? pct(downloading.number) : null;
		return {
			have,
			aired,
			seasons: list,
			downloading: downloading && p !== null ? { season: downloading.number, percent: p } : null
		};
	}
</script>

{#if variant === 'now'}
	<TitleProgress {kind} {tmdb} {titleId} {seasons} {percent} />
{:else if kind === 'show'}
	{#if variant === 'A'}<A {...props} />{:else if variant === 'B'}<B {...props} />{:else if variant === 'C'}<C {...props} />{:else if variant === 'D'}<D {...props} />{:else}<E {...props} />{/if}
{/if}
