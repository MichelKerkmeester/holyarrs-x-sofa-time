<!-- The one way onward from the day sheet: Watched history, at the month of the
     shown day. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { historyHref } from './shared.ts';

	let { date, class: cls = '' }: { date: string | null; class?: string } = $props();

	const href = $derived(historyHref(date));
</script>

{#if href}<a class="link {cls}" {href}>{t('mediaservers.month.day.history')}</a>{/if}

<style>
	.link {
		color: var(--accent-text);
		font: var(--t-footnote);
		font-weight: 600;
	}
	.link:hover {
		text-decoration: underline;
	}
</style>
