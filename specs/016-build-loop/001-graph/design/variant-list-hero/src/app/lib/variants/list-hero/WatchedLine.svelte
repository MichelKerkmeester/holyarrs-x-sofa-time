<script lang="ts">
	// The viewer's own watched count with its bar, shared by every variant.
	// It draws nothing when the list has no titles. layout "inline" puts the bar
	// at the end of the same line as the words. align "center" centres the stack.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { pctOf } from './parts.ts';

	let {
		watched,
		total,
		layout = 'stack',
		align = 'start'
	}: { watched: number; total: number; layout?: 'stack' | 'inline'; align?: 'start' | 'center' } = $props();

	const label = $derived(t('requests.personalLists.watchedOf', { watched, total }));
</script>

{#if total > 0}
	<!-- Class names carry a wl- prefix: the app styles .bar, .stack and .label
	     globally in app.css, and a bare name here would inherit those rules. -->
	<div class="watched wl-{layout}" class:center={align === 'center'}>
		<span class="words"><b>{t('requests.personalLists.watchedCount', { watched, total })}</b> {t('requests.personalLists.watchedWord')}</span>
		<span class="meter"><ProgressBar value={pctOf(watched, total)} {label} size="sm" /></span>
	</div>
{/if}

<style>
	.watched {
		display: flex;
		gap: var(--s-2);
		min-width: 0;
	}
	.wl-stack {
		flex-direction: column;
		align-items: stretch;
	}
	.wl-inline {
		flex-direction: row;
		align-items: center;
		gap: var(--s-3);
	}
	.wl-inline .meter {
		flex: 1;
		max-width: 520px;
	}
	.center {
		align-items: center;
		text-align: center;
	}
	.center.wl-stack .meter {
		width: 100%;
		max-width: 280px;
	}
	.words {
		font: var(--t-body);
		color: var(--text-muted);
	}
	.words b {
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
		color: var(--text);
	}
</style>
