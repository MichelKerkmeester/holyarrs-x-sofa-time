<script lang="ts">
	// The question head shared by the variants that draw it as a row: the poster,
	// the finished line and the question, with the close button first in the tab
	// order. A variant with its own head draws its own snippet instead.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import type { SheetView } from './types.ts';

	let { view, inline = false }: { view: SheetView; inline?: boolean } = $props();
	const prompt = $derived(view.prompt);
</script>

{#if prompt}
	<div class="prompt-head">
		<span class="prompt-poster"><Poster src={prompt.poster} name={prompt.question} /></span>
		<div class="prompt-lines">
			<span class="prompt-done"><Icon name="check" size={16} />{prompt.finished}</span>
			<h2 class="prompt-question">{prompt.question}</h2>
		</div>
		{#if !inline}
			<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="lg" tooltip={false} onclick={view.close} data-testid="prompt-close" />
		{/if}
	</div>
{/if}

<style>
	.prompt-head { display: flex; align-items: flex-start; gap: var(--s-3); margin-bottom: var(--s-4); }
	.prompt-poster { flex: none; width: var(--s-12); }
	.prompt-lines { display: grid; gap: var(--s-1); flex: 1; min-width: 0; }
	.prompt-done { display: inline-flex; align-items: center; gap: var(--s-1); color: var(--ok-text); font: var(--t-callout); }
	.prompt-question { margin: 0; color: var(--text); font: var(--t-title3); letter-spacing: var(--t-title3-track); }
</style>
