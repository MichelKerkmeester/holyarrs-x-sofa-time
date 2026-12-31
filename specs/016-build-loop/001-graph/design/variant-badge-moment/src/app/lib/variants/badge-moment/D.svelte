<!--
	Form D: the moment speaks in the voice of the app's own notices. An inverse
	bar anchored at the top, the sign and the title in one row with the close
	beside them, the lines under, and both actions inline at the end. No footer,
	no centered column. Best when the news should read like the app talking to
	her, quiet and brief, not like a card that arrived.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { factsOf } from './news.ts';
	import type { BadgeMomentProps } from './types.ts';

	let { news, open = $bindable(false), inline = false }: BadgeMomentProps = $props();

	const facts = $derived(factsOf(news));
	// The present lines: the summary line, or each badge joined with its day, then the rank name.
	const lines = $derived(facts.summary ? [facts.summary] : [...facts.badges.map((b) => b.joined), ...(facts.rank ? [facts.rank] : [])]);

	// The bar paints itself inverse; the sheet's own surface steps aside for it.
	let dlg = $state<HTMLDialogElement | null>(null);
	$effect(() => {
		dlg?.classList.add('moment-d');
	});
</script>

{#snippet bar()}
	<div class="bm-bar">
		<div class="bm-top">
			<span class="bm-dsign" aria-hidden="true"><Icon name={facts.sign} size={20} /></span>
			<h2 class="bm-title">{facts.title}</h2>
			<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="sm" tooltip={false} onclick={() => (open = false)} />
		</div>
		<div class="bm-lines">
			{#each lines as line}<p>{line}</p>{/each}
		</div>
		<div class="bm-actions">
			<Button variant="primary" size="sm" href={to('/profile/badges')}>{t('profile.news.see')}</Button>
			<Button variant="secondary" size="sm" onclick={() => (open = false)}>{t('profile.news.close')}</Button>
		</div>
	</div>
{/snippet}

{#if inline}
	<div class="bm-frame">{@render bar()}</div>
{:else}
	<Sheet bind:open bind:dialog={dlg} title={facts.title} hideTitle size="sm" placement="top">
		{@render bar()}
	</Sheet>
{/if}

<style>
	.bm-bar {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		text-align: start;
	}
	.bm-top {
		display: flex;
		align-items: center;
		gap: var(--s-2);
	}
	.bm-dsign {
		flex: none;
		display: grid;
		place-items: center;
		color: var(--inverse-text);
	}
	.bm-title {
		flex: 1;
		min-width: 0;
		margin: 0;
		font: var(--t-headline);
		color: var(--inverse-text);
	}
	.bm-lines {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.bm-lines p {
		margin: 0;
		font: var(--t-callout);
		color: var(--inverse-text);
	}
	.bm-actions {
		display: flex;
		justify-content: flex-end;
		flex-wrap: wrap;
		gap: var(--s-2);
		margin-top: var(--s-1);
	}
	/* The part page draws the bar as a card in the page flow, inverse like the real one. */
	.bm-frame {
		width: 100%;
		border-radius: var(--r-panel);
		background: var(--inverse);
		color: var(--inverse-text);
		box-shadow: var(--shadow-modal);
		padding: var(--s-3) var(--s-4);
	}
	/* The real bar: the sheet's surface and body padding step aside for the inverse bar.
	   The tokens paint the sheet surface with !important at a high specificity, so
	   this rule carries five :root and .ui-sheet to outspecify it. */
	:global(:root:root:root:root:root dialog.ui-sheet.moment-d) {
		background: var(--inverse) !important;
		background-image: none !important;
		color: var(--inverse-text);
	}
	:global(dialog.ui-sheet.moment-d .body) {
		padding: var(--s-3) var(--s-4);
	}
</style>
