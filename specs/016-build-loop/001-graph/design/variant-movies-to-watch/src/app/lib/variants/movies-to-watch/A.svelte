<script lang="ts">
	// Variant A, poster wall: a bare grid of posters carries the shelf. Name,
	// year and state stand under each poster. The action waits for the hovered
	// or focused poster on desktop, so at rest no button shouts; on touch it
	// stays visible as a small opaque chip on the poster corner, because a
	// glass button loses its icon over bright artwork. A sent press leaves its
	// word on the poster where the action stood.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ArtPill from '#lib/ui/ArtPill.svelte';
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
	<section class="mv-movies" class:mv-row={layout === 'row'} aria-label={t('watch.movies.title')} data-testid="watch-movies">
		<ShelfHead {layout} total={data.total} listId={data.listId} />
		<div class="mv-grid">
			{#each data.rows as row (row.id)}
				{@const sentKind = sent.get(row.id, row.sent)}
				{@const action = sentKind ? null : row.action}
				<div class="mv-cell" data-testid="movie-cell">
					<div class="mv-art">
						<a class="mv-pic" href={row.href || undefined} tabindex="-1" aria-hidden="true">
							<Poster src={row.poster} name={row.name} />
						</a>
						{#if action}
							<span class="mv-act">
								<IconButton
									icon={row.actionIcon}
									label={row.actionAria}
									size="sm"
									variant={layout === 'row' ? 'tinted' : action === 'download' ? 'filled' : 'tinted'}
									onclick={() => press(row)}
								/>
							</span>
						{:else if sentKind}
							<span class="mv-act mv-sent"><ArtPill text={sentWordOf(sentKind)} /></span>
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
	.mv-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--s-3) var(--s-2);
	}
	.mv-cell {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.mv-art {
		position: relative;
	}
	.mv-pic {
		display: block;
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
	/* The action shows only on the hovered or focused cell, so one button
	   stands at a time. A sent word stays visible where it stood. */
	.mv-act {
		position: absolute;
		inset-inline: 0;
		bottom: var(--s-1);
		display: flex;
		justify-content: center;
		pointer-events: none;
		opacity: 0;
		visibility: hidden;
		transition: opacity var(--dur-fast) var(--ease-out);
	}
	.mv-act > :global(*) {
		pointer-events: auto;
	}
	.mv-cell:hover .mv-act,
	.mv-cell:focus-within .mv-act,
	.mv-act.mv-sent {
		opacity: 1;
		visibility: visible;
	}
	/* Touch screens have no hover, so the action stays visible there. */
	@media (pointer: coarse) {
		.mv-act {
			opacity: 1;
			visibility: visible;
		}
	}
	/* On the phone row the action sits on the poster corner, clear of the art. */
	.mv-row .mv-act {
		inset-inline-start: auto;
		inset-inline-end: var(--s-1);
		justify-content: flex-end;
	}
</style>
