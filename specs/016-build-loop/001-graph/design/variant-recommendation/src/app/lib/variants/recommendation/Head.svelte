<!-- The head of the block: the title and the count that opens the full list,
     on one line, so the button never falls alone onto its own line. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';

	let {
		hid,
		count,
		onopen,
		inline = false,
		expanded = false
	}: {
		hid: string;
		count: string;
		onopen: () => void;
		/** The list opens in the page flow instead of a sheet. */
		inline?: boolean;
		expanded?: boolean;
	} = $props();
</script>

<header class="rd-head">
	<h2 id={hid}>{t('profiles.recommend.toYou')}</h2>
	<button
		class="rd-count"
		type="button"
		aria-haspopup={inline ? undefined : 'dialog'}
		aria-expanded={inline ? expanded : undefined}
		onclick={onopen}
	>
		{count}<Icon name={inline && expanded ? 'chevronDown' : 'chevronRight'} size={15} />
		<span class="sr-only"> {t('profiles.recommend.toYou')}</span>
	</button>
</header>

<style>
	/* No wrap on the head: the count stays beside the title on one line, and
	   the title wraps inside its own share instead of pushing the button down
	   alone onto its own line. */
	.rd-head { display: flex; flex-wrap: nowrap; align-items: center; justify-content: space-between; gap: var(--s-4); margin-bottom: var(--s-3); }
	h2 { font: var(--t-title2); letter-spacing: var(--t-title2-track); min-width: 0; }
	.rd-count {
		display: inline-flex; align-items: center; gap: var(--s-1); flex: none;
		min-height: var(--tap); padding-inline: var(--s-2);
		border-radius: var(--r-sm); background: none; border: none; cursor: pointer;
		color: var(--accent-text); font: var(--t-callout); font-weight: 500;
	}
	.rd-count:hover { text-decoration: underline; text-underline-offset: 3px; }
	.rd-count:focus-visible { outline: none; box-shadow: var(--focus-ring); }
</style>
