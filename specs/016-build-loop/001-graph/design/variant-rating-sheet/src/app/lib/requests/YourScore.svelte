<script lang="ts">
	// The own score tile, first in the score row of the title page and first in its About ratings card.
	// Without a score it offers Rate; with one it shows the newest saved row, a season row included.
	// Signed out, or without a positive TMDB id, it draws nothing and asks nothing.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import RatingSheet from '#lib/variants/rating-sheet/Host.svelte';
	import { newestRow, tmdbOK, type RatingKind } from './ratings.ts';
	import { ratings } from './ratings.svelte.ts';

	let {
		kind,
		tmdb,
		variant = 'tiles'
	}: {
		kind: RatingKind;
		tmdb: string;
		variant?: 'chips' | 'tiles' | 'list' | 'mono';
	} = $props();

	const shown = $derived(session.s.state === 'signed_in' && tmdbOK(tmdb));
	let open = $state(false);

	$effect(() => {
		if (shown) void ratings.load(kind, tmdb);
	});

	const rows = $derived(shown ? (ratings.rows(kind, tmdb) ?? []) : []);
	const newest = $derived(newestRow(rows));
	// While the first load runs, the tile keeps its size and shows only the heart and /10.
	const pending = $derived(shown && ratings.rows(kind, tmdb) === undefined);
	// The visible label stays You; the accessible name says the season when the row is one.
	const label = $derived(
		newest
			? newest.season > 0
				? t('requests.rating.outOfTenSeason', { n: newest.season, score: newest.score })
				: t('requests.rating.outOfTen', { score: newest.score })
			: t('requests.rating.yourScore')
	);
</script>

{#if shown}
	{#if variant === 'list'}
		<button type="button" class="row" onclick={() => (open = true)} aria-label={label} aria-busy={pending} data-testid="your-score">
			<span class="mark" class:filled={!!newest}><Icon name="heart" size={18} /></span>
			{#if pending}
				<span class="val">{t('requests.rating.outOf10')}</span>
			{:else}
				<span class="nm">{newest ? t('requests.rating.you') : t('requests.rating.rate')}</span>
				<span class="val">{newest ? `${newest.score} ${t('requests.rating.outOf10')}` : `? ${t('requests.rating.outOf10')}`}</span>
			{/if}
		</button>
	{:else}
		<button type="button" class="tile {variant}" class:filled={!!newest} onclick={() => (open = true)} aria-label={label} aria-busy={pending} data-testid="your-score">
			<span class="top">
				<span class="mark" class:filled={!!newest}><Icon name="heart" size={variant === 'tiles' ? 20 : 16} /></span>
				{#if !pending}<span class="num">{newest ? newest.score : '?'}</span>{/if}
				<span class="of">{t('requests.rating.outOf10')}</span>
			</span>
			{#if !pending}<span class="cap">{newest ? t('requests.rating.you') : t('requests.rating.rate')}</span>{/if}
		</button>
	{/if}
	<RatingSheet bind:open {kind} {tmdb} season={newest?.season ?? 0} />
{/if}

<style>
	.tile {
		display: inline-grid;
		gap: 4px;
		justify-items: start;
		min-height: var(--tap);
		padding: 10px 14px;
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		color: var(--text);
		cursor: pointer;
		text-align: start;
	}
	.tile.filled { border-color: var(--accent); background: var(--accent-soft); }
	.tile .top { display: inline-flex; align-items: center; gap: 6px; }
	.mark { display: inline-flex; color: var(--text-muted); }
	.mark.filled { color: var(--accent-text); }
	.mark.filled :global(svg) { fill: currentColor; }
	.num { font: 700 22px/1 var(--font-ui); font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }
	.of { color: var(--text-muted); font: 500 13px/1 var(--font-ui); }
	.cap { color: var(--text-muted); font: 600 11px/1.2 var(--font-ui); text-transform: uppercase; letter-spacing: 0.06em; }
	.tile.filled .cap { color: var(--accent-text); }
	.tile.chips, .tile.mono { padding: 6px 10px; }
	.tile.chips .num, .tile.mono .num { font-size: 16px; }
	.row {
		display: grid;
		grid-template-columns: 40px 1fr auto;
		align-items: center;
		gap: 10px;
		width: 100%;
		min-height: var(--tap);
		padding: 9px 0;
		border: 0;
		background: none;
		color: var(--text);
		font: inherit;
		cursor: pointer;
		text-align: start;
	}
	.row .nm { color: var(--text); font-size: 14px; }
	.row .val { color: var(--text-muted); font-size: 15px; font-variant-numeric: tabular-nums; }
</style>
