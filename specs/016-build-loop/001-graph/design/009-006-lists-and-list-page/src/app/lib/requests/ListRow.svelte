<script lang="ts">
	// One title row of a list: poster and name as one link, one line of facts
	// and a bar for a partly seen show. The tick and action snippets stand
	// outside the link, so their press never opens the title.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import type { ListDisplayItem, ListItem } from './personal-lists.ts';
	import type { Snippet } from 'svelte';

	let {
		item,
		source,
		onopen,
		busy = false,
		ontick,
		tick,
		action
	}: {
		item: ListDisplayItem;
		source: ListItem;
		onopen?: () => void;
		busy?: boolean;
		ontick?: () => void | Promise<void>;
		tick?: Snippet;
		action?: Snippet;
	} = $props();

	// The one line under the name: the watched date when watched, else the
	// episode progress of a show or the year of a movie.
	const line = $derived(
		source.watched && source.last_watched_at
			? t('requests.personalLists.watchedOn', { date: date(source.last_watched_at) })
			: source.kind === 'show'
				? t('requests.personalLists.episodesProgress', { seen: source.seen_episodes, aired: source.aired_episodes })
				: item.year
					? t('requests.personalLists.movieLine', { year: item.year })
					: t('mediafiles.kind.movie')
	);
	// A partly seen show keeps its bar; the others have no bar.
	const progress = $derived(
		source.kind === 'show' && !source.watched && source.seen_episodes > 0 && source.aired_episodes > 0
			? (source.seen_episodes / source.aired_episodes) * 100
			: null
	);
</script>

<div class="row" class:busy data-testid="list-row">
	{#if item.href}
		<a class="main" href={item.href} onclick={onopen}>
			<span class="art"><Poster src={item.poster} name={item.name} /></span>
			<span class="text">
				<span class="name">{item.name}</span>
				<span class="line">{line}</span>
				{#if progress !== null}<span class="progress"><ProgressBar value={progress} label={line} size="sm" /></span>{/if}
			</span>
		</a>
	{:else}
		<div class="main">
			<span class="art"><Poster src={item.poster} name={item.name} /></span>
			<span class="text">
				<span class="name">{item.name}</span>
				<span class="line">{line}</span>
				{#if progress !== null}<span class="progress"><ProgressBar value={progress} label={line} size="sm" /></span>{/if}
			</span>
		</div>
	{/if}
	{#if tick}<span class="end">{@render tick()}</span>{/if}
	{#if action}<span class="end">{@render action()}</span>{/if}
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
	.row:hover {
		background: var(--surface-2);
	}
	.main {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: var(--s-3);
		color: inherit;
		text-decoration: none;
		border-radius: var(--r-btn);
	}
	.main:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.art {
		flex: none;
		width: 48px;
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
	.progress {
		display: block;
		max-width: 220px;
		margin-top: 2px;
	}
	.end {
		flex: none;
		display: inline-flex;
		align-items: center;
	}
	.busy {
		opacity: 0.6;
	}
</style>
