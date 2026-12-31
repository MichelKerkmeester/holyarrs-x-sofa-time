<script lang="ts">
	// Variant B, big poster rows: airy rows with a large poster at the start,
	// the name wrapping beside it and the facts under the name. One quiet round
	// icon button stands at the row end, and a sent press leaves its word
	// there. No card, no separators: the space around the text does the work.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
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
		<div class="mv-rows">
			{#each data.rows as row (row.id)}
				{@const sentKind = sent.get(row.id, row.sent)}
				{@const action = sentKind ? null : row.action}
				<div class="mv-row" data-testid="movie-cell">
					<a class="mv-pic" href={row.href || undefined} tabindex="-1" aria-hidden="true">
						<Poster src={row.poster} name={row.name} />
					</a>
					<div class="mv-main">
						<a class="mv-name" href={row.href || undefined}>{row.name}</a>
						<Facts {row} />
					</div>
					<div class="mv-end">
						{#if action}
							<IconButton icon={row.actionIcon} label={row.actionAria} size="sm" variant="tinted" onclick={() => press(row)} />
						{:else if sentKind}
							<span class="mv-word">{sentWordOf(sentKind)}</span>
						{/if}
					</div>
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
	.mv-rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
	}
	/* The hover ground reaches past the row padding, so the content stays
	   aligned with the head while the whole row reacts. */
	.mv-row {
		display: flex;
		align-items: flex-start;
		gap: var(--s-3);
		padding: var(--s-1) var(--s-2);
		margin-inline: calc(-1 * var(--s-2));
		border-radius: var(--r-sm);
		min-width: 0;
	}
	@media (hover: hover) {
		.mv-row:hover {
			background: var(--surface-2);
		}
	}
	/* Picture sizes may take a number when no token fits. */
	.mv-pic {
		flex: none;
		width: 72px;
	}
	.mv-main {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.mv-name {
		color: var(--text);
		font: var(--t-subhead);
		font-weight: 600;
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	.mv-name:hover {
		text-decoration: underline;
	}
	.mv-end {
		flex: none;
		display: flex;
		align-items: center;
		margin-block-start: var(--s-1);
	}
	.mv-word {
		color: var(--text-muted);
		font: var(--t-footnote);
		white-space: nowrap;
	}
	@media (max-width: 767px) {
		.mv-pic {
			width: 96px;
		}
		.mv-name {
			font: var(--t-headline);
		}
	}
</style>
