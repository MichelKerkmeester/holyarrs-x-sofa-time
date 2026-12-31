<script lang="ts">
	// The See all action, kept in one part so every variant words and places
	// it the same way: beside a heading, never alone on its own line.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';

	let { onclick }: { onclick: () => void } = $props();
</script>

<button type="button" class="seeall" {onclick}>{t('ui.shelf.seeAll')}</button>

<style>
	.seeall {
		min-height: var(--tap);
		padding: 0 var(--s-1);
		border: 0;
		background: none;
		color: var(--text-muted);
		font: var(--t-subhead);
		font-weight: 600;
		cursor: pointer;
	}
	.seeall:hover { color: var(--text); }
	.seeall:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
</style>
