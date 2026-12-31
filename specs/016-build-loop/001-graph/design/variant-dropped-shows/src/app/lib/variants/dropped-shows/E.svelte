<script lang="ts">
	// Variant E: the poster deck. Folded, the dropped place is a small deck of
	// the dropped posters beside the count, so a person sees which shows wait
	// without opening anything; open, the deck stays above the rows with
	// Bring back. The drop is the one-press eyeOff button two variants share.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import DroppedRow from './DroppedRow.svelte';
	import IconDrop from './IconDrop.svelte';
	import type { DroppedShowsProps } from './types.ts';
	import type { DroppedTitle } from '#lib/mediafiles/dropped.ts';

	let props: DroppedShowsProps = $props();
	const drop = $derived(props.home === 'drop' ? props : null);
	const section = $derived(props.home === 'section' ? props : null);

	// The deck shows at most four posters; the count carries the rest.
	const deck = $derived((section?.titles ?? []).slice(0, 4));
</script>

{#if drop}
	<IconDrop name={drop.name} dropping={drop.dropping} ondrop={drop.ondrop} />
{:else if section && section.count > 0}
	<section class="group" data-testid="dropped-section">
		<button type="button" class="fold" aria-expanded={section.open} onclick={section.ontoggle} data-testid="dropped-fold">
			<span class="deck" aria-hidden="true">
				{#each deck as title (title.tmdb_id || title.ref)}
					<span class="ds-card">
						<Poster src={title.poster} name={title.name || t('watch.dropped.unknown')} />
					</span>
				{/each}
			</span>
			<span class="words">{t('watch.dropped.heading', { n: section.count })}</span>
			<Icon name={section.open ? 'chevronUp' : 'chevronDown'} size={16} />
		</button>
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
				<LoadError hasData={false} message={t('watch.dropped.loadError')} onretry={section.onretry} />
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
	.fold {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-2) var(--s-4);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		color: var(--text);
		font: var(--t-headline);
		font-weight: 600;
		text-align: start;
	}
	.fold:hover {
		background: var(--surface-2);
	}
	.deck {
		display: flex;
		align-items: center;
		flex: none;
	}
	.ds-card {
		display: block;
		width: var(--s-10);
		border-radius: var(--r-sm);
		overflow: hidden;
		box-shadow: var(--shadow-card);
	}
	/* Each poster after the first tucks under the one before it. */
	.ds-card + .ds-card {
		margin-inline-start: calc(var(--s-6) * -1);
	}
	.words {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.fold :global(.icon) {
		flex: none;
		color: var(--text-muted);
	}
	.rows {
		margin-top: var(--s-2);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		overflow: hidden;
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
