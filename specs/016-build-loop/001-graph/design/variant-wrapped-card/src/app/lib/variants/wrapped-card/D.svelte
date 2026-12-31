<script lang="ts">
	// A ticket stub: each card is a short wide stub with a square of the art at the
	// start edge, a dashed perforation, and the words packed in one column beside
	// it. The stubs are short, so the row shows many at once and the next one always
	// peeks in. The words sit on the card ground, never on the art.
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
					<span class="thumb"><Skeleton shape="block" height="100%" /></span>
					<span class="words">
						<Skeleton shape="line" width="30%" />
						<Skeleton shape="line" width="60%" />
						<Skeleton shape="line" width="45%" />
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
						<span class="thumb"><Art src={card.backdrop} /></span>
						<span class="words">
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
						<span class="thumb"><span class="lock"><Icon name="lock" size={18} /></span></span>
						<span class="words">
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
		flex: 0 0 78%;
		scroll-snap-align: start;
		display: flex;
		align-items: stretch;
		gap: var(--s-3);
		min-width: 0;
		padding: var(--s-3);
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
	.thumb {
		position: relative;
		display: block;
		width: var(--s-16);
		aspect-ratio: 1 / 1;
		align-self: center;
		flex: none;
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-2);
		border: 1px solid var(--line);
	}
	.words {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: var(--s-1);
		min-width: 0;
		flex: 1;
		padding-inline-start: var(--s-3);
		border-inline-start: 1px dashed var(--line-strong);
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
	.name {
		font: var(--t-headline);
	}
	.counts {
		font: var(--t-footnote);
	}
	.newmark {
		margin-inline-start: auto;
		flex: none;
	}
	.locked {
		cursor: default;
		background: var(--surface-2);
	}
	.locked .thumb {
		display: grid;
		place-items: center;
		color: var(--text-muted);
	}
	.first {
		font: var(--t-callout);
	}
</style>
