<!--
	The shell of the show panel. It reads the show of the newest show entry
	(the same reads the present panel makes), turns the answer into one
	PanelView and hands it to the variant the page asked for. A variant changes
	the form only; every fact, word and action comes from here.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { isAired, playTarget, targetPath, type PlayEpisode, type PlayTarget } from '#lib/mediafiles/plays.ts';
	import { episodeStateOf, loadPlays, markEpisode, playsNow, removeWatched, restoreWatched, seasonStateOf, undoCreated } from '#lib/mediafiles/plays.svelte.ts';
	import { nextEpisode, seasonTotals } from '#lib/mediafiles/history.ts';
	import { todayDay } from '#lib/mediafiles/month-picker.ts';
	import Now from './Now.svelte';
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import type { HistoryPanelProps, PanelView } from './types.ts';

	let { entry, onchanged, variant = '' }: HistoryPanelProps & { variant?: string } = $props();

	const variants = { now: Now, A, B, C, D, E } as const;
	const Part = $derived(variants[(variant || 'now') as keyof typeof variants] ?? Now);

	const target = $derived.by<PlayTarget>(() => playTarget('show', { tmdb: entry.tmdb_id }));
	const today = todayDay();
	const locale = $derived(appLocale());

	let meta = $state<{ name: string; poster: string | null; backdrop: string | null; seasons: { number: number; episode_count: number }[] } | null>(null);
	let episodes = $state<PlayEpisode[]>([]);
	let onServer = $state<Record<string, boolean>>({});
	let downloading = $state<Record<number, number>>({});
	let failed = $state(false);
	let openSeason = $state(0);

	onMount(async () => {
		try {
			const show = await api.get<{ name: string; poster: string | null; backdrop: string | null; seasons: { number: number; episode_count: number }[] }>(
				`/metadata/show/${encodeURIComponent(entry.tmdb_id)}`
			);
			meta = show;
			const lists = await Promise.all(
				show.seasons.slice(0, 4).map((s) => api.get<{ episodes?: { number: number; name?: string; air_day?: string }[] }>(`/metadata/show/${encodeURIComponent(entry.tmdb_id)}/seasons/${s.number}`))
			);
			episodes = lists.flatMap((l, i) =>
				(l.episodes ?? []).map((e) => ({ season: show.seasons[i].number, episode: e.number, name: e.name, air_day: e.air_day }))
			);
			await loadPlays(target);
			if (entry.title_id > 0) {
				const srv = await api.get<{ episodes?: { season: number; episode: number; slots?: { file_id?: number; state?: string }[] }[] }>(
					`/titles/${entry.title_id}/episodes`
				);
				for (const e of srv.episodes ?? []) {
					onServer[`${e.season}:${e.episode}`] = (e.slots ?? []).some((s) => s.file_id && s.state !== 'file_missing');
				}
			}
			const dl = await api.get<{ downloads?: { title_id?: number; progress?: number; episodes?: { season: number }[] }[] }>('/downloads/view');
			for (const row of dl.downloads ?? []) {
				if (row.title_id !== entry.title_id) continue;
				for (const s of new Set((row.episodes ?? []).map((e) => e.season))) downloading[s] = Math.round((row.progress ?? 0) * 100);
			}
		} catch {
			failed = true;
		}
	});

	const watched = (e: PlayEpisode) => !!episodeStateOf(target, e.season, e.episode)?.watched;
	const totals = $derived(seasonTotals(episodes, watched, today));
	const next = $derived(nextEpisode(episodes, watched, today));
	const seasonNumbers = $derived(meta?.seasons.map((s) => s.number) ?? []);
	const pct = $derived(totals.total ? Math.round((totals.watched / totals.total) * 100) : 0);

	// The season of the next episode stands open until the person picks one by
	// hand. While the plays are still reading, next points at the first aired
	// episode, so the effect follows it instead of latching the first value.
	let pickedSeason = $state(false);
	$effect(() => {
		if (next && !pickedSeason) openSeason = next.season;
	});

	const seasonEps = (s: number) => episodes.filter((e) => e.season === s && isAired(e.air_day, today)).sort((a, b) => a.episode - b.episode);

	// The server label of a season: downloading first, then not on server.
	function serverLabel(s: number): string {
		if (downloading[s] !== undefined) return t('mediafiles.history.panel.downloading', { percent: downloading[s] });
		const aired = seasonEps(s);
		if (aired.length && !aired.some((e) => onServer[`${e.season}:${e.episode}`])) return t('mediafiles.history.notOnServer');
		return '';
	}

	// The download link lists the aired seasons with no episode on the server
	// and no download under way, and opens the title page.
	const linkSeasons = $derived(
		seasonNumbers.filter((s) => {
			const aired = seasonEps(s);
			return aired.length > 0 && !aired.some((e) => onServer[`${e.season}:${e.episode}`]) && downloading[s] === undefined;
		})
	);
	const linkText = $derived(
		linkSeasons.length === 1
			? t('mediafiles.history.panel.downloadOne', { season: linkSeasons[0] })
			: linkSeasons.length > 1
				? t('mediafiles.history.panel.downloadRange', { from: linkSeasons[0], to: linkSeasons[linkSeasons.length - 1] })
				: ''
	);

	// The watched date of an episode row: Today, a short day this year, or
	// the day with its year.
	function watchedDate(e: PlayEpisode): string {
		const answer = playsNow.byKey[targetPath(target)];
		const row = answer?.episodes.find((r) => (r.tmdb_season ?? r.season) === e.season && (r.tmdb_episode ?? r.episode) === e.episode);
		const at = row?.last_watched_at;
		if (!at) return '';
		const day = at.slice(0, 10);
		if (day === today) return t('mediafiles.history.panel.todayShort');
		const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', timeZone: 'UTC' };
		if (day.slice(0, 4) !== today.slice(0, 4)) opts.year = 'numeric';
		return new Intl.DateTimeFormat(locale, opts).format(new Date(at));
	}

	// A tick in the panel saves through the plays helpers and offers Undo.
	async function ontick(on: boolean, chosen?: PlayEpisode[], e?: PlayEpisode): Promise<void> {
		const list = chosen ?? (e ? [e] : []);
		if (!list.length) return;
		try {
			if (on) {
				const ids = await markEpisode(target, list);
				const first = list[0];
				undoCreated(ids, t('mediafiles.plays.markedEpisode', { season: first.season, episode: first.episode }), target);
			} else {
				const removed = await removeWatched(target, list);
				toasts.push(t('mediafiles.plays.removedEpisode', { season: list[0].season, episode: list[0].episode }), 'ok', {
					action: {
						label: t('mediafiles.plays.undo'),
						run: () => void restoreWatched(removed).then(onchanged)
					}
				});
			}
			onchanged();
		} catch {
			toasts.push(t('mediafiles.plays.failed'), 'fail');
		}
	}

	async function markNext(): Promise<void> {
		if (!next) return;
		await ontick(true, [next], next);
	}

	// One view for every variant. The words are the present panel's words.
	const view = $derived.by<PanelView>(() => ({
		loading: !meta,
		name: meta?.name ?? '',
		poster: meta?.poster ?? null,
		backdrop: meta?.backdrop ?? null,
		watchedWord: t('mediafiles.history.panel.watched', { n: totals.watched, total: totals.total }),
		watched: totals.watched,
		total: totals.total,
		percent: pct,
		next: next
			? {
					season: next.season,
					episode: next.episode,
					word: t('mediafiles.history.panel.next', { season: next.season, episode: next.episode }),
					codeWord: t('mediafiles.history.episode', { season: next.season, episode: next.episode }),
					markWord: t('mediafiles.history.panel.mark', { season: next.season, episode: next.episode })
				}
			: null,
		nextUpWord: t('mediafiles.history.panel.nextUp'),
		seasons: seasonNumbers.map((s) => {
			const st = seasonTotals(episodes, watched, today, s);
			const open = openSeason === s;
			return {
				number: s,
				word: t('mediafiles.history.panel.season', { season: s }),
				countWord: t('mediafiles.history.panel.seasonCount', { n: st.watched, total: st.total }),
				watched: st.watched,
				total: st.total,
				fraction: st.total ? st.watched / st.total : 0,
				label: serverLabel(s),
				downloading: downloading[s] !== undefined,
				state: meta ? seasonStateOf(target, s, episodes, today) : null,
				open,
				episodes: open
					? seasonEps(s).map((e) => ({
							season: e.season,
							episode: e.episode,
							word: t('mediafiles.history.panel.episode', { episode: e.episode }),
							dateWord: watchedDate(e),
							isNext: !!next && e.season === next.season && e.episode === next.episode,
							watched: watched(e)
						}))
					: []
			};
		}),
		linkWord: linkText,
		linkHref: entry.title_id > 0 ? `/library/${entry.title_id}` : '',
		target,
		episodes,
		seasonEpisodes: seasonEps,
		watchedOf: watched,
		toggleSeason: (s: number) => {
			pickedSeason = true;
			openSeason = openSeason === s ? 0 : s;
		},
		markNext: () => void markNext(),
		ontick
	}));
</script>

{#if !failed}
	<Part {view} />
{/if}
