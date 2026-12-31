<!--
	The show panel of the Watched history page, beside the list or below it in a narrow preview. It
	follows the show of the newest show entry of the month: art, the watched
	count, the next episode, one row per season with its tick and server
	label, the episodes of the open season with their ticks, the mark button
	and the download link to the title page. The variant prop picks the tick
	form; none keeps the present PlayTick and SeasonTick.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import PlayTick from './PlayTick.svelte';
	import SeasonTick from './SeasonTick.svelte';
	import Now from '#lib/variants/watched-tick/Now.svelte';
	import A from '#lib/variants/watched-tick/A.svelte';
	import B from '#lib/variants/watched-tick/B.svelte';
	import C from '#lib/variants/watched-tick/C.svelte';
	import D from '#lib/variants/watched-tick/D.svelte';
	import E from '#lib/variants/watched-tick/E.svelte';
	import { isAired, playTarget, targetPath, type HistoryEntryView, type PlayEpisode, type PlayTarget } from './plays.ts';
	import { episodeStateOf, loadPlays, markEpisode, playsNow, removeWatched, restoreWatched, undoCreated } from './plays.svelte.ts';
	import { nextEpisode, seasonTotals } from './history.ts';
	import { todayDay } from './month-picker.ts';

	let { entry, onchanged, variant = '' }: { entry: HistoryEntryView; onchanged: () => void; variant?: string } = $props();

	const variants = { now: Now, A, B, C, D, E } as const;
	const Tick = $derived(variants[(variant || 'now') as keyof typeof variants] ?? Now);
	const useVariant = $derived(variant !== '');

	const target = $derived.by<PlayTarget>(() => playTarget('show', { tmdb: entry.tmdb_id }));
	const today = todayDay();
	const locale = $derived(appLocale());

	let meta = $state<{ name: string; poster: string | null; backdrop: string | null; seasons: { number: number; episode_count: number }[] } | null>(null);
	let episodes = $state<PlayEpisode[]>([]);
	let onServer = $state<Record<string, boolean>>({});
	let downloading = $state<Record<number, number>>({});
	let failed = $state(false);
	let openSeason = $state(0);
	// The season of the next episode stands open until the person picks one by
	// hand. While the plays are still reading, next points at the first aired
	// episode, so the effect follows it instead of latching the first value.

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

	// The season of the next episode stands open when the panel opens.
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
</script>

