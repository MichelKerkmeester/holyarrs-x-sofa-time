<script lang="ts">
	// The score row under the story: the first score a route adds, the HolyArrs
	// reviews tile with its ring, then the outside ratings as tiles.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { shownScore } from '#lib/core/rating.ts';
	import { scoreText as reviewScoreText } from '#lib/ui/title-reviews.ts';
	import type { OutsideScore } from '#lib/ui/outside-ratings.ts';
	import TitleScores from './TitleScores.svelte';
	import type { Snippet } from 'svelte';

	let {
		kind,
		tmdb,
		scores = [],
		firstScore
	}: {
		kind: 'movie' | 'show';
		tmdb: string;
		scores?: OutsideScore[];
		firstScore?: Snippet<['chips' | 'tiles' | 'list' | 'mono']>;
	} = $props();

	// The score of the ratings and reviews answer, the same the shelf shows.
	let review = $state<number | null>(null);
	$effect(() => {
		const k = kind;
		const id = tmdb;
		review = null;
		let live = true;
		api
			.get<{ score?: number; votes?: number }>(`/metadata/${k}/${encodeURIComponent(id)}/reviews?source=tmdb`)
			.then((r) => {
				if (live) review = shownScore(r.score, r.votes) ?? null;
			})
			.catch(() => {});
		return () => {
			live = false;
		};
	});

	// The ring fills score / 10 of one circle, from the top.
	const R = 15;
	const C = 2 * Math.PI * R;
	const fill = $derived(review === null ? 0 : Math.max(0, Math.min(1, review / 10)));
</script>

<div class="score-row" data-testid="title-score-tiles">
	{@render firstScore?.('tiles')}
	{#if review !== null}
		<a class="tile" href="#title-reviews" title={t('discover.titleFacts.reviews')}>
			<span class="row">
				<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
					<circle cx="17" cy="17" r={R} fill="none" stroke="var(--line-strong)" stroke-width="3.5" />
					<circle cx="17" cy="17" r={R} fill="none" stroke="var(--ok)" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="{fill * C} {C}" transform="rotate(-90 17 17)" />
				</svg>
				<span class="v">{reviewScoreText(review)}</span>
			</span>
			<span class="n">{t('discover.titleFacts.reviews')}</span>
		</a>
	{:else}
		<div class="tile empty">
			<span class="v">{t('discover.titleFacts.noReviews')}</span>
			<span class="n">{t('discover.titleFacts.reviews')}</span>
		</div>
	{/if}
	{#if scores.length}
		<a class="top-scores" href="#ratings" title={t('discover.titlePage.allRatings')}>
			<TitleScores {scores} variant="tiles" />
		</a>
	{/if}
</div>

<style>
	.score-row { display: flex; flex-wrap: wrap; align-items: stretch; gap: var(--s-3); min-width: 0; }
	/* The outside tiles join the row as its own flex items. */
	.top-scores { display: contents; color: inherit; text-decoration: none; }
	.score-row :global(.scores.tiles) { display: contents; }
	.tile {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 2px;
		min-width: 96px;
		padding: var(--s-3) var(--s-4);
		border: 1px solid var(--line-strong);
		border-radius: var(--r-card);
		background: var(--surface-1);
		color: var(--text);
		text-decoration: none;
	}
	.tile .row { display: flex; align-items: center; gap: var(--s-2); }
	.tile .v { font: 700 22px/1.1 var(--font-ui); letter-spacing: -0.01em; font-variant-numeric: tabular-nums; }
	.tile .n { color: var(--text-muted); font: 500 12px/1.25 var(--font-ui); }
	.tile.empty { border-style: dashed; }
	.tile.empty .v { font: 600 15px/1.25 var(--font-ui); }
	a.tile:hover { border-color: var(--text-faint); }
	/* Phones: one row that scrolls, as the concept pictures show. */
	@media (max-width: 767px) {
		.score-row { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }
		.score-row::-webkit-scrollbar { display: none; }
		.tile { flex: none; }
	}
</style>
