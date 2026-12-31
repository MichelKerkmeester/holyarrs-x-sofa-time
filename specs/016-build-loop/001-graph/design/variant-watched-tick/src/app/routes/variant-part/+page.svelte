<!--
	The variant showcase for the watched tick. ?v=now shows the present
	component, ?v=A to ?v=E show one variant. The box with data-part holds the
	component as people meet it: three episode rows with different titles and
	one season tick. Under them the other states that matter stand with a
	small label above each.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { playTarget, targetPath, type PlayEpisode, type PlayTarget } from '#lib/mediafiles/plays.ts';
	import { playsNow } from '#lib/mediafiles/plays.svelte.ts';
	import type { WatchedTickProps } from '#lib/variants/watched-tick/types.ts';
	import Now from '#lib/variants/watched-tick/Now.svelte';
	import A from '#lib/variants/watched-tick/A.svelte';
	import B from '#lib/variants/watched-tick/B.svelte';
	import C from '#lib/variants/watched-tick/C.svelte';
	import D from '#lib/variants/watched-tick/D.svelte';
	import E from '#lib/variants/watched-tick/E.svelte';
	import { movieSpecimen, rows, seasonSpecimen, type EpisodeSpecimen } from './data.ts';

	const variants = { now: Now, A, B, C, D, E } as const;
	type VariantKey = keyof typeof variants;

	const v = $derived<VariantKey>((page.url.searchParams.get('v') ?? 'now') as VariantKey);
	const Part = $derived(variants[v] ?? Now);

	// The season specimen reads real data: ten aired episodes, the first seven
	// watched. The plays state is set here so the season tick counts them.
	const target: PlayTarget = playTarget('show', { tmdb: seasonSpecimen.tmdb });
	const movieTarget: PlayTarget = playTarget('movie', { tmdb: movieSpecimen.tmdb });

	const seasonEpisodes: PlayEpisode[] = seasonSpecimen.airDays.map((air_day, i) => ({
		season: seasonSpecimen.season,
		episode: i + 1,
		air_day
	}));

	if (!playsNow.byKey[targetPath(target)]) {
		playsNow.byKey[targetPath(target)] = {
			in_library: true,
			title_id: 5,
			episodes: seasonEpisodes.slice(0, seasonSpecimen.watched).map((e, i) => ({
				season: e.season,
				episode: e.episode,
				watched: true,
				source: 'own',
				synced: false,
				last_watched_at: `2025-02-${String(1 + i).padStart(2, '0')}T20:30:00Z`,
				play_id: 410 + e.episode,
				plays: [{ id: 410 + e.episode, watched_at: `2025-02-${String(1 + i).padStart(2, '0')}T20:30:00Z` }]
			}))
		};
	}
	if (!playsNow.byKey[targetPath(movieTarget)]) {
		playsNow.byKey[targetPath(movieTarget)] = {
			in_library: true,
			title_id: 2,
			episodes: [{ season: 0, episode: 0, watched: true, source: 'own', synced: false, last_watched_at: '2026-12-28T11:20:00Z', play_id: 301, plays: [{ id: 301, watched_at: '2026-12-28T11:20:00Z' }] }]
		};
	}

	// A row tick is controlled: the row answers the press itself, so the
	// specimen needs no plays state of its own.
	function rowProps(spec: EpisodeSpecimen): WatchedTickProps {
		return {
			kind: 'show',
			target: playTarget('show', { tmdb: spec.tmdb }),
			season: spec.season,
			episode: spec.episode,
			episodes: [],
			name: spec.name,
			pressed: spec.pressed,
			inrow: true,
			ontick: () => {}
		};
	}

	const seasonProps: WatchedTickProps = {
		kind: 'show',
		target,
		season: seasonSpecimen.season,
		episodes: seasonEpisodes,
		seasonWord: t('mediafiles.history.panel.season', { season: seasonSpecimen.season }),
		name: seasonSpecimen.name,
		inrow: true
	};

	// The states under the main rows, at most six. The read only tick reads the
	// seeded plays state, so it shows the watched form without a press action.
	const stateItems = $derived<{ key: string; label: string; props: WatchedTickProps }[]>([
		{ key: 'off', label: t('mediafiles.variant.state.off'), props: { ...rowProps(rows[0]), episode: seasonSpecimen.next, pressed: false } },
		{ key: 'on', label: t('mediafiles.variant.state.on'), props: rowProps(rows[0]) },
		{ key: 'busy', label: t('mediafiles.variant.state.busy'), props: { ...rowProps(rows[0]), episode: seasonSpecimen.next, pressed: false, pending: true } },
		{
			key: 'readonly',
			label: t('mediafiles.variant.state.readonly'),
			props: { kind: 'show', target, season: seasonSpecimen.season, episode: rows[0].episode, episodes: seasonEpisodes, name: seasonSpecimen.name, readonly: true, inrow: true }
		},
		{ key: 'seasonSome', label: t('mediafiles.variant.state.seasonSome'), props: { ...seasonProps, watched: 'some' } },
		{
			key: 'movie',
			label: t('mediafiles.variant.state.movie'),
			props: { kind: 'movie', target: movieTarget, season: 0, episode: 0, name: movieSpecimen.name, pressed: true, inrow: true, ontick: () => {} }
		}
	]);
