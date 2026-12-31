<script lang="ts">
	// Variant E, sideways shelf: the queue becomes one snap-scroll shelf of
	// large covers, the next cover peeking in at the edge, each with its name,
	// facts and one connected scale under it, so rating feels like browsing
	// rather than working through a list. On a narrow list the covers stay
	// large and each keeps Rate, which opens the score sheet.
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
		<ul class="track">
			{#each view.items as item (keyOf(item))}
				<li class="tile" data-still-row>
					<a class="ident" href={to(`/title/${item.kind}/${item.tmdb_id}`)}>
						<Poster src={item.poster} name={item.name} />
						<span class="nm">{nameOf(item)}</span>
						<Facts {item} />
					</a>
					<span class="only-wide"><Values {item} busy={view.busy === keyOf(item)} onpick={(n) => c.press(item, n)} skin="seg" /></span>
					<span class="only-narrow">
						<Button variant="secondary" size="sm" full data-rate disabled={view.busy === keyOf(item)} onclick={() => c.rate(item)}>{t('requests.ratings.stillRate')}</Button>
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
	.track {
		list-style: none;
		margin: 0;
		padding: var(--s-1) 0;
		display: flex;
		gap: var(--s-3);
		overflow-x: auto;
		scroll-snap-type: x mandatory;
	}
	/* The covers are large on purpose: three and a peek fit a wide column,
	   so the shelf always shows that more titles wait sideways. */
	.tile {
		flex: none;
		width: calc(var(--s-16) * 5);
		scroll-snap-align: start;
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
	}
	/* The scale sits at the foot of the tile, so scales line up across the shelf. */
	.tile > .only-wide,
	.tile > .only-narrow {
		margin-block-start: auto;
	}
	.ident {
		display: grid;
		gap: var(--s-1);
		min-width: 0;
		color: var(--text);
		text-decoration: none;
	}
	.nm {
		font: var(--t-callout);
		font-weight: var(--weight-semibold);
		overflow-wrap: anywhere;
	}
	.ident:hover .nm {
		text-decoration: underline;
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
		.tile {
			width: calc(var(--s-16) * 4);
		}
	}
	/* The phone top bar of the page stands directly above, so the list keeps a little air under it. */
	@media (max-width: 767px) {
		.root {
			padding-block-start: var(--s-3);
		}
	}
</style>
