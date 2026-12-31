<script lang="ts">
	// The note that stands where the match chooser will be: items that did not come across, choosing comes in a later update.
	import { t, pluralKey, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import { chosenParts, type ImportRun } from './historyimport.ts';

	let { run }: { run: ImportRun } = $props();

	// Items that did not come across: unmatched plus failed, as the plan counts them.
	const notAdded = $derived(chosenParts(run).reduce((n, p) => n + p.unmatched + p.failed, 0));
	const line = $derived(t(pluralKey('historyimport.notAdded', notAdded), { n: notAdded.toLocaleString(appLocale()) }));
</script>

{#if notAdded > 0}
	<section class="card hold">
		<Icon name="info" size={18} />
		<div>
			<p class="t">{line}</p>
			<p class="b">{t('historyimport.matchLater')}</p>
		</div>
	</section>
{/if}

<style>
	.hold { display: flex; align-items: flex-start; gap: var(--s-3); margin: var(--s-4) 0 0; padding: var(--s-4); color: var(--text-muted); }
	.hold :global(.icon) { flex: none; margin-top: 2px; }
	.t { margin: 0; color: var(--text); font: var(--t-headline); }
	.b { margin: var(--s-1) 0 0; font: var(--t-callout); }
</style>