</script>

<svelte:head><title>{t('mediafiles.variant.partTitle')} · HolyArrs</title></svelte:head>

<div class="page">
	<nav class="picker" aria-label={t('mediafiles.variant.pickLabel')}>
		{#each ['now', 'A', 'B', 'C', 'D', 'E'] as k (k)}
			<a href="?v={k}" class="pick" class:on={v === k} aria-current={v === k ? 'true' : undefined}>{t(`mediafiles.variant.${k}`)}</a>
		{/each}
	</nav>

	<div class="box" data-part>
		<p class="label">{t('mediafiles.variant.listLabel')}</p>
		<div class="list">
			{#each rows as row (row.tmdb)}
				<div class="erow">
					<span class="rname">{row.name}</span>
					<span class="rcode">{t('mediafiles.variant.code', { season: row.season, episode: row.episode })}</span>
					<Part {...rowProps(row)} />
				</div>
			{/each}
		</div>
		<p class="label">{t('mediafiles.variant.singleLabel')}</p>
		<div class="erow">
			<span class="rname">{t('mediafiles.history.panel.season', { season: seasonSpecimen.season })}</span>
			<span class="rcode">{t('mediafiles.history.panel.seasonCount', { n: seasonSpecimen.watched, total: seasonSpecimen.airDays.length })}</span>
			<Part {...seasonProps} />
		</div>
		<p class="label states-label">{t('mediafiles.variant.statesLabel')}</p>
		<div class="states">
			{#each stateItems as item (item.key)}
				<div class="state">
					<p class="state-label">{item.label}</p>
					<div class="state-box">
						<Part {...item.props} />
					</div>
				</div>
			{/each}
		</div>
	</div>
</div>

<style>
	.page {
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
	}
	.picker {
		display: flex;
		gap: var(--s-2);
		flex-wrap: wrap;
	}
	.pick {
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
	.pick.on {
		background: var(--text);
		color: var(--bg);
		border-color: var(--text);
	}
	.box {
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
		.box {
			inline-size: 360px;
		}
	}
	.label {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: var(--t-title3-track);
	}
	.list {
		display: flex;
		flex-direction: column;
	}
	.erow {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-2) 0;
		border-bottom: var(--border-w) solid var(--line);
		position: relative;
	}
	.erow:last-child {
		border-bottom: 0;
	}
	.rname {
		flex: 1;
		min-inline-size: 0;
		font: var(--t-callout);
		font-weight: 600;
		color: var(--text);
	}
	.rcode {
		flex: none;
		color: var(--text-muted);
		font: var(--t-footnote);
		font-variant-numeric: tabular-nums;
	}
	.states-label {
		margin-block-start: var(--s-2);
	}
	.states {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: var(--s-3);
	}
	.state {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.state-label {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.state-box {
		padding: var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-btn);
		background: var(--surface-1);
		display: flex;
		align-items: center;
		min-block-size: var(--tap);
		position: relative;
	}
</style>
