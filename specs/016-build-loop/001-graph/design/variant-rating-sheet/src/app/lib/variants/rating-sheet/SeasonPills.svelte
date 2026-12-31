<script lang="ts">
	// The season choice as a quiet pill row: the whole show beside the seasons
	// with a saved row. Used by the variants whose scale speaks in separate
	// picks. Without season rows it draws nothing.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { SheetView } from './types.ts';

	let { view }: { view: SheetView } = $props();
</script>

{#if view.hasChoice}
	<div class="for">
		<span class="lbl" id="score-for">{t('requests.ratingSheet.scoreFor')}</span>
		<div class="picks" role="group" aria-labelledby="score-for">
			<button type="button" class="pick" class:on={view.cur === 0} aria-pressed={view.cur === 0} onclick={() => view.pick(0)}>{t('requests.ratingSheet.wholeShow')}</button>
			{#each view.seasonRows as r (r.season)}
				<button type="button" class="pick" class:on={view.cur === r.season} aria-pressed={view.cur === r.season} onclick={() => view.pick(r.season)}>{t('requests.ratingSheet.season', { n: r.season })}</button>
			{/each}
		</div>
	</div>
{/if}

<style>
	.for { display: grid; gap: var(--s-2); margin-bottom: var(--s-4); }
	.lbl { color: var(--text); font: var(--t-callout); font-weight: var(--weight-semibold); }
	.picks { display: flex; overflow-x: auto; gap: var(--s-1); }
	.pick {
		flex: none; min-height: var(--tap);
		padding: 0 var(--s-2);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-pill);
		background: var(--surface-2);
		color: var(--text);
		font: var(--t-subhead);
		font-weight: var(--weight-medium);
		cursor: pointer;
	}
	.pick:focus-visible { outline-offset: calc(-1 * var(--s-1)); }
	.pick.on { border-color: var(--accent); background: var(--accent-soft); color: var(--accent-text); font-weight: var(--weight-bold); }
</style>
