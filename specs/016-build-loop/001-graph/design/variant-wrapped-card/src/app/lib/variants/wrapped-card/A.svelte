<script lang="ts">
	// A poster shelf: each card is a square of the period's art with the kind word,
	// the name and the counts as quiet captions below it, on the page ground. The
	// words never sit on the art, so bright, dark, missing and failed pictures all
	// stay readable, and the row reads like a shelf of pictures with captions.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { press } from '#lib/core/motion.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import { monthLabel } from '#lib/mediaservers/month.svelte.ts';
	import Art from './Art.svelte';
	import { rowData } from './row-data.ts';
	import type { WrappedRowProps } from './types.ts';

	let { onopen, busy, data }: WrappedRowProps = $props();
	const row = $derived(rowData(data));
</script>

<section class="wrapped" data-testid="wrapped-row" aria-label={t('mediaservers.month.wrappedRow.title')}>
	<h2 class="row-title">{t('mediaservers.month.wrappedRow.title')}</h2>
	{#if row.loading}
		<div class="wr-row">
			{#each [0, 1, 2] as i (i)}
				<div class="card">
					<span class="art"><Skeleton shape="block" height="100%" /></span>
					<span class="cap">
						<Skeleton shape="line" width="35%" />
						<Skeleton shape="line" width="65%" />
						<Skeleton shape="line" width="50%" />
					</span>
				</div>
			{/each}
		</div>
	{:else if row.error}
		<LoadError hasData={false} onretry={row.onretry} />
	{:else if row.cards.length === 0}
		<p class="first muted">{t('mediaservers.month.wrappedRow.firstWrapped', { month: monthLabel(row.today) })}</p>
	{:else}
		<div class="wr-row">
			{#each row.cards as card (card.key)}
				{#if card.open}
					<button
						type="button"
						class="card"
						data-testid={card.testid}
						aria-label={card.label}
						aria-busy={busy === card.period}
						disabled={busy === card.period}
						onclick={() => onopen({ kind: card.kind, period: card.period })}
						use:press={'card'}
					>
						<span class="art">
							<Art src={card.backdrop} />
							{#if card.isNew}<span class="chip red newmark">{t('mediaservers.month.wrappedRow.new')}</span>{/if}
						</span>
						<span class="cap">
							<span class="kind">{card.kind === 'year' ? t('mediaservers.month.wrappedRow.yearly') : t('mediaservers.month.wrappedRow.monthly')}</span>
							<span class="name">{card.name}</span>
							<span class="counts muted">{card.counts}</span>
						</span>
					</button>
				{:else}
					<div class="card locked">
						<span class="art"><span class="lock"><Icon name="lock" size={20} /></span></span>
						<span class="cap">
							<span class="kind muted">{t('mediaservers.month.wrappedRow.yearly')}</span>
							<span class="name">{card.name}</span>
							<span class="counts muted">{t('mediaservers.month.wrappedRow.readyOn')}</span>
						</span>
					</div>
				{/if}
			{/each}
		</div>
	{/if}
</section>

<style>
	.wrapped {
		margin-top: var(--s-5);
	}
	.row-title {
		font: var(--t-title1);
		margin-bottom: var(--s-3);
	}
	.wr-row {
		display: flex;
		gap: var(--s-3);
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		padding-bottom: var(--s-1);
	}
	.card {
		flex: 0 0 62%;
		scroll-snap-align: start;
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
		background: none;
		border: 0;
		padding: 0;
		text-align: start;
		color: var(--text);
		cursor: pointer;
	}
	@media (min-width: 768px) {
		.card {
			/* Two month cards and the year card stand whole, the next one peeks. */
			flex-basis: 31%;
		}
	}
	.art {
		position: relative;
		display: block;
		aspect-ratio: 1 / 1;
		border-radius: var(--r-card);
		overflow: hidden;
		background: var(--surface-2);
		border: 1px solid var(--line);
	}
	.newmark {
		position: absolute;
		top: var(--s-2);
		inset-inline-end: var(--s-2);
	}
	.cap {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.kind {
		font: var(--t-footnote);
		font-weight: 600;
		color: var(--accent);
	}
	.name {
		font: var(--t-headline);
	}
	.counts {
		font: var(--t-footnote);
	}
	.locked {
		cursor: default;
	}
	.locked .art {
		display: grid;
		place-items: center;
		color: var(--text-muted);
	}
	.first {
		font: var(--t-callout);
	}
</style>
