<script lang="ts">
	// The ten score values of one row, in four skins: keys (separate large
	// buttons), compact (even columns that fill the cell), seg (one
	// connected bar) and fill (one row of keys that stretches across the
	// whole row). One press of one value saves; the label names the title
	// and the value, as the present list does.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { StillItem } from '#lib/requests/ratings.ts';
	import { nameOf } from './types.ts';

	let {
		item,
		busy,
		onpick,
		skin = 'keys',
		cols = 10
	}: { item: StillItem; busy: boolean; onpick: (n: number) => void; skin?: 'keys' | 'compact' | 'seg' | 'fill'; cols?: number } = $props();
</script>

<span class="vals {skin}" style={`--cols: ${cols}`} role="group" aria-label={nameOf(item)}>
	{#each [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as n (n)}
		<button type="button" class="val" data-score={n} disabled={busy} aria-label={t('requests.ratings.stillScoreLabel', { name: nameOf(item), n })} onclick={() => onpick(n)}>{n}</button>
	{/each}
</span>

<style>
	.vals {
		display: flex;
		flex-wrap: wrap;
		gap: var(--s-1);
	}
	.val {
		min-width: var(--s-12);
		min-height: var(--s-12);
		padding: 0 var(--s-1);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-btn);
		background: var(--surface-2);
		color: var(--text);
		font: var(--t-headline);
		font-variant-numeric: tabular-nums;
		cursor: pointer;
	}
	.val:hover:not(:disabled) {
		border-color: var(--accent);
		color: var(--accent-text);
	}
	.val:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.val:disabled {
		opacity: var(--disabled-opacity);
		cursor: default;
	}
	/* Compact: even columns that fill the cell, so a grid of covers keeps one scale per cover. */
	.compact {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
	}
	.compact .val {
		min-width: 0;
		min-height: var(--s-10);
		font: var(--t-callout);
		font-weight: var(--weight-semibold);
	}
	@media (pointer: coarse) {
		.compact .val {
			min-height: var(--tap);
		}
	}
	/* Fill: one row of keys that stretches across the whole row, so no half of the row stays empty. */
	.fill {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
	}
	.fill .val {
		min-width: 0;
	}
	/* Seg: one connected bar, the segments sharing their edges. */
	.seg {
		flex-wrap: nowrap;
		gap: 0;
	}
	.seg .val {
		flex: 1;
		min-width: 0;
		min-height: var(--s-10);
		border-radius: 0;
		margin-inline-start: calc(-1 * var(--border-w));
		font: var(--t-callout);
		font-weight: var(--weight-semibold);
	}
	.seg .val:first-child {
		margin-inline-start: 0;
		border-start-start-radius: var(--r-btn);
		border-end-start-radius: var(--r-btn);
	}
	.seg .val:last-child {
		border-start-end-radius: var(--r-btn);
		border-end-end-radius: var(--r-btn);
	}
	.seg .val:hover:not(:disabled) {
		position: relative;
		z-index: 1;
		border-color: var(--line);
		background: var(--accent-soft);
		color: var(--accent-text);
	}
</style>
