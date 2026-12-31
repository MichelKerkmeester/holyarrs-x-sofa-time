<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { HistoryEntryView } from '#lib/mediafiles/plays.ts';
	import { entryCode, entrySource } from './day-text.ts';

	let { entry }: { entry: HistoryEntryView } = $props();
</script>

<span class="line">
	<span>{entryCode(entry)}{#if entry.rewatch}, <span class="again">{t('mediafiles.history.watchedAgain')}</span>{/if}</span>
	<span class="source">{entrySource(entry)}</span>
	{#if entry.title_id === 0}<span class="missing">{t('mediafiles.history.notOnServer')}</span>{/if}
</span>

<style>
	.line {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--s-1);
		margin-block-start: var(--s-1);
		color: var(--text-muted);
		font: var(--t-subhead);
	}
	.line > span {
		max-inline-size: 100%;
		text-wrap: pretty;
	}
	.again {
		color: var(--text);
		display: inline-block;
	}
	/* Clip the divider when its phrase wraps to the start of a line. */
	.line {
		overflow: hidden;
		column-gap: var(--s-4);
	}
	.source, .missing {
		position: relative;
	}
	.source::before, .missing::before {
		content: '·';
		position: absolute;
		inset-inline-end: 100%;
		inline-size: var(--s-4);
		text-align: center;
	}
</style>
