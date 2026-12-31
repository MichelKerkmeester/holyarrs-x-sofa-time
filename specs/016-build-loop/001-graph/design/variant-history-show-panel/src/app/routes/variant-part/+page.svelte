<!--
	The variant showcase for the show panel. ?v=now shows the present panel,
	?v=A to ?v=E show one variant. The box with data-part holds the panel as
	people meet it beside the history, and under it the other states that
	matter, each with a small label above. Every view is built from the same
	specimen facts with the same rules as the shell, so all five variants show
	the same words, counts and dates.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { isAired, playTarget, targetPath, type PlayEpisode } from '#lib/mediafiles/plays.ts';
	import { playsNow } from '#lib/mediafiles/plays.svelte.ts';
	import { nextEpisode, seasonTotals } from '#lib/mediafiles/history.ts';
	import { todayDay } from '#lib/mediafiles/month-picker.ts';
	import type { PanelSeasonView, PanelView } from '#lib/variants/history-show-panel/types.ts';
	import Now from '#lib/variants/history-show-panel/Now.svelte';
	import A from '#lib/variants/history-show-panel/A.svelte';
	import B from '#lib/variants/history-show-panel/B.svelte';
	import C from '#lib/variants/history-show-panel/C.svelte';
	import D from '#lib/variants/history-show-panel/D.svelte';
	import E from '#lib/variants/history-show-panel/E.svelte';
	import { specs, type Spec } from './data.ts';

	const variants = { now: Now, A, B, C, D, E } as const;
	type VariantKey = keyof typeof variants;

	const v = $derived<VariantKey>((page.url.searchParams.get('v') ?? 'now') as VariantKey);
	const Part = $derived(variants[v] ?? Now);

	const today = todayDay();

	// The watched date of an episode row, the same rule as the shell.
	function dateWord(at: string): string {
		const day = at.slice(0, 10);
		if (day === today) return t('mediafiles.history.panel.todayShort');
		const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', timeZone: 'UTC' };
		if (day.slice(0, 4) !== today.slice(0, 4)) opts.year = 'numeric';
		return new Intl.DateTimeFormat(appLocale(), opts).format(new Date(at));
	}

	// One panel view from the specimen facts, with the shell's rules. The
	// shared plays state is seeded so the real season ticks draw their arcs.
	function makeView(spec: Spec): PanelView {
		const target = playTarget('show', { tmdb: spec.tmdb });
		const episodes: PlayEpisode[] = spec.seasons.flatMap((s) => s.episodes.map((e) => ({ season: s.number, episode: e.episode, air_day: e.air })));
		const at = new Map<string, string>();
		for (const s of spec.seasons) for (const e of s.episodes) if (e.at) at.set(`${s.number}:${e.episode}`, e.at);
		const watchedOf = (e: PlayEpisode) => at.has(`${e.season}:${e.episode}`);
		const seasonEpisodesOf = (n: number) => episodes.filter((e) => e.season === n && isAired(e.air_day, today)).sort((a, b) => a.episode - b.episode);
		const totals = seasonTotals(episodes, watchedOf, today);
		const next = nextEpisode(episodes, watchedOf, today);
		const percent = totals.total ? Math.round((totals.watched / totals.total) * 100) : 0;

		const key = targetPath(target);
		if (!playsNow.byKey[key]) {
			playsNow.byKey[key] = {
				in_library: true,
				title_id: spec.titleId,
				episodes: [...at.entries()].map(([k, iso], i) => {
					const [season, episode] = k.split(':').map(Number);
					return { season, episode, watched: true, source: 'own', synced: false, last_watched_at: iso, play_id: 700 + i, plays: [{ id: 700 + i, watched_at: iso }] };
				})
			};
		}

		const seasons: PanelSeasonView[] = spec.seasons.map((s) => {
			const aired = seasonEpisodesOf(s.number);
			const st = seasonTotals(episodes, watchedOf, today, s.number);
			const n = aired.filter(watchedOf).length;
			const state: PanelSeasonView['state'] = aired.length ? (n === 0 ? 'none' : n === aired.length ? 'all' : 'some') : null;
			const open = spec.open === s.number;
			return {
				number: s.number,
				word: t('mediafiles.history.panel.season', { season: s.number }),
				countWord: t('mediafiles.history.panel.seasonCount', { n: st.watched, total: st.total }),
				watched: st.watched,
				total: st.total,
				fraction: st.total ? st.watched / st.total : 0,
				label: s.down !== undefined ? t('mediafiles.history.panel.downloading', { percent: s.down }) : s.missing ? t('mediafiles.history.notOnServer') : '',
				downloading: s.down !== undefined,
				state,
				open,
				episodes: open
					? aired.map((e) => {
							const iso = at.get(`${e.season}:${e.episode}`);
							return {
								season: e.season,
								episode: e.episode,
								word: t('mediafiles.history.panel.episode', { episode: e.episode }),
								dateWord: iso ? dateWord(iso) : '',
								isNext: !!next && e.season === next.season && e.episode === next.episode,
								watched: watchedOf(e)
							};
						})
					: []
			};
		});

		return {
			loading: false,
			name: spec.name,
			poster: spec.poster,
			backdrop: spec.backdrop,
			watchedWord: t('mediafiles.history.panel.watched', { n: totals.watched, total: totals.total }),
			watched: totals.watched,
			total: totals.total,
			percent,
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
			seasons,
			linkWord: spec.link ? (spec.link.to ? t('mediafiles.history.panel.downloadRange', { from: spec.link.from, to: spec.link.to }) : t('mediafiles.history.panel.downloadOne', { season: spec.link.from })) : '',
			linkHref: spec.link && spec.titleId > 0 ? `/library/${spec.titleId}` : '',
			target,
			episodes,
			seasonEpisodes: seasonEpisodesOf,
			watchedOf,
			toggleSeason: () => {},
			markNext: () => {},
			ontick: async () => {}
		};
	}

	const base = makeView(specs.base);
	const stateItems = [
		{ key: 'done', label: t('mediafiles.variant.state.done'), view: makeView(specs.done) },
		{ key: 'longName', label: t('mediafiles.variant.state.longName'), view: makeView(specs.longName) },
		{ key: 'manySeasons', label: t('mediafiles.variant.state.manySeasons'), view: makeView(specs.manySeasons) },
		{ key: 'notOnServer', label: t('mediafiles.history.notOnServer'), view: makeView(specs.notOnServer) }
	];
