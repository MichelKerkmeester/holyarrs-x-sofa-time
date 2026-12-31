<script lang="ts">
	// The help card for open matches, shared by the variants that stand their
	// counts outside a card, so the card belongs to one family. The surface is
	// drawn from tokens, so the gallery and the real page render it the same.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import { counted } from './facts.ts';

	let { openMatches, onchoose }: { openMatches: number; onchoose?: () => void } = $props();
</script>

<section class="help">
	<div>
		<h2>{counted('historyimport.needHelp', openMatches)}</h2>
		<p>{t('historyimport.moreThanOne')}</p>
	</div>
	<Button variant="primary" size="md" onclick={() => onchoose?.()}>{t('historyimport.chooseMatches')}</Button>
</section>

<style>
	.help {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: var(--s-3);
		margin: var(--s-4) 0 0;
		padding: var(--s-4);
		border: var(--border-w) solid color-mix(in srgb, var(--wait) 40%, transparent);
		border-radius: var(--r-card);
		background: color-mix(in srgb, var(--wait) 10%, var(--surface-1));
	}
	.help h2 {
		margin: 0;
		font: var(--t-headline);
	}
	.help p {
		margin: var(--s-1) 0 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
</style>
