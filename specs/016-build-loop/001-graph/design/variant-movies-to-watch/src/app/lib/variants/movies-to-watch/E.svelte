<script lang="ts">
	// Variant E, film cards: a 2-up grid of filled cards. Each card holds its
	// poster, name and facts, and a missing movie carries a quiet full-width
	// button at the card foot, so every action sits inside its own card. A
	// sent press leaves its word at the foot.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Facts from './Facts.svelte';
	import ShelfHead from './ShelfHead.svelte';
	import { moviesLoader, sentTracker } from './load.svelte.ts';
	import { sentWordOf, type MovieRow, type MoviesToWatchProps } from './types.ts';

	let { layout, oncount, data: injected }: MoviesToWatchProps = $props();
	const loader = injected ? null : moviesLoader(oncount);
	const data = $derived(injected ?? loader?.data ?? null);
	const sent = sentTracker();

	function press(row: MovieRow) {
		if (row.action) sent.mark(row.id, row.action);
	}
</script>

{#if data && data.rows.length > 0}
	<section class="mv-movies" aria-label={t('watch.movies.title')} data-testid="watch-movies">
		<ShelfHead {layout} total={data.total} listId={data.listId} />
		<div class="mv-grid">
			{#each data.rows as row (row.id)}
				{@const sentKind = sent.get(row.id, row.sent)}
				{@const action = sentKind ? null : row.action}
				<div class="mv-card" data-testid="movie-cell">
					<a class="mv-pic" href={row.href || undefined} tabindex="-1" aria-hidden="true">
						<Poster src={row.poster} name={row.name} />
					</a>
					<a class="mv-name" href={row.href || undefined}>{row.name}</a>
					<Facts {row} />
					{#if action || sentKind}
						<div class="mv-foot">
							{#if action}
								<Button size="sm" variant="secondary" full icon={row.actionIcon} aria-label={row.actionAria} onclick={() => press(row)}>
									{row.actionWord}
								</Button>
							{:else}
								<span class="mv-word">{sentWordOf(sentKind)}</span>
							{/if}
						</div>
					{/if}
				</div>
			{/each}
		</div>
	</section>
{/if}

<style>
	.mv-movies {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
	}
	.mv-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--s-3);
	}
	.mv-card {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
		padding: var(--s-2);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
	}
	.mv-pic {
		display: block;
	}
	@media (hover: hover) {
		.mv-card:hover {
			border-color: var(--line-strong);
		}
	}
	.mv-name {
		color: var(--text);
		font: var(--t-footnote);
		font-weight: 600;
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	.mv-name:hover {
		text-decoration: underline;
	}
	/* The foot sits at the card end, so the buttons of a row line up. */
	.mv-foot {
		margin-block-start: auto;
		padding-block-start: var(--s-1);
		display: flex;
		align-items: center;
	}
	.mv-word {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
</style>