</script>

<svelte:head><title>{t('mediafiles.variant.partTitle')} · HolyArrs</title></svelte:head>

<div class="hsp-page">
	<nav class="hsp-picker" aria-label={t('mediafiles.variant.pickLabel')}>
		{#each ['now', 'A', 'B', 'C', 'D', 'E'] as k (k)}
			<a href="?v={k}" class="hsp-pick" class:hsp-on={v === k} aria-current={v === k ? 'true' : undefined}>{t(`mediafiles.variant.${k}`)}</a>
		{/each}
	</nav>

	<div class="hsp-box" data-part>
		<p class="hsp-label">{t('mediafiles.variant.mainLabel')}</p>
		<Part view={base} />
		<p class="hsp-label hsp-states-label">{t('mediafiles.variant.statesLabel')}</p>
		{#each stateItems as item (item.key)}
			<div class="hsp-state">
				<p class="hsp-state-label">{item.label}</p>
				<Part view={item.view} />
			</div>
		{/each}
	</div>
</div>

<style>
	.hsp-page {
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
	}
	.hsp-picker {
		display: flex;
		gap: var(--s-2);
		flex-wrap: wrap;
	}
	.hsp-pick {
		display: inline-flex;
		align-items: center;
		min-block-size: var(--tap);
		padding: 0 var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-pill);
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
		text-decoration: none;
	}
	.hsp-pick.hsp-on {
		background: var(--text);
		color: var(--bg);
		border-color: var(--text);
	}
	.hsp-box {
		padding: var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-1);
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	/* On desktop the box is as wide as the show panel on the real page. */
	@media (min-width: 768px) {
		.hsp-box {
			inline-size: calc(360px + 2 * var(--s-4));
		}
	}
	.hsp-label {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: var(--t-title3-track);
	}
	.hsp-states-label {
		margin-block-start: var(--s-2);
	}
	.hsp-state {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.hsp-state-label {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
	}
</style>
