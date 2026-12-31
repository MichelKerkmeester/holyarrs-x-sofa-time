<!-- The sideways poster row that A, B and E share: posters that scroll, a cut card at the edge, and an optional action card at the end. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { to, detailPath } from '#lib/core/paths.ts';
	import { nearView, setShelfNear } from '#lib/ui/lazy-art.ts';
	import PosterCard from '#lib/ui/PosterCard.svelte';
	import type { DisplayResolver, ListItem } from '#lib/requests/personal-lists.ts';
	import { captionOf, nameOf, progressOf, statusOf } from './shared.ts';

	let {
		items,
		resolver,
		phone,
		mark = false,
		lead
	}: {
		items: ListItem[];
		resolver: DisplayResolver;
		phone: boolean;
		/** E: a poster carries its server state as a pill on the art when the state needs a word. */
		mark?: boolean;
		/** A: the action card that opens the row, so the button is visible without scrolling. */
		lead?: Snippet;
	} = $props();

	// Art loads only when the row is near the screen, as the app's Shelf wires it; the idle fallback loads it anyway.
	let near = $state(false);
	setShelfNear(() => near);
</script>

<div class="prow" use:nearView={() => (near = true)}>
	{#if lead}
		<div class="cell">{@render lead()}</div>
	{/if}
	{#each items as it (it.id)}
		{@const d = resolver.get(it)}
		{@const mark0 = mark ? statusOf(it) : null}
		<div class="cell">
			<PosterCard
				title={nameOf(resolver, it)}
				href={to(detailPath(it.kind, it.tmdb_id))}
				image={d?.poster ?? null}
				subtitle={captionOf(it, phone)}
				progress={progressOf(it)}
				status={mark0?.kind}
				statusLabel={mark0?.label}
			/>
		</div>
	{/each}
</div>

<style>
	.prow {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: calc((100% - 4 * var(--shelf-gap)) / 5);
		gap: var(--shelf-gap);
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
		padding-bottom: var(--s-2);
		border-radius: var(--r-card);
	}
	.prow::-webkit-scrollbar {
		display: none;
	}
	.cell {
		min-width: 0;
		scroll-snap-align: start;
	}
	/* A name wraps to two lines instead of being cut short beside the free room under it. */
	.cell :global(.ui-poster .t) {
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		white-space: normal;
		overflow: hidden;
	}
	@media (max-width: 767px) {
		.prow {
			grid-auto-columns: calc((100% - var(--shelf-gap)) / 2.4);
		}
	}
</style>
