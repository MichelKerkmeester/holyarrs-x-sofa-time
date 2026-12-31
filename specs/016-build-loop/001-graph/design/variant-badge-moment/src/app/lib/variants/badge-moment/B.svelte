<!--
	Form B: a nod at the edge. The message stands as a compact card tucked into
	the bottom corner on a wide screen, with a soft dim so the page stays
	readable behind it, and as a bottom sheet on a phone. The sign sits small at
	the start of the lines and both actions ride in one compact footer. Best
	when the moment should stay out of the way of whatever she was doing.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Sign from './Sign.svelte';
	import Head from './Head.svelte';
	import Card from './Card.svelte';
	import { factsOf } from './news.ts';
	import type { BadgeMomentProps } from './types.ts';

	let { news, open = $bindable(false), inline = false }: BadgeMomentProps = $props();

	const facts = $derived(factsOf(news));
	// The present lines: the summary line, or each badge joined with its day, then the rank name.
	const lines = $derived(facts.summary ? [facts.summary] : [...facts.badges.map((b) => b.joined), ...(facts.rank ? [facts.rank] : [])]);

	// The card takes the bottom corner on a wide screen; the phone keeps the sheet's own bottom placement.
	let dlg = $state<HTMLDialogElement | null>(null);
	$effect(() => {
		dlg?.classList.add('moment-b');
	});
</script>

{#snippet body()}
	<div class="bm-row">
		<Sign name={facts.sign} disc="var(--s-10)" icon={20} />
		<div class="bm-lines">
			{#each lines as line}<p>{line}</p>{/each}
		</div>
	</div>
{/snippet}

{#snippet foot()}
	<a class="bm-see" href={to('/profile/badges')}>{t('profile.news.see')}</a>
	<Button variant="secondary" size="sm" onclick={() => (open = false)}>{t('profile.news.close')}</Button>
{/snippet}

{#snippet head()}
	<Head title={facts.title} closeLabel={t('ui.sheet.close')} />
{/snippet}

{#if inline}
	<Card {head} {foot}>
		{@render body()}
	</Card>
{:else}
	<Sheet bind:open bind:dialog={dlg} title={facts.title} size="sm" placement="bottom">
		{@render body()}
		{#snippet footer()}
			{@render foot()}
		{/snippet}
	</Sheet>
{/if}

<style>
	.bm-row {
		display: flex;
		align-items: flex-start;
		gap: var(--s-3);
		padding: var(--s-2) 0;
		text-align: start;
	}
	.bm-lines {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
		padding-top: var(--s-1);
	}
	.bm-lines p {
		margin: 0;
		font: var(--t-callout);
	}
	.bm-see {
		color: var(--accent-text);
		font: var(--t-callout);
		font-weight: 500;
		min-height: var(--tap);
		display: inline-flex;
		align-items: center;
		text-decoration: none;
	}
	/* On a wide screen the card takes the bottom corner with a gutter, and the
	   dim behind it softens so the page stays readable. No token holds the corner.
	   The selector carries .ui-sheet because the sheet scopes its own margin
	   with a hash class, which otherwise outspecifies a bare dialog.moment-b. */
	@media (min-width: 768px) {
		:global(dialog.ui-sheet.moment-b) {
			margin-block-start: auto;
			margin-block-end: var(--s-6);
			margin-inline-start: auto;
			margin-inline-end: var(--s-6);
		}
	}
	:global(:root:root dialog.moment-b::backdrop) {
		background: color-mix(in srgb, var(--scrim) 30%, transparent);
		-webkit-backdrop-filter: none;
		backdrop-filter: none;
	}
</style>
