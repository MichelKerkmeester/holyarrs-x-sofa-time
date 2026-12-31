<script lang="ts">
	// Big numbers: each card leads with the two counts as large figures with quiet
	// words, the period small above them, and the art as a full-height spine at the
	// start edge. A number carries the card while the label stays quiet, and the
	// words sit on the card ground, never on the art.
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
					<span class="spine"><Skeleton shape="block" height="100%" /></span>
					<span class="body">
						<Skeleton shape="line" width="45%" />
						<span class="figs">
							<Skeleton shape="line" width="40%" />
							<Skeleton shape="line" width="40%" />
						</span>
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
						<span class="spine"><Art src={card.backdrop} /></span>
						<span class="body">
							<span class="head">
								<span class="kind">{card.kind === 'year' ? t('mediaservers.month.wrappedRow.yearly') : t('mediaservers.month.wrappedRow.monthly')}</span>
								{#if card.isNew}<span class="chip red newmark">{t('mediaservers.month.wrappedRow.new')}</span>{/if}
							</span>
							<span class="name">{card.name}</span>
							<span class="figs">
								<Figure n={card.episodes} kind="episodes" size="lg" />
								<Figure n={card.movies} kind="movies" size="lg" />
							</span>
						</span>
					</button>
				{:else}
					<div class="card locked">
						<span class="spine"><span class="lock"><Icon name="lock" size={18} /></span></span>
						<span class="body">
							<span class="head">
								<span class="kind muted">{t('mediaservers.month.wrappedRow.yearly')}</span>
							</span>
							<span class="name">{card.name}</span>
							<span class="ready muted">{t('mediaservers.month.wrappedRow.readyOn')}</span>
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
	.spine {
		position: relative;
		display: block;
		width: var(--s-16);
		flex: none;
		background: var(--surface-2);
		border-inline-end: 1px solid var(--line);
	}
	.body {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
		flex: 1;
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
		font: var(--t-subhead);
		color: var(--text-muted);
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
	}
	.locked .spine {
		display: grid;
		place-items: center;
		color: var(--text-muted);
	}
	.first {
		font: var(--t-callout);
	}
</style>
