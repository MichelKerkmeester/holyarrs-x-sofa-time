<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { tileLabel } from './label.ts';
	import type { ScoreTileProps } from './types.ts';

	type Form = 'badge' | 'scale' | 'pill' | 'ring' | 'ticket';
	let { form, score, season, pending, onopen }: ScoreTileProps & { form: Form } = $props();
	const filled = $derived(!pending && score !== undefined);
	const sizes = { badge: 22, scale: 16, pill: 16, ring: 18, ticket: 18 };
</script>

<button
	type="button"
	class={form}
	class:filled
	onclick={onopen}
	aria-label={tileLabel(score, season)}
	aria-busy={pending}
	data-testid="your-score"
>
	<span class="heart" aria-hidden="true">
		{#if form === 'ring'}
			<svg class="dial" viewBox="0 0 40 40">
				<circle cx="20" cy="20" r="18" />
				{#if filled}
					<circle class="arc" cx="20" cy="20" r="18" pathLength="10"
						stroke-dasharray="{score} 10" transform="rotate(-90 20 20)" />
				{/if}
			</svg>
		{/if}
		<Icon name="heart" size={sizes[form]} />
	</span>
	<span class="caption">
		{#if pending}
			<Skeleton width="var(--s-6)" height="var(--s-2)" />
		{:else}
			{filled ? t('requests.rating.you') : t('requests.rating.rate')}
		{/if}
	</span>
	<span class="stub">
		<bdi dir="ltr" class="score">
			{#if pending}
				<Skeleton width="var(--s-4)" height="0.72em" />
			{:else}
				{score ?? '?'}
			{/if}
			<span class="out">{t('requests.rating.outOf10')}</span>
		</bdi>
	</span>
	{#if form === 'scale'}
		<span class="steps" aria-hidden="true">
			{#each Array(10) as _, i (i)}
				<span class:lit={filled && i < (score ?? 0)}></span>
			{/each}
		</span>
	{/if}
</button>

<style>
	button {
		display: inline-grid;
		align-items: center;
		align-content: center;
		column-gap: var(--s-2);
		min-block-size: var(--tap);
		min-inline-size: var(--tap);
		padding: var(--s-1) var(--s-2);
		border: 0;
		border-radius: var(--r-btn);
		background: var(--surface-2);
		color: var(--text);
		cursor: pointer;
		text-align: start;
		white-space: nowrap;
	}
	.heart {
		grid-area: heart;
		display: grid;
		place-items: center;
		color: var(--text-muted);
	}
	.filled .heart {
		color: var(--accent-text);
	}
	.filled .heart :global(svg:not(.dial)) {
		fill: currentColor;
	}
	.caption {
		grid-area: label;
		display: flex;
		align-items: center;
		min-block-size: 1lh;
		min-inline-size: var(--s-6);
		font: var(--t-caption);
		color: var(--text-muted);
	}
	.score {
		display: inline-flex;
		align-items: baseline;
		gap: calc(var(--s-1) / 2);
		font: var(--t-title2);
		letter-spacing: var(--t-title2-track);
		font-variant-numeric: tabular-nums;
		min-block-size: 1lh;
		min-inline-size: var(--s-10);
	}
	[aria-busy='true'] {
		--sk-base: color-mix(in srgb, var(--surface-2), var(--text-muted) 46%);
		--sk-hi: color-mix(in srgb, var(--surface-2), var(--text-muted) 70%);
	}
	[aria-busy='true'] .score {
		align-items: center;
	}
	.out {
		font: var(--t-footnote);
		letter-spacing: normal;
		color: var(--text-muted);
	}
	.badge {
		grid-template-areas: 'heart score' 'label label';
		padding-inline-start: 0;
		background: transparent;
	}
	.badge .caption {
		text-transform: uppercase;
	}
	.scale {
		grid-template-areas: 'heart label score' 'steps steps steps';
		column-gap: var(--s-1);
		row-gap: var(--s-1);
		padding: var(--s-2) var(--s-3);
		border-radius: var(--r-card);
	}
	.scale .score {
		margin-inline-start: var(--s-3);
		font: var(--t-title3);
	}
	.scale .caption, .pill .caption {
		font: var(--t-subhead);
		font-weight: 600;
		color: var(--text);
	}
	.steps {
		grid-area: steps;
		display: grid;
		grid-template-columns: repeat(10, 1fr);
		gap: calc(var(--s-1) / 2);
	}
	.steps span {
		block-size: var(--s-1);
		border-radius: var(--r-pill);
		background: var(--line-strong);
	}
	.steps .lit {
		background: var(--accent);
	}
	.pill {
		grid-template-areas: 'heart label score';
		column-gap: var(--s-1);
		padding-inline: var(--s-3);
		border: var(--border-w) solid var(--line-strong);
		border-radius: var(--r-pill);
		background: var(--surface-1);
	}
	.pill.filled {
		background: var(--accent-soft);
		border-color: transparent;
	}
	.pill .score {
		font: var(--t-title3);
		min-inline-size: var(--s-8);
	}
	.pill .caption {
		margin-inline-end: var(--s-1);
	}
	.ring {
		grid-template-areas: 'heart score' 'heart label';
		background: transparent;
		padding-inline-start: 0;
	}
	.ring .heart {
		position: relative;
		inline-size: var(--s-10);
		block-size: var(--s-10);
	}
	.dial {
		position: absolute;
		inset: 0;
		inline-size: 100%;
		fill: none;
		stroke: var(--line-strong);
		stroke-width: 3;
	}
	.arc {
		stroke: var(--accent);
		stroke-linecap: round;
	}
	.ticket {
		--stub: var(--s-12);
		grid-template-areas: 'heart stub' 'label stub';
		grid-template-columns: minmax(var(--stub), max-content) auto;
		column-gap: 0;
		padding: 0;
	}
	.ticket.filled {
		background: var(--accent-soft);
	}
	.ticket .caption {
		justify-content: center;
		padding-inline: var(--s-2);
	}
	.ticket.filled .caption {
		color: var(--accent-text);
	}
	.ticket .heart { padding-block-start: var(--s-2); }
	.ticket .caption { padding-block-end: var(--s-2); }
	.stub { display: grid; grid-area: score; }
	.ticket .stub {
		grid-area: stub;
		position: relative;
		align-self: stretch;
		display: grid;
		align-items: center;
		padding-inline: var(--s-3);
	}
	.ticket .score {
		font: var(--t-title1);
	}
	.ticket .stub::before {
		content: '';
		position: absolute;
		inset-inline-start: 0;
		inset-block: var(--s-2);
		border-inline-start: var(--border-w) dashed var(--line-strong);
	}
	.ticket .stub::after {
		content: '';
		position: absolute;
		inset-inline-start: calc(-1 * var(--s-1));
		inset-block: 0;
		inline-size: var(--s-2);
		background: radial-gradient(circle at top, var(--bg) var(--s-1), transparent var(--s-1)),
			radial-gradient(circle at bottom, var(--bg) var(--s-1), transparent var(--s-1));
	}
	@media (hover: hover) {
		button:hover, .pill.filled:hover {
			background: var(--surface-3);
		}
	}
	button:active, .pill.filled:active {
		background: var(--accent-soft);
	}
	button:focus-visible {
		outline: var(--border-w) solid transparent;
		box-shadow: var(--focus-ring);
	}
</style>
