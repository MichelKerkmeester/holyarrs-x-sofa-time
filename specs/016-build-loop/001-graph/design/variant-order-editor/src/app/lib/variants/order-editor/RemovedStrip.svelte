<!-- The slim strip a removed title leaves in its place, with Undo close. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';

	let { text, onundo, ondismiss }: { text: string; onundo: () => void; ondismiss: () => void } = $props();
</script>

<div class="strip" role="status">
	<span class="word">{text}</span>
	<Button size="sm" variant="secondary" onclick={onundo}>{t('requests.personalLists.undo')}</Button>
	<IconButton icon="x" size="sm" variant="plain" label={t('requests.personalLists.dismiss')} tooltip={false} onclick={ondismiss} />
</div>

<style>
	.strip {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		margin: var(--s-1) 0;
		padding: var(--s-1) var(--s-1) var(--s-1) var(--s-3);
		border: 1px dashed var(--line-strong);
		border-radius: var(--r-btn);
		/* The page ground, not a fill: the Undo button keeps its own surface-2
		   chip and stays visible against the strip in light and dark. */
		background: var(--bg);
	}
	.word {
		flex: 1;
		min-width: 0;
		font: var(--t-footnote);
		color: var(--text-muted);
		overflow-wrap: anywhere;
	}
</style>
