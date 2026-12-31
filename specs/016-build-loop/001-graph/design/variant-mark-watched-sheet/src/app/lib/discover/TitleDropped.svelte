<script lang="ts">
	// The dropped line of a show's title page (phase 008 of feature 02, the
	// words of feature 3). The date line keeps its place above the main action.
	// The quiet Drop show action has its own place at the end of the buttons.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import type { Dropped } from '#lib/mediafiles/dropped.svelte.ts';

	let {
		dropped,
		kind,
		tmdb,
		name,
		watchedEpisodes = 0,
		part = 'both'
	}: {
		dropped: Dropped;
		kind: string;
		tmdb: string;
		name: string;
		watchedEpisodes?: number;
		part?: 'both' | 'line' | 'action';
	} = $props();

	const entry = $derived(dropped.entry(kind, tmdb));
	const shown = $derived(kind === 'show' && dropped.loaded && dropped.available);
</script>

{#if shown && entry && part !== 'action'}
	<div class="td-line" data-testid="title-dropped">
		<span class="td-word">{t('watch.dropped.on', { date: date(entry.dropped_at) })}</span>
		<button type="button" class="td-btn" onclick={() => void dropped.bringBack(kind, tmdb, name)} data-testid="dropped-bring-back">
			{t('watch.dropped.back')}
		</button>
	</div>
{:else if shown && !entry && watchedEpisodes > 0 && part !== 'line'}
	<button type="button" class="td-btn quiet" onclick={() => void dropped.drop(kind, tmdb, name)} data-testid="dropped-drop">
		{t('watch.drop.action')}
	</button>
{/if}

<style>
	.td-line { display: inline-flex; flex-wrap: wrap; align-items: center; gap: var(--s-3); min-height: var(--tap); }
	.td-word { color: var(--on-art-soft); font: var(--t-callout); white-space: nowrap; }
	.td-btn {
		flex: none; display: inline-flex; align-items: center; min-height: var(--tap); padding: 0 var(--s-2);
		border: 0; border-radius: var(--r-btn); background: transparent; color: var(--on-art);
		font: var(--t-callout); font-weight: 600; white-space: nowrap; cursor: pointer;
	}
	.td-btn:hover { background: var(--on-art-fill); }
	.td-btn.quiet { color: var(--on-art-soft); font-weight: 400; }
	.td-btn.quiet:hover { color: var(--on-art); background: var(--on-art-fill); }
</style>
