<script lang="ts">
	// The variant part page for the score tile: the tile alone, chosen by ?v=now or ?v=A to E, drawn
	// in one box with the page padding around it, three titles with different own scores, and its
	// waiting state under them. The box fills the width of the main column, the place the score row
	// holds on the real page. The own rows arrive through the same store the real tile reads; the
	// outside score beside each tile is the demo server's real TMDB score of that title.
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import YourScore from '#lib/requests/YourScore.svelte';
	import TileHost from '#lib/variants/score-tile/TileHost.svelte';
	import TitleScores from '#lib/discover/TitleScores.svelte';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');

	const titles = [
		{ kind: 'movie', tmdb: '900021', name: 'Toy Story', outside: 8 },
		{ kind: 'movie', tmdb: '900002', name: 'Interstellar', outside: 8.5 },
		{ kind: 'show', tmdb: '800002', name: 'Wednesday', outside: 8.3 }
	] as const;
	// The waiting row: its read never answers in the pictures, so the tile stays pending.
	const waiting = { kind: 'movie', tmdb: '900011', name: 'Blade Runner 2049', outside: 7.6 } as const;
</script>

{#snippet row(x: { kind: 'movie' | 'show'; tmdb: string; name: string; outside: number })}
	<div class="trow">
		<p class="tname">{x.name}</p>
		<div class="scoreline">
			{#if v === 'now'}
				<YourScore kind={x.kind} tmdb={x.tmdb} variant="tiles" />
			{:else}
				<TileHost kind={x.kind} tmdb={x.tmdb} variant={v} />
			{/if}
			<TitleScores tmdb={x.outside} variant="tiles" />
		</div>
	</div>
{/snippet}

<div class="box" data-part>
	{#each titles as x (x.tmdb)}
		{@render row(x)}
	{/each}
	<div class="state">
		<p class="slabel">{t('ui.pageLoader.loading')}</p>
		{@render row(waiting)}
	</div>
</div>

<style>
	.box {
		display: grid;
		gap: var(--s-4);
		width: 100%;
		padding: var(--s-4);
	}
	.trow {
		display: grid;
		gap: var(--s-2);
	}
	.tname {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.scoreline {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--s-3) var(--s-6);
	}
	.slabel {
		margin: 0 0 var(--s-2);
		color: var(--text-muted);
		font: var(--t-footnote);
	}
</style>
