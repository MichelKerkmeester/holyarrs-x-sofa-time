<script lang="ts">
	// The Wrapped row: one card per finished month and year, newest first.
	// A card opens its Wrapped view. The running year stays locked until January,
	// when the year that just ended opens in its place.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { sized } from '#lib/core/tmdb-image.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import { browserTimeZone, currentMonth, monthLabel } from './month.svelte.ts';
	import { wrappedState, loadWrapped, rowCards } from './wrapped.svelte.ts';

	let {
		onopen,
		busy
	}: {
		onopen: (card: { kind: 'month' | 'year'; period: string }) => void;
		busy: string | null;
	} = $props();

	const tz = browserTimeZone();
	const today = $derived(currentMonth());
	const cards = $derived(wrappedState.answer ? rowCards(wrappedState.answer, today) : []);

	// Art that fails to load leaves a plain ground, like a card without art.
	let gone = $state<string[]>([]);
</script>

<section class="wrapped" data-testid="wrapped-row" aria-label={t('mediaservers.month.wrappedRow.title')}>
	<h2 class="row-title">{t('mediaservers.month.wrappedRow.title')}</h2>
	{#if wrappedState.loading && !wrappedState.answer}
		<div class="wr-row">
			{#each [0, 1, 2] as i (i)}
				<div class="wr-card wr-sk"><Skeleton shape="block" height="100%" /></div>
			{/each}
		</div>
	{:else if wrappedState.error && !wrappedState.answer}
		<LoadError hasData={false} onretry={() => void loadWrapped(tz)} />
	{:else if cards.length === 0}
		<p class="first muted">{t('mediaservers.month.wrappedRow.firstWrapped', { month: monthLabel(today) })}</p>
	{:else}
		<div class="wr-row">
			{#each cards as card (card.key)}
				{#if card.open}
					<button
						type="button"
						class="wr-card"
						data-testid={card.testid}
						aria-label={card.label}
						aria-busy={busy === card.period}
						disabled={busy === card.period}
						onclick={() => onopen({ kind: card.kind, period: card.period })}
					>
						{#if card.backdrop && !gone.includes(card.backdrop)}
							<img class="bg" src={sized(card.backdrop, 'backdrop')} alt="" onerror={() => (gone = [...gone, card.backdrop])} />
							<span class="shade" aria-hidden="true"></span>
						{/if}
						{#if card.isNew}
							<span class="chip red newmark">{t('mediaservers.month.wrappedRow.new')}</span>
						{/if}
						<span class="text">
							<span class="kind">{card.kind === 'year' ? t('mediaservers.month.wrappedRow.yearly') : t('mediaservers.month.wrappedRow.monthly')}</span>
							<span class="name">{card.name}</span>
							<span class="counts">{card.counts}</span>
						</span>
					</button>
				{:else}
					<div class="wr-card locked">
						<span class="lock"><Icon name="lock" size={18} /></span>
						<span class="text">
							<span class="kind-muted">{t('mediaservers.month.wrappedRow.yearly')}</span>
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
	.wr-card {
		position: relative;
		flex: 0 0 82%;
		aspect-ratio: var(--wide-ratio);
		scroll-snap-align: start;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		padding: var(--s-4);
		border-radius: var(--r-card);
		overflow: hidden;
		background: var(--surface-1);
		color: var(--text);
		text-align: start;
	}
	@media (min-width: 768px) {
		.wr-card {
			/* Two month cards and the year card stand whole on a desktop. */
			flex-basis: 32%;
		}
	}
	.bg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	/* The card's own ground fades over the art under the words, so the small
	   red kind word stays readable on bright art and no seam shows at the edge. */
	.shade {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			to top,
			var(--surface-1) 42%,
			color-mix(in oklab, var(--surface-1) 85%, transparent) 75%,
			transparent 95%
		);
	}
	/* The New mark is the app's own status chip with its accent dot. */
	.newmark {
		position: absolute;
		top: var(--s-3);
		inset-inline-end: var(--s-3);
	}
	.text {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.kind {
		font: var(--t-footnote);
		font-weight: 600;
		color: var(--accent);
	}
	.kind-muted {
		font: var(--t-footnote);
		font-weight: 600;
		color: var(--text-muted);
	}
	.name {
		font: var(--t-title2);
	}
	.counts {
		font: var(--t-footnote);
	}
	.locked {
		background: var(--surface-2);
		cursor: default;
	}
	.lock {
		position: absolute;
		top: var(--s-3);
		inset-inline-end: var(--s-3);
		display: inline-flex;
		color: var(--text-muted);
	}
	.wr-sk {
		display: block;
		padding: 0;
		background: none;
	}
	.first {
		font: var(--t-callout);
	}
</style>
