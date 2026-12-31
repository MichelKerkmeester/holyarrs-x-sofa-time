<script lang="ts">
	// The facts line of one movie, shared by the forms that stack text under
	// or beside the poster: the year, the state word, and the bySelf line of a
	// movie not out yet. A form that rides its action on this line passes it
	// as the tail snippet, so the action never stands alone on a line.
	import type { Snippet } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { MovieRow } from './types.ts';

	let { row, tail }: { row: MovieRow; tail?: Snippet } = $props();
</script>

<p class="mv-facts">
	{#if row.year}<span>{row.year}</span>{/if}
	{#if row.year && row.stateWord}<span class="mv-dot" aria-hidden="true"> · </span>{/if}
	{#if row.stateWord}<span>{row.stateWord}</span>{/if}
	{#if tail}{@render tail()}{/if}
</p>
{#if row.bySelf}<p class="mv-byself">{t('watch.movies.bySelf')}</p>{/if}

<style>
	.mv-facts {
		color: var(--text-muted);
		font: var(--t-footnote);
		overflow-wrap: anywhere;
	}
	.mv-dot {
		color: var(--text-faint);
	}
	.mv-byself {
		color: var(--text-muted);
		font: var(--t-footnote);
		overflow-wrap: anywhere;
	}
</style>
