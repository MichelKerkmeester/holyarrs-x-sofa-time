<script lang="ts">
	// Variant A: the counted group. The dropped shows stand as one more group
	// in the Up next flow, under a plain heading that carries the count and
	// folds the page's own poster grid open. Each card keeps its poster, name,
	// dropped date and a Bring back button. The drop menu shows the show's
	// poster and name above a separator before the Drop show item, so the
	// action is confirmed by the show itself and carries its own weight.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import DroppedCard from './DroppedCard.svelte';
	import type { DroppedShowsProps } from './types.ts';

	let props: DroppedShowsProps = $props();
	const drop = $derived(props.home === 'drop' ? props : null);
	const section = $derived(props.home === 'section' ? props : null);

	const items = $derived<MenuItem[]>([
		{ kind: 'separator' },
		{ label: t('watch.drop.action'), icon: 'eyeOff', disabled: drop?.dropping ?? false, testid: 'drop-show', onselect: () => drop?.ondrop() }
	]);
</script>

{#if drop}
	<span class:dim={drop.dropping}>
		<Menu label={t('watch.drop.menu', { name: drop.name })} variant="icon" {items} width={220}>
			{#snippet head()}
				<span class="mhead">
					<span class="mhead-pic">
						<Poster src={drop.poster} name={drop.name} />
					</span>
					<span class="mhead-name">{drop.name}</span>
				</span>
			{/snippet}
		</Menu>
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
				<div class="grid" aria-hidden="true">
					{#each Array.from({ length: 3 }) as _, i (i)}
						<div class="sk-cell"><Skeleton shape="poster" /><Skeleton lines={2} /></div>
					{/each}
				</div>
			{:else if section.failed}
				<LoadError hasData={false} message={t('watch.dropped.loadError')} onretry={section.onretry} />
			{:else}
				<div class="grid">
					{#each section.titles ?? [] as title (title.tmdb_id || title.ref)}
						<DroppedCard {title} onback={section.onback} />
					{/each}
				</div>
			{/if}
		{/if}
	</section>
{/if}

<style>
	/* While the save runs the whole control waits, not only its item. */
	.dim {
		opacity: var(--disabled-opacity);
	}
	.mhead {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-2) var(--s-3);
		min-width: 0;
	}
	.mhead-pic {
		flex: none;
		width: var(--s-10);
	}
	.mhead-name {
		min-width: 0;
		color: var(--text);
		font: var(--t-subhead);
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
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
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(168px, 1fr));
		gap: var(--s-5) var(--s-4);
		margin-top: var(--s-3);
	}
	.sk-cell {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	@media (max-width: 767px) {
		.grid {
			grid-template-columns: repeat(3, 1fr);
			gap: var(--s-3) var(--s-2);
		}
	}
</style>
