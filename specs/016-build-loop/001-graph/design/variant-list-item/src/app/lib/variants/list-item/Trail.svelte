<!-- Where the title is (a word), or the one press that sends it (a button). -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import type { ListItemProps } from './types.ts';

	let {
		item,
		word = '',
		action = null,
		onaction,
		variant = 'secondary',
		full = false
	}: Pick<ListItemProps, 'item' | 'word' | 'action' | 'onaction'> & { variant?: 'secondary' | 'plain'; full?: boolean } = $props();
</script>

{#if action}
	<span class="action" class:full>
		<Button size="sm" {variant} {full} icon={action === 'download' ? 'download' : 'wish'} onclick={() => onaction?.(item)}>
			{action === 'download' ? t('requests.personalLists.download') : t('requests.personalLists.request')}
		</Button>
	</span>
{:else if word}
	<span class="word">{word}</span>
{/if}

<style>
	.action {
		display: flex;
		max-width: 100%;
	}
	.action.full {
		width: 100%;
	}
	.action :global(.ui-btn) {
		min-height: var(--tap);
	}
	.word {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
</style>
