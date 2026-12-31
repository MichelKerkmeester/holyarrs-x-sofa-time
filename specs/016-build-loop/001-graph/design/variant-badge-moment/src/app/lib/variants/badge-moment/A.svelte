<!--
	Form A: the name carries the moment. Each new badge stands as a row with a
	small sign disc at the start and its name in large type beside it, the day
	a quiet line under the name; a level stands the same way with its rank sign
	and rank name. The words are the present ones, only the hierarchy changes:
	the name leads, the title steps back into the header. Best when the moment
	should feel noticed through the words, not through decoration.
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
				<Sign name="star" icon={24} />
				<div class="bm-text">
					<p class="bm-name">{b.name}</p>
					<p class="bm-sub">{b.reached}</p>
				</div>
			</div>
		{/each}
		{#if facts.rank}
			<div class="bm-row">
				<Sign name={facts.sign} icon={24} />
				<div class="bm-text">
					<p class="bm-name">{facts.rank}</p>
				</div>
			</div>
		{/if}
		{#if facts.summary}
			<div class="bm-row">
				<Sign name="star" icon={24} />
				<div class="bm-text">
					<p class="bm-lead">{facts.summary}</p>
				</div>
			</div>
		{/if}
	</div>
{/snippet}

{#snippet foot()}
	<Button variant="primary" href={to('/profile/badges')}>{t('profile.news.see')}</Button>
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
	.bm-rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-4);
		padding: var(--s-2) 0;
	}
	.bm-row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		text-align: start;
	}
	.bm-text {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.bm-name {
		margin: 0;
		font: var(--t-title2);
		letter-spacing: var(--t-title2-track);
	}
	.bm-sub {
		margin: 0;
		font: var(--t-callout);
		color: var(--text-muted);
	}
	.bm-lead {
		margin: 0;
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
</style>
