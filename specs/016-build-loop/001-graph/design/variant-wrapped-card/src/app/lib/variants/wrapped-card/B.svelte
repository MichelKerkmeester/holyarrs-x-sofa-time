<script lang="ts">
	// A calendar page: each card is a paper page whose big title is the period
	// itself, with the two counts as figures and a small square of the art stamped
	// in the top corner. The period leads, the art is a stamp, and the words sit on
	// the page ground, so every kind of picture stays readable.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { press } from '#lib/core/motion.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import { monthLabel } from '#lib/mediaservers/month.svelte.ts';
	import Art from './Art.svelte';
	import Figure from './Figure.svelte';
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
					<span class="top">
						<span class="stamp"><Skeleton shape="block" height="100%" /></span>
						<Skeleton shape="line" width="30%" />
					</span>
					<Skeleton shape="line" width="75%" />
					<span class="figs">
						<Skeleton shape="line" width="30%" />
						<Skeleton shape="line" width="30%" />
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
						<span class="top">
							<span class="stamp"><Art src={card.backdrop} /></span>
							<span class="kind">{card.kind === 'year' ? t('mediaservers.month.wrappedRow.yearly') : t('mediaservers.month.wrappedRow.monthly')}</span>
							{#if card.isNew}<span class="chip red newmark">{t('mediaservers.month.wrappedRow.new')}</span>{/if}
						</span>
						<span class="name">{card.name}</span>
						<span class="figs">
							<Figure n={card.episodes} kind="episodes" />
							<Figure n={card.movies} kind="movies" />
						</span>
					</button>
				{:else}
					<div class="card locked">
						<span class="top">
							<span class="stamp"><span class="lock"><Icon name="lock" size={18} /></span></span>
							<span class="kind muted">{t('mediaservers.month.wrappedRow.yearly')}</span>
						</span>
						<span class="name">{card.name}</span>
						<span class="ready muted">{t('mediaservers.month.wrappedRow.readyOn')}</span>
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
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
		padding: var(--s-4);
		border-radius: var(--r-card);
		border: 1px solid var(--line);
		background: var(--surface-1);
		text-align: start;
		color: var(--text);
		cursor: pointer;
	}
	@media (min-width: 768px) {
		.card {
			flex-basis: 31%;
		}
	}
	.top {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		min-width: 0;
	}
	.stamp {
		position: relative;
		display: block;
		width: var(--s-12);
		aspect-ratio: 1 / 1;
		flex: none;
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-2);
		border: 1px solid var(--line);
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
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
		text-wrap-style: balance;
	}
	.figs {
		display: flex;
		gap: var(--s-6);
		margin-top: auto;
	}
	.ready {
		font: var(--t-footnote);
		margin-top: auto;
	}
	.locked {
		cursor: default;
		background: var(--surface-2);
	}
	.locked .stamp {
		display: grid;
		place-items: center;
		color: var(--text-muted);
	}
	.first {
		font: var(--t-callout);
	}
</style>
