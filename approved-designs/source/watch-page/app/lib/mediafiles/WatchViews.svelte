<script lang="ts">
	// The shows of one group in an extra view. A view of rows stands in one card, a view of pictures in a grid.
	import type { Snippet } from 'svelte';
	import type { UpNextShow } from '#lib/mediafiles/watch-view.ts';
	import type { ExtraView } from './watch-views.ts';
	let { kind, shows, item }: { kind: ExtraView; shows: UpNextShow[]; item: Snippet<[UpNextShow]> } = $props();
</script>

<div class="box">
	<div class="v-{kind}" class:sheet={kind === 'compact'}>
		{#each shows as show (show.title_id)}{@render item(show)}{/each}
	</div>
</div>

<style>
	.box { container-type: inline-size; }
	.sheet { padding-block: .5rem; border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-1); box-shadow: var(--shadow-rest); }
	.v-small { display: grid; grid-template-columns: repeat(auto-fill, minmax(7.5rem, 1fr)); gap: 1.5rem .875rem; }
	.v-pictures { display: grid; grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr)); gap: 2rem 1rem; }
	/* The cards run on to the edge of the screen, so the last one is cut and shows there is more. */
	.v-shelves { display: grid; grid-auto-flow: column; grid-auto-columns: 10.5rem; gap: 1rem; margin-inline: calc(var(--gutter) * -1); padding-inline: var(--gutter); padding-block-end: .25rem; overflow-x: auto; scrollbar-width: none; scroll-snap-type: x proximity; scroll-padding-inline: var(--gutter); }
	.v-shelves > :global(*) { scroll-snap-align: start; }
	@media (min-width: 768px) { .v-shelves { margin-inline: 0; padding-inline: 0; scroll-padding-inline: 0; } }
	@container (max-width: 40rem) {
		.v-small { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.5rem .625rem; }
		.v-pictures { grid-template-columns: minmax(0, 1fr); }
	}
</style>
