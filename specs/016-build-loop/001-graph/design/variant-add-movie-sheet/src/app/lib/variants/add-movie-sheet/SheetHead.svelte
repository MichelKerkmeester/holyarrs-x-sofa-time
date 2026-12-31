<script lang="ts">
	// The header row of the forms that keep the app's own sheet head: the title and
	// the close button, in the look of the Sheet part's own header.
	import IconButton from '#lib/ui/IconButton.svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';

	let { title, onclose }: { title: string; onclose?: () => void } = $props();
</script>

<header class="head">
	<h2>{title}</h2>
	<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="sm" tooltip={false} onclick={() => onclose?.()} />
</header>

<style>
	.head {
		display: flex;
		align-items: flex-start;
		gap: var(--s-3);
		padding: var(--s-4) var(--s-4) var(--s-2) var(--s-5);
	}
	h2 {
		flex: 1;
		min-width: 0;
		margin: 0;
		padding-top: var(--s-1);
		color: var(--text);
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
		overflow-wrap: anywhere;
	}
	/* The close button keeps a full touch target on a phone. */
	@media (pointer: coarse) {
		.head :global(.ui-ibtn) {
			width: var(--tap);
			height: var(--tap);
		}
	}
</style>
