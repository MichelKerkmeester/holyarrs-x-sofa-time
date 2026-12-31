<script lang="ts">
	// Variant D, sideways shelf: one snap-scroll strip of posters. The cut-off
	// edge says there is more, name, year and state stand under each poster,
	// and a missing movie carries its action as a quiet bar across the foot of
	// its poster, so no button ever stands alone on a line. A sent press
	// leaves its word in the bar.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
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
		<div class="mv-strip">
			{#each data.rows as row (row.id)}
				{@const sentKind = sent.get(row.id, row.sent)}
				{@const action = sentKind ? null : row.action}
				<div class="mv-cell" data-testid="movie-cell">
					<div class="mv-art">
						<a class="mv-pic" href={row.href || undefined} tabindex="-1" aria-hidden="true">
							<Poster src={row.poster} name={row.name} />
						</a>
						{#if action}
							<button type="button" class="mv-bar" aria-label={row.actionAria} onclick={() => press(row)}>
								<Icon name={row.actionIcon} size={16} />
								<span>{row.actionWord}</span>
							</button>
						{:else if sentKind}
							<span class="mv-bar mv-sent">{sentWordOf(sentKind)}</span>
						{/if}
					</div>
					<a class="mv-name" href={row.href || undefined}>{row.name}</a>
					<Facts {row} />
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
	/* Grid columns may take a number when no token fits: the cell width sets
	   how many posters show and how far the cut-off edge reaches. */
	.mv-strip {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 112px;
		gap: var(--s-3);
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		padding-bottom: var(--s-1);
	}
	.mv-cell {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
		scroll-snap-align: start;
	}
	/* The art clips the bar to the poster's own corners. */
	.mv-art {
		position: relative;
		overflow: hidden;
		border-radius: var(--r-sm);
	}
	.mv-pic {
		display: block;
	}
	/* The whole cell reacts to the pointer: a ring around the art. */
	@media (hover: hover) {
		.mv-cell:hover .mv-art {
			box-shadow: 0 0 0 var(--border-w) var(--line-strong);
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
	/* The action bar rides the foot of the poster, on the art's own colours.
	   The scrim stands twice, as colour under a gradient image, because one
	   layer lets the poster's own title text bleed through the bar. */
	.mv-bar {
		position: absolute;
		inset-inline: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--s-1);
		min-height: var(--tap);
		padding: var(--s-1) var(--s-2);
		border: 0;
		background-color: var(--on-art-scrim);
		background-image: linear-gradient(var(--on-art-scrim), var(--on-art-scrim));
		color: var(--on-art);
		font: var(--t-footnote);
		font-weight: 600;
		cursor: pointer;
		-webkit-backdrop-filter: blur(14px) saturate(160%);
		backdrop-filter: blur(14px) saturate(160%);
	}
	button.mv-bar:hover {
		box-shadow: inset 0 0 0 var(--border-w) var(--on-art-ring);
	}
	.mv-bar.mv-sent {
		color: var(--on-art-muted);
		cursor: default;
	}
	@media (max-width: 767px) {
		.mv-strip {
			grid-auto-columns: 140px;
		}
	}
</style>
