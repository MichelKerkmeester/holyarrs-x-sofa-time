<script lang="ts">
	// The one save action every variant draws the same way: the count on the
	// button promises what the press does, it waits disabled at zero, turns busy
	// while it saves, and a failed save says so right above it. On a phone the bar
	// sits fixed above the tab bar; on a desk it stands at the end of the list.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import { counted, pickedCount } from './shared.ts';
	import type { ImportMatch } from '#lib/historyimport/historyimport.ts';

	let {
		matches,
		picks,
		saving,
		saveError,
		onsave,
		wide = false
	}: {
		matches: ImportMatch[];
		picks: Record<number, string>;
		saving: boolean;
		saveError: boolean;
		onsave: () => void;
		wide?: boolean;
	} = $props();

	const picked = $derived(pickedCount(matches, picks));
</script>

<div class="savebar" class:wide>
	{#if saveError}<p class="err" role="alert">{t('historyimport.match.error')}</p>{/if}
	<div class="row">
		<Button variant="primary" size="lg" busy={saving} disabled={!picked} onclick={onsave}>{counted('historyimport.match.save', picked)}</Button>
	</div>
</div>

<style>
	.savebar { margin-top: var(--s-4); padding-top: var(--s-4); border-top: var(--border-w) solid var(--line); }
	.row { display: flex; justify-content: flex-end; }
	.wide .row :global(.ui-btn) { width: 100%; }
	.err { margin: 0 0 var(--s-3); color: var(--fail-text); font: var(--t-callout); }
	@media (max-width: 767px) {
		/* Fixed above the tab bar, like the other steps of this page. */
		.savebar { position: fixed; inset-inline: 0; bottom: calc(var(--tabbar, 60px) + env(safe-area-inset-bottom, 0px)); z-index: 20; margin: 0; padding: var(--s-2) var(--gutter); background: var(--bg); border-top: var(--border-w) solid var(--line); }
		.err { margin: 0 0 var(--s-2); }
	}
</style>
