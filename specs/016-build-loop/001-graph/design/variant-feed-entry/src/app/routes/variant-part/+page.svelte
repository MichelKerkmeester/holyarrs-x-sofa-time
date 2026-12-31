<script lang="ts">
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Picker from '#lib/variants/feed-entry/Picker.svelte';
	import type { FeedEntryProps } from '#lib/variants/feed-entry/types.ts';

	// The poster tile variant lays its entries in a grid, the other variants in one column.
	const key = $derived(page.url.searchParams.get('v') ?? 'now');

	const IMG = 'http://127.0.0.1:23799/images/w500';

	const NIGHTOWL = { handle: 'nightowl', display_name: 'Night Owl', avatar_url: '' };
	const RIVER = { handle: 'river', display_name: 'River', avatar_url: '' };
	const ADA = { handle: 'ada', display_name: 'Ada', avatar_url: '' };

	const ep = (season: number, from: number, to: number) =>
		Array.from({ length: to - from + 1 }, (_, i) => ({ season, episode: from + i }));

	// Three entries as they meet in the feed list.
	const severance: FeedEntryProps = {
		id: '1', person: NIGHTOWL, kind: 'show', tmdb_id: '800001', name: 'Severance',
		poster_path: `${IMG}/s95396-p.jpg`, watched_day: '2026-12-27',
		episodes: ep(2, 1, 3), episode_count: 3
	};
	const bladeRunner: FeedEntryProps = {
		id: '2', person: ADA, kind: 'movie', tmdb_id: '900011', name: 'Blade Runner 2049',
		poster_path: `${IMG}/m335984-p.jpg`, watched_day: '2026-12-26',
		episodes: [], episode_count: 0
	};
	const dune: FeedEntryProps = {
		id: '3', person: RIVER, kind: 'movie', tmdb_id: '900016', name: 'Dune',
		poster_path: `${IMG}/m438631-p.jpg`, watched_day: '2026-12-26',
		episodes: [], episode_count: 0
	};

	// One entry on its own.
	const arrival: FeedEntryProps = {
		id: '4', person: NIGHTOWL, kind: 'movie', tmdb_id: '900004', name: 'Arrival',
		poster_path: `${IMG}/m329865-p.jpg`, watched_day: '2026-12-25',
		episodes: [], episode_count: 0
	};

	// State entries.
	const oneEpisode: FeedEntryProps = {
		id: '5', person: RIVER, kind: 'show', tmdb_id: '800008', name: 'The Last of Us',
		poster_path: `${IMG}/s100088-p.jpg`, watched_day: '2026-12-27',
		episodes: ep(1, 1, 1), episode_count: 1
	};
	const manyEpisodes: FeedEntryProps = {
		id: '6', person: RIVER, kind: 'show', tmdb_id: '800008', name: 'The Last of Us',
		poster_path: `${IMG}/s100088-p.jpg`, watched_day: '2026-12-27',
		episodes: ep(1, 1, 5), episode_count: 5
	};
	const longTitle: FeedEntryProps = {
		id: '7', person: ADA, kind: 'movie', tmdb_id: '900099', name: t('profiles.variants.longTitleText'),
		poster_path: `${IMG}/m335984-p.jpg`, watched_day: '2026-12-26',
		episodes: [], episode_count: 0
	};
	const longName: FeedEntryProps = {
		id: '8', person: { handle: 'alexm', display_name: t('profiles.variants.longNameText'), avatar_url: '' },
		kind: 'movie', tmdb_id: '900016', name: 'Dune',
		poster_path: `${IMG}/m438631-p.jpg`, watched_day: '2026-12-26',
		episodes: [], episode_count: 0
	};
</script>

<div class="vp-page">
	<div class="vp-box" data-part>
		<div class="vp-section">
			<p class="vp-label">{t('profiles.variants.listPart')}</p>
			<div class="vp-list" class:tile-grid={key === 'D'}>
				<Picker {...severance} />
				<Picker {...bladeRunner} />
				<Picker {...dune} />
			</div>
		</div>
		<div class="vp-section">
			<p class="vp-label">{t('profiles.variants.singlePart')}</p>
			<div class="vp-list" class:tile-grid={key === 'D'}>
				<Picker {...arrival} />
			</div>
		</div>
	</div>

	<div class="vp-states">
		<div class="vp-state">
			<p class="vp-label">{t('profiles.variants.movie')}</p>
			<Picker {...bladeRunner} />
		</div>
		<div class="vp-state">
			<p class="vp-label">{t('profiles.variants.oneEpisode')}</p>
			<Picker {...oneEpisode} />
		</div>
		<div class="vp-state">
			<p class="vp-label">{t('profiles.variants.manyEpisodes')}</p>
			<Picker {...manyEpisodes} />
		</div>
		<div class="vp-state">
			<p class="vp-label">{t('profiles.variants.longTitle')}</p>
			<Picker {...longTitle} />
		</div>
		<div class="vp-state">
			<p class="vp-label">{t('profiles.variants.longName')}</p>
			<Picker {...longName} />
		</div>
	</div>
</div>

<style>
	.vp-page { display: flex; flex-direction: column; gap: var(--s-6); padding: var(--s-4); max-width: 720px; }
	.vp-box { display: flex; flex-direction: column; gap: var(--s-6); padding: var(--s-4); background: var(--bg); border-radius: var(--r-panel); box-shadow: 0 0 0 1px var(--line); }
	.vp-section { display: flex; flex-direction: column; gap: var(--s-3); }
	.vp-label { font: var(--t-footnote); font-weight: 600; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.04em; }
	.vp-list { display: flex; flex-direction: column; gap: var(--s-2); }
	/* Two tiles beside each other on a phone, three on desktop. */
	.vp-list.tile-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s-3); }
	@media (min-width: 768px) {
		.vp-list.tile-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
	}
	.vp-states { display: flex; flex-direction: column; gap: var(--s-5); }
	.vp-state { display: flex; flex-direction: column; gap: var(--s-2); }
	.vp-list, .vp-section, .vp-state { container-type: inline-size; }
</style>
