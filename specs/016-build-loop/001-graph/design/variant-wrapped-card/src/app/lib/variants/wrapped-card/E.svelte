<script lang="ts">
	// A split slate: each card is cut in two halves. The start half is the period's
	// art full-bleed, the end half is a solid ground with the words stacked in it,
	// and a hairline seam runs between them. Art and words each get half the card,
	// so the words never sit on the art and the art never sits under them.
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
					<span class="half art"><Skeleton shape="block" height="100%" /></span>
					<span class="half words">
						<Skeleton shape="line" width="40%" />
						<Skeleton shape="line" width="70%" />
						<Skeleton shape="line" width="55%" />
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
						<span class="half art"><Art src={card.backdrop} /></span>
						<span class="half words">
							<span class="head">
								<span class="kind">{card.kind === 'year' ? t('mediaservers.month.wrappedRow.yearly') : t('mediaservers.month.wrappedRow.monthly')}</span>
								{#if card.isNew}<span class="chip red newmark">{t('mediaservers.month.wrappedRow.new')}</span>{/if}
							</span>
							<span class="name">{card.name}</span>
							<span class="counts muted">{card.counts}</span>
						</span>
					</button>
				{:else}
					<div class="card locked">
						<span class="half art"><span class="lock"><Icon name="lock" size={20} /></span></span>
						<span class="half words">
							<span class="head">
								<span class="kind muted">{t('mediaservers.month.wrappedRow.yearly')}</span>
							</span>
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
		align-items: stretch;
	}
	.card {
		flex: 0 0 82%;
		scroll-snap-align: start;
		display: flex;
		min-width: 0;
		aspect-ratio: 2 / 1;
		border-radius: var(--r-card);
		border: 1px solid var(--line);
		background: var(--surface-1);
		overflow: hidden;
		text-align: start;
		color: var(--text);
		cursor: pointer;
	}
	@media (min-width: 768px) {
		.card {
			flex-basis: 31%;
		}
	}
	.half {
		display: block;
		min-width: 0;
		flex: 1;
	}
	.art {
		position: relative;
		background: var(--surface-2);
		border-inline-end: 1px solid var(--line);
	}
	.words {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: var(--s-1);
		padding: var(--s-4);
	}
	.head {
		display: flex;
		align-items: center;
		gap: var(--s-2);
	}
	.kind {
		font: var(--t-footnote);
		font-weight: 600;
		color: var(--accent);
	}
	.newmark {
		margin-inline-start: auto;
	}
	.name {
		font: var(--t-title3);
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
