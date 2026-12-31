<script lang="ts">
	// Variant C, quiet table: dense rows divided by hairlines, no cards, and
	// every fact in its own column, so names, finished lines and scales line
	// up down the list like a table. The ten values are joined into one
	// connected bar in the last column. The whole row takes the pointer on a
	// wide list. On a narrow list the columns fold back under the name and
	// each row keeps Rate, which opens the score sheet.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Frame from './Frame.svelte';
	import Facts from './Facts.svelte';
	import Values from './Values.svelte';
	import RateSheet from './RateSheet.svelte';
	import { stillController } from './controller.svelte.ts';
	import { keyOf, nameOf, type StillToRateProps } from './types.ts';

	let { data, onscore, onrate, onmore, onretry }: StillToRateProps = $props();

	let root = $state<HTMLElement>();
	const c = stillController({ injected: data, callbacks: { onscore, onrate, onmore, onretry }, root: () => root });
	const view = $derived(c.view);
</script>

<div class="root" bind:this={root} data-still-root>
	<Frame {view} onretry={c.retry} onmore={c.more}>
		<ul class="list">
			{#each view.items as item (keyOf(item))}
				<li class="item" data-still-row>
					<a class="ident" href={to(`/title/${item.kind}/${item.tmdb_id}`)}>
						<span class="art"><Poster src={item.poster} name={item.name} /></span>
						<span class="nm">{nameOf(item)}</span>
						<span class="facts-cell"><Facts {item} /></span>
					</a>
					<span class="acts">
						<span class="only-wide"><Values {item} busy={view.busy === keyOf(item)} onpick={(n) => c.press(item, n)} skin="seg" /></span>
						<span class="only-narrow">
							<Button variant="secondary" size="sm" data-rate disabled={view.busy === keyOf(item)} onclick={() => c.rate(item)}>{t('requests.ratings.stillRate')}</Button>
						</span>
					</span>
				</li>
			{/each}
		</ul>
	</Frame>
</div>
<RateSheet {c} />

<style>
	.root {
		container-type: inline-size;
		display: grid;
		gap: var(--s-4);
		align-content: start;
	}
	.list {
		list-style: none;
		margin: 0;
		padding: 0;
		border-block-start: var(--border-w) solid var(--line);
	}
	/* Wide rows are one table: poster, name, finished line and scale each
	   keep a column of the same width in every row, so the eyes can scan
	   down a column. */
	.item {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) calc(var(--s-16) * 3 + var(--s-10)) calc(var(--s-8) * 10);
		align-items: center;
		column-gap: var(--s-4);
		padding: var(--s-2);
		border-block-end: var(--border-w) solid var(--line);
	}
	.item:hover {
		background: var(--surface-2);
	}
	/* The link spans the first three columns and borrows their tracks, so
	   the whole identity stays one click and one focus ring. */
	.ident {
		grid-column: 1 / 4;
		display: grid;
		grid-template-columns: subgrid;
		align-items: center;
		min-width: 0;
		color: var(--text);
		text-decoration: none;
	}
	.art {
		width: var(--s-10);
	}
	.nm {
		font: var(--t-headline);
		overflow-wrap: anywhere;
		min-width: 0;
	}
	.facts-cell {
		min-width: 0;
	}
	.acts {
		grid-column: 4;
		min-width: 0;
	}
	.only-wide {
		display: block;
	}
	.only-narrow {
		display: none;
	}
	@container (max-width: 819px) {
		.only-wide {
			display: none;
		}
		.only-narrow {
			display: block;
		}
		/* On a narrow list the columns fold back: the poster, then the name
		   and its facts stacked, then Rate at the end. */
		.item {
			display: flex;
			align-items: center;
			gap: var(--s-3);
		}
		.ident {
			flex: 1;
			display: grid;
			grid-template-columns: auto minmax(0, 1fr);
			column-gap: var(--s-3);
			row-gap: var(--s-1);
		}
		.art {
			grid-row: 1 / 3;
		}
		.nm,
		.facts-cell {
			grid-column: 2;
		}
		.acts {
			flex: none;
		}
	}
	/* The phone top bar of the page stands directly above, so the list keeps a little air under it. */
	@media (max-width: 767px) {
		.root {
			padding-block-start: var(--s-3);
		}
	}
</style>
