<!--
	Form C: the moment gets room. On a phone the message takes the whole screen,
	the sign large and centered with the name under it and the actions stacked
	at the foot; on a wide screen it stands as a wide stage in the middle. Best
	when one good thing deserves a breath of its own before she goes back to
	watching.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { onMount } from 'svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Sign from './Sign.svelte';
	import Head from './Head.svelte';
	import { factsOf } from './news.ts';
	import type { BadgeMomentProps } from './types.ts';

	let { news, open = $bindable(false), inline = false }: BadgeMomentProps = $props();

	const facts = $derived(factsOf(news));
	// The one badge name leads when there is one; several badges keep their joined lines.
	const single = $derived(facts.badges.length === 1 ? facts.badges[0] : null);
	const lines = $derived(facts.summary ? [facts.summary] : facts.badges.map((b) => b.joined));

	// The phone gives the moment the whole screen; a wide screen gives it a stage.
	let isPhone = $state(false);
	onMount(() => {
		const mq = matchMedia('(max-width: 767px)');
		const update = () => (isPhone = mq.matches);
		update();
		mq.addEventListener('change', update);
		return () => mq.removeEventListener('change', update);
	});
</script>

{#snippet body()}
	<div class="bm-stage-body">
		<Sign name={facts.sign} disc="var(--s-16)" icon={32} />
		{#if single}
			<p class="bm-big">{single.name}</p>
			<p class="bm-sub">{single.reached}</p>
		{:else if facts.rank}
			<p class="bm-big">{facts.rank}</p>
		{:else if facts.summary}
			<p class="bm-lead">{facts.summary}</p>
		{:else}
			{#each lines as line}<p class="bm-line">{line}</p>{/each}
		{/if}
	</div>
{/snippet}

{#snippet foot()}
	<Button variant="primary" full={isPhone} href={to('/profile/badges')}>{t('profile.news.see')}</Button>
	<Button variant="secondary" full={isPhone} onclick={() => (open = false)}>{t('profile.news.close')}</Button>
{/snippet}

{#snippet head()}
	<Head title={facts.title} closeLabel={t('ui.sheet.close')} />
{/snippet}

{#if inline}
	<div class="bm-stage">
		{@render head()}
		{@render body()}
		<div class="bm-actions">{@render foot()}</div>
	</div>
{:else}
	<Sheet bind:open title={facts.title} size={isPhone ? 'sm' : 'lg'} placement={isPhone ? 'full' : 'center'}>
		{@render body()}
		{#snippet footer()}
			{@render foot()}
		{/snippet}
	</Sheet>
{/if}

<style>
	.bm-stage-body {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-3);
		text-align: center;
		padding: var(--s-6) 0;
		margin: auto;
	}
	.bm-big {
		margin: 0;
		font: var(--t-large-title);
		letter-spacing: var(--t-large-title-track);
		text-wrap-style: balance;
	}
	.bm-sub {
		margin: 0;
		font: var(--t-callout);
		color: var(--text-muted);
	}
	.bm-line {
		margin: 0;
		font: var(--t-body);
	}
	.bm-lead {
		margin: 0;
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	/* The part page draws the stage as a card in the page flow. */
	.bm-stage {
		display: flex;
		flex-direction: column;
		width: 100%;
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-modal);
		background: var(--surface-1);
		box-shadow: var(--shadow-modal);
		padding: var(--s-4) var(--s-5) var(--s-5);
	}
	.bm-actions {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		margin-top: var(--s-4);
	}
	@media (min-width: 768px) {
		.bm-actions {
			flex-direction: row;
			justify-content: flex-end;
		}
	}
</style>
