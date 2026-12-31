<!--
	Form E: the moment reads like the page it points to. The news stands as
	ruled rows, the way the badges page keeps them: a small sign at the start of
	each row, the day small and muted above the name, a hairline between rows.
	A level stands as one row with its rank sign and rank name, a summary as one
	line. Best when the moment should feel matter-of-fact, one more line in the
	record she already knows.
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
</script>

{#snippet body()}
	<div class="bm-rows">
		{#each facts.badges as b (b.name)}
			<div class="bm-row">
				<Sign name="star" disc="var(--s-8)" icon={16} />
				<div class="bm-text">
					<p class="bm-date">{b.reached}</p>
					<p class="bm-name">{b.name}</p>
				</div>
			</div>
		{/each}
		{#if facts.rank}
			<div class="bm-row">
				<Sign name={facts.sign} disc="var(--s-8)" icon={16} />
				<div class="bm-text">
					<p class="bm-name">{facts.rank}</p>
				</div>
			</div>
		{/if}
		{#if facts.summary}
			<div class="bm-row">
				<Sign name="star" disc="var(--s-8)" icon={16} />
				<div class="bm-text">
					<p class="bm-name">{facts.summary}</p>
				</div>
			</div>
		{/if}
	</div>
{/snippet}

{#snippet foot()}
	<Button variant="secondary" href={to('/profile/badges')}>{t('profile.news.see')}</Button>
	<Button variant="plain" onclick={() => (open = false)}>{t('profile.news.close')}</Button>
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
	.bm-rows {
		display: flex;
		flex-direction: column;
		padding: var(--s-2) 0;
	}
	.bm-row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding-block: var(--s-3);
		text-align: start;
	}
	.bm-row + .bm-row {
		border-block-start: var(--border-w) solid var(--line);
	}
	.bm-text {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.bm-date {
		margin: 0;
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.bm-name {
		margin: 0;
		font: var(--t-headline);
	}
</style>
