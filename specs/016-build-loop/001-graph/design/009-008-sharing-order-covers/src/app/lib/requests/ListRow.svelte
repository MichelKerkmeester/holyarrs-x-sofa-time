<script lang="ts">
	// One title row in a list: poster, name, the kind or progress line, and the shared tick.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import { hasTick, itemLine, partialOf, type ListItem } from './personal-lists.ts';

	let {
		item,
		kid = false,
		busy = false,
		justTicked = false,
		ontick
	}: {
		item: ListItem;
		kid?: boolean;
		busy?: boolean;
		justTicked?: boolean;
		ontick?: (item: ListItem) => void;
	} = $props();

	const tick = $derived(hasTick(item, kid));
	const partial = $derived(partialOf(item));
	const line = $derived(item.watched && item.last_watched_at ? t('requests.personalLists.watchedDate', { date: date(item.last_watched_at) }) : itemLine(item, t));
	const progress = $derived(item.kind === 'show' && !item.watched && item.aired_episodes > 0 ? (item.seen_episodes / item.aired_episodes) * 100 : null);
</script>

<div class="row" class:just-ticked={justTicked} data-testid={`list-row-${item.id}`}>
	<span class="poster">
		{#if item.poster}
			<img src={item.poster} alt="" loading="lazy" />
		{:else}
			<ArtPlaceholder name={item.name} shape="poster" />
		{/if}
	</span>
	<span class="text">
		<span class="name">{item.name}</span>
		<span class="line">{line}</span>
		{#if progress !== null}
			<span class="bar"><ProgressBar value={progress} label={line} size="sm" /></span>
		{/if}
	</span>
	{#if tick}
		<PlayTick
			pressed={item.watched}
			pending={busy}
			{partial}
			label={item.watched ? t('requests.personalLists.unmarkName', { name: item.name }) : t('requests.personalLists.markWatched', { name: item.name })}
			ontick={() => ontick?.(item)}
		/>
	{:else}
		<span class="no-tick" aria-hidden="true"><Icon name="dash" size={16} /></span>
	{/if}
</div>

<style>
	.row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-2) var(--s-3);
		border-radius: var(--r-card);
		min-height: 64px;
	}
	.row.just-ticked {
		background: color-mix(in srgb, var(--mark-have) 12%, transparent);
	}
	.poster {
		position: relative;
		flex: none;
		width: 48px;
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-2);
	}
	.poster img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.text {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.name {
		font: var(--t-subhead);
		font-weight: 600;
		color: var(--text);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.line {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.bar {
		display: block;
		max-width: 220px;
		margin-top: 2px;
	}
	.no-tick {
		flex: none;
		width: var(--tap);
		height: var(--tap);
		display: grid;
		place-items: center;
		color: var(--text-faint);
	}
</style>
