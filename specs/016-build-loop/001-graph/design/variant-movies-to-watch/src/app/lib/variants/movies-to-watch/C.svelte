<script lang="ts">
	// Variant C, tight lines: the densest form. The rows sit on the open page
	// with a hairline between them, no box around the list. The name and its
	// year share one line, and the row end stacks the state word over the
	// quiet action, so every row shows what the film is and what can be done
	// with it. A sent press leaves its word under the state. The whole row
	// reacts to the pointer on desktop.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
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
		<div class="mv-list">
			{#each data.rows as row (row.id)}
				{@const sentKind = sent.get(row.id, row.sent)}
				{@const action = sentKind ? null : row.action}
				<div class="mv-row" data-testid="movie-cell">
					<a class="mv-pic" href={row.href || undefined} tabindex="-1" aria-hidden="true">
						<Poster src={row.poster} name={row.name} />
					</a>
					<div class="mv-main">
						<p class="mv-line">
							<a class="mv-name" href={row.href || undefined}>{row.name}</a>
							{#if row.year}<span class="mv-year">{row.year}</span>{/if}
						</p>
						{#if row.bySelf}<p class="mv-byself">{t('watch.movies.bySelf')}</p>{/if}
					</div>
					<div class="mv-end">
						{#if row.stateWord}<span class="mv-state">{row.stateWord}</span>{/if}
						{#if action}
							<Button size="sm" variant="secondary" aria-label={row.actionAria} onclick={() => press(row)}>{row.actionWord}</Button>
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
	.mv-list {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	/* The hover ground reaches past the row padding, so the content stays
	   aligned with the head while the whole row reacts. */
	.mv-row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-1) var(--s-2);
		margin-inline: calc(-1 * var(--s-2));
		border-radius: var(--r-sm);
		min-width: 0;
	}
	.mv-row + .mv-row {
		border-top: var(--border-w) solid var(--line);
		border-start-start-radius: 0;
		border-start-end-radius: 0;
	}
	@media (hover: hover) {
		.mv-row:hover {
			background: var(--surface-2);
		}
	}
	.mv-pic {
		flex: none;
		width: 32px;
	}
	.mv-main {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.mv-line {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--s-2);
		min-width: 0;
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
	.mv-year {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.mv-byself {
		color: var(--text-muted);
		font: var(--t-footnote);
		overflow-wrap: anywhere;
	}
	/* The end stacks the state over the action, so a row never shows one
	   without the other and no button stands alone on a line. */
	.mv-end {
		flex: none;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: var(--s-1);
	}
	.mv-state {
		color: var(--text-muted);
		font: var(--t-footnote);
		white-space: nowrap;
	}
	.mv-word {
		color: var(--text-muted);
		font: var(--t-footnote);
		white-space: nowrap;
	}
</style>
