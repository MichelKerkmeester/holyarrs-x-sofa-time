<script lang="ts">
	// Variant B: the filter chip. A small pill with the count rests at the page
	// end; pressing it shows the dropped shows as plain rows in the flow, with
	// no card around them, and pressing it again puts them away. The drop
	// itself is a one-press eyeOff button on each row and card, so putting a
	// show aside and finding it again both cost one press.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Chip from '#lib/ui/Chip.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import DroppedRow from './DroppedRow.svelte';
	import IconDrop from './IconDrop.svelte';
	import type { DroppedShowsProps } from './types.ts';

	let props: DroppedShowsProps = $props();
	const drop = $derived(props.home === 'drop' ? props : null);
	const section = $derived(props.home === 'section' ? props : null);
</script>

{#if drop}
	<IconDrop name={drop.name} dropping={drop.dropping} ondrop={drop.ondrop} />
{:else if section && section.count > 0}
	<section class="group" data-testid="dropped-section">
		<span data-testid="dropped-fold">
			<Chip label={t('watch.dropped.heading', { n: section.count })} selected={section.open} onclick={section.ontoggle} />
		</span>
		{#if section.open}
			{#if section.loading}
				<div class="rows" aria-hidden="true">
					{#each Array.from({ length: 3 }) as _, i (i)}
						<div class="sk-row">
							<span class="sk-pic"><Skeleton shape="poster" /></span>
							<span class="sk-main"><Skeleton lines={2} /></span>
						</div>
					{/each}
				</div>
			{:else if section.failed}
				<div class="rows">
					<LoadError hasData={false} message={t('watch.dropped.loadError')} onretry={section.onretry} />
				</div>
			{:else}
				<div class="rows">
					{#each section.titles ?? [] as title (title.tmdb_id || title.ref)}
						<DroppedRow {title} onback={section.onback} />
					{/each}
				</div>
			{/if}
		{/if}
	</section>
{/if}

<style>
	.group {
		margin-top: var(--s-6);
		min-width: 0;
	}
	.rows {
		margin-top: var(--s-3);
		min-width: 0;
	}
	.rows > :global(* + *) {
		border-top: var(--border-w) solid var(--line);
	}
	.sk-row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-3) var(--s-4);
	}
	.sk-pic {
		flex: none;
		width: var(--s-12);
	}
	.sk-main {
		flex: 1;
		min-width: 0;
	}
</style>
