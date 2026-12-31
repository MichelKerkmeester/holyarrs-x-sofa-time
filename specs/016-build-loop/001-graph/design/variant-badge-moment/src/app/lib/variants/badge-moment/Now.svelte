<!--
	The present badge message, drawn so the owner can lay it beside the five new
	forms. The words, the sign, the centered column and the footer are the present
	ones; only the wrapper changes on the part page, from the modal sheet to the
	page flow. The facts come from the same derive every form reads.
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
</script>

{#snippet body()}
	<div class="bm-news">
		<Sign name={facts.sign} icon={26} />
		{#each lines as line}<p>{line}</p>{/each}
	</div>
{/snippet}

{#snippet foot()}
	<a class="bm-see" href={to('/profile/badges')}>{t('profile.news.see')}</a>
	<Button variant="secondary" onclick={() => (open = false)}>{t('profile.news.close')}</Button>
{/snippet}

{#snippet head()}
	<Head title={facts.title} closeLabel={t('ui.sheet.close')} />
{/snippet}

{#if inline}
	<Card {head} {foot}>
		{@render body()}
	</Card>
{:else}
	<Sheet bind:open title={facts.title} size="sm" placement="center">
		{@render body()}
		{#snippet footer()}
			{@render foot()}
		{/snippet}
	</Sheet>
{/if}

<style>
	.bm-news {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-2);
		text-align: center;
		padding: var(--s-2) 0;
	}
	.bm-news p {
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
</style>
