<script lang="ts">
	// Variant C: the sideways strip. The dropped place is a horizontal strip
	// of wide cards at the page end, each with its poster, name, dropped date
	// and Bring back, so dropped shows are flipped through sideways rather
	// than read down the page. The bar above the strip folds it, and the drop
	// stays in the dots menu. The strip row is the app's own Shelf part, kept
	// inside the content column.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import DropMenu from '#lib/mediafiles/DropMenu.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Shelf from '#lib/ui/Shelf.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import ShelfCard from './ShelfCard.svelte';
	import type { DroppedShowsProps } from './types.ts';
	import type { DroppedTitle } from '#lib/mediafiles/dropped.ts';

	let props: DroppedShowsProps = $props();
	const drop = $derived(props.home === 'drop' ? props : null);
	const section = $derived(props.home === 'section' ? props : null);
</script>

{#if drop}
	<span class:dim={drop.dropping}>
		<DropMenu name={drop.name} busy={drop.dropping} ondrop={drop.ondrop} />
	</span>
{:else if section && section.count > 0}
	<section class="group" data-testid="dropped-section">
		<h2 class="ghead">
			<button type="button" class="fold" aria-expanded={section.open} onclick={section.ontoggle} data-testid="dropped-fold">
				<span>{t('watch.dropped.heading', { n: section.count })}</span>
				<Icon name={section.open ? 'chevronUp' : 'chevronDown'} size={16} />
			</button>
		</h2>
		{#if section.open}
			{#if section.loading}
				<div class="sk-row" aria-hidden="true">
					{#each Array.from({ length: 3 }) as _, i (i)}
						<span class="sk-cell">
							<span class="sk-pic"><Skeleton shape="poster" /></span>
							<span class="sk-main"><Skeleton lines={2} /></span>
						</span>
					{/each}
				</div>
			{:else if section.failed}
				<LoadError hasData={false} message={t('watch.dropped.loadError')} onretry={section.onretry} />
			{:else}
				<Shelf
					title={t('watch.dropped.heading', { n: section.count })}
					item="330px"
					items={section.titles ?? []}
					key={(title: DroppedTitle) => title.tmdb_id || title.ref}
				>
					{#snippet card(title: DroppedTitle)}
						<ShelfCard {title} onback={section.onback} />
					{/snippet}
				</Shelf>
			{/if}
		{/if}
	</section>
{/if}

<style>
	/* While the save runs the whole control waits, not only its item. */
	.dim {
		opacity: var(--disabled-opacity);
	}
	.group {
		margin-top: var(--s-6);
		min-width: 0;
	}
	.ghead {
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.fold {
		display: inline-flex;
		align-items: center;
		gap: var(--s-2);
		min-height: var(--tap);
		color: var(--text);
		font: inherit;
		letter-spacing: inherit;
		text-align: start;
	}
	.fold :global(.icon) {
		color: var(--text-muted);
	}
	/* The bar above carries the words; the shelf keeps its own heading for
		screen readers only, in the app's own sr-only shape, and its row stays
		inside the content column. */
	.group :global(.ui-shelf > header) {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}
	.group :global(.ui-shelf .row) {
		margin-inline: 0;
		padding-inline: 0;
	}
	.sk-row {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 330px;
		gap: var(--shelf-gap);
		margin-top: var(--s-3);
		overflow: hidden;
	}
	.sk-cell {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		min-width: 0;
	}
	.sk-pic {
		flex: none;
		width: var(--s-16);
	}
	.sk-main {
		flex: 1;
		min-width: 0;
	}
	/* The strip narrows its cards on a phone; the skeleton follows. */
	@media (max-width: 767px) {
		.sk-row {
			grid-auto-columns: calc(330px * 0.78);
		}
	}
</style>