{#if !failed}
	<aside class="panel" class:words={variant === 'C'} data-testid="history-panel" aria-busy={!meta}>
		{#if !meta}
			<Skeleton shape="wide" />
			<Skeleton lines={2} />
			<Skeleton shape="block" height="6px" />
			{#each Array(2) as _}<Skeleton shape="block" height="34px" />{/each}
			<Skeleton shape="block" height="220px" />
			<Skeleton shape="block" height="40px" />
		{:else}
		<div class="art">
			{#if meta.backdrop}<img class="back" src={meta.backdrop} alt="" />{/if}
			<div class="over">
				{#if meta.poster}<img class="poster" src={meta.poster} alt="" />{/if}
				<span class="name">{meta.name}</span>
			</div>
		</div>
		<div class="sum">
			<span class="big">{t('mediafiles.history.panel.watched', { n: totals.watched, total: totals.total })}</span>
			{#if next}<span class="next">{t('mediafiles.history.panel.next', { season: next.season, episode: next.episode })}</span>{/if}
		</div>
		<ProgressBar value={pct} label={t('mediafiles.history.panel.watched', { n: totals.watched, total: totals.total })} />
		{#each seasonNumbers as s (s)}
			{@const st = seasonTotals(episodes, watched, today, s)}
			<div class="season">
				<div class="season-row">
					<button type="button" class="expander" onclick={() => {
						pickedSeason = true;
						openSeason = openSeason === s ? 0 : s;
					}} aria-expanded={openSeason === s}>
						<span class="sname">{t('mediafiles.history.panel.season', { season: s })}</span>
						<span class="scount">{t('mediafiles.history.panel.seasonCount', { n: st.watched, total: st.total })}</span>
						{#if serverLabel(s)}<span class="slabel" class:down={downloading[s] !== undefined}>{serverLabel(s)}</span>{/if}
					</button>
					{#if useVariant}
						<Tick
							kind="show"
							{target}
							season={s}
							{episodes}
							seasonWord={t('mediafiles.history.panel.season', { season: s })}
							name={meta.name}
							poster={meta.poster}
							inrow
						/>
					{:else}
						<SeasonTick {target} season={s} {episodes} seasonWord={t('mediafiles.history.panel.season', { season: s })} name={meta.name} poster={meta.poster} />
					{/if}
				</div>
				{#if openSeason === s}
					<div class="eps">
						{#each seasonEps(s) as e (e.episode)}
							<div class="ep" class:next={next && e.season === next.season && e.episode === next.episode}>
								<span class="enum">{t('mediafiles.history.panel.episode', { episode: e.episode })}</span>
								<span class="edate">{watchedDate(e)}</span>
								{#if next && e.season === next.season && e.episode === next.episode}<span class="nextup">{t('mediafiles.history.panel.nextUp')}</span>{/if}
								{#if useVariant}
									<Tick
										kind="show"
										{target}
										season={e.season}
										episode={e.episode}
										name={meta.name}
										poster={meta.poster}
										episodes={seasonEps(s)}
										pressed={watched(e)}
										inrow
										ontick={(on, chosen) => void ontick(on, chosen, e)}
									/>
								{:else}
									<PlayTick
										kind="show"
										{target}
										season={e.season}
										episode={e.episode}
										name={meta.name}
										poster={meta.poster}
										episodes={seasonEps(s)}
										pressed={watched(e)}
										inrow
										ontick={(on, chosen) => void ontick(on, chosen, e)}
									/>
								{/if}
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/each}
		{#if next}
			<Button variant="primary" full onclick={markNext}>{t('mediafiles.history.panel.mark', { season: next.season, episode: next.episode })}</Button>
		{/if}
		{#if linkText && entry.title_id > 0}
			<a class="dl" href="/library/{entry.title_id}">{linkText}</a>
		{/if}
		{/if}
	</aside>
{/if}

<style>
	@media (max-width: 767px) {
		aside.panel {
			position: static;
			margin-block-start: var(--s-4);
			margin-inline: auto;
			inline-size: 100%;
		}
	}
	.panel {
		flex: none;
		inline-size: min(100%, 360px);
		container-type: inline-size;
		align-self: start;
		position: sticky;
		top: 20px;
		border: 1px solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		padding: 14px;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.art {
		position: relative;
		border-radius: var(--r-btn);
		overflow: hidden;
		aspect-ratio: 16 / 9;
		background: var(--surface-2);
	}
	.art .back {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.over {
		position: absolute;
		inset: auto 0 0 0;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 10px;
		background: linear-gradient(to top, var(--on-art-scrim), var(--on-art-scrim-none));
		color: var(--on-art);
	}
	.over .poster {
		width: 40px;
		aspect-ratio: 2 / 3;
		object-fit: cover;
		border-radius: var(--r-sm);
		display: block;
	}
	.over .name {
		font: var(--t-headline);
	}
	.sum {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 8px;
	}
	.big {
		font: var(--t-callout);
		color: var(--text-muted);
	}
	.next {
		font: var(--t-callout);
		font-weight: 600;
	}
	.season-row {
		display: flex;
		align-items: center;
		gap: 8px;
	}
	.expander {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: baseline;
		gap: 8px;
		padding: 8px 4px;
		border: 0;
		background: none;
		color: var(--text);
		font: var(--t-callout);
		text-align: start;
		cursor: pointer;
	}
	@container (max-width: 24rem) {
		.words .expander {
			flex-wrap: wrap;
			gap: var(--s-1) var(--s-2);
		}
		.words .slabel {
			flex-basis: 100%;
		}
		.words .scount {
			font: var(--t-footnote);
		}
	}
	@container (max-width: 19rem) {
		.expander {
			flex-wrap: wrap;
			gap: var(--s-1) var(--s-2);
		}
		.slabel { flex-basis: 100%; }
		.ep { flex-wrap: wrap; }
	}
	.sname {
		font-weight: 600;
	}
	.scount {
		color: var(--text-muted);
	}
	.slabel {
		margin-inline-start: auto;
		color: var(--text-faint);
		font: var(--t-footnote);
	}
	.slabel.down {
		color: var(--accent-text);
	}
	.eps {
		border: 1px solid var(--line);
		border-radius: var(--r-btn);
		overflow: hidden;
		margin: 4px 0 8px;
	}
	.ep {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 4px 10px;
		border-bottom: 1px solid var(--line);
		font: var(--t-callout);
	}
	.ep:last-child {
		border-bottom: 0;
	}
	.ep.next {
		background: var(--surface-2);
	}
	.enum {
		flex: 1;
		min-width: 0;
	}
	.edate {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.nextup {
		flex: none;
		display: inline-flex;
		align-items: center;
		background: var(--accent-soft);
		color: var(--accent-text);
		height: var(--tag-h);
		padding: var(--tag-pad);
		border-radius: var(--tag-r);
		font: var(--tag-font);
	}
	.dl {
		text-align: center;
		color: var(--accent-text);
		font: var(--t-callout);
		text-decoration: none;
	}
</style>
