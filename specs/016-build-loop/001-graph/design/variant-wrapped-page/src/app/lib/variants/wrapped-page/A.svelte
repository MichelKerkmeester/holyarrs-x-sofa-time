<script lang="ts">
	// Variant A, "Big number": one red poster inside the page margin. The hours
	// are set huge, the two counts under them, then the other facts as ruled
	// lines. It needs no art to look finished.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import Poster from '#lib/ui/Poster.svelte';
	import { busiestDayLabel } from '#lib/mediaservers/month.svelte.ts';
	import Shell from './Shell.svelte';
	import type { WrappedPageProps } from './types.ts';

	let { whose, heading, summary, estimated, actions, onclose, inline = false }: WrappedPageProps = $props();

	const hid = $props.id();
	const top = $derived(summary.top_show);
</script>

<Shell {inline} {onclose} {estimated} {actions} labelledby={hid}>
	<div class="poster">
		<div>
			<p class="whose">{whose}</p>
			<h2 id={hid}>{heading}</h2>
		</div>
		<p class="hero">
			<span class="figure">{t('mediaservers.month.wrapped.hours', { n: summary.about_hours })}</span>
			<span class="soft">{t('mediaservers.month.wrapped.watched')}</span>
		</p>
		<dl class="counts">
			<div><dt class="soft">{tn('mediaservers.month.wrapped.episodes', summary.episodes)}</dt><dd>{summary.episodes}</dd></div>
			<div><dt class="soft">{tn('mediaservers.month.wrapped.movies', summary.movies)}</dt><dd>{summary.movies}</dd></div>
		</dl>
		{#if top || summary.busiest_day || summary.top_genre}
			<dl class="facts">
				{#if top}
					<div>
						<dt class="soft">{t('mediaservers.month.wrapped.mostWatched')}</dt>
						<dd>
							<strong>{top.title || t('mediaservers.month.noTitle')}</strong>
							<span class="soft">{tn('mediaservers.month.wrapped.topShowPlays', top.plays)}</span>
							{#if top.title_id === 0}<span class="soft">{t('mediaservers.month.notOnServer')}</span>{/if}
						</dd>
						<dd class="thumb"><Poster src={top.poster || null} name={top.title} /></dd>
					</div>
				{/if}
				{#if summary.busiest_day}
					<div>
						<dt class="soft">{t('mediaservers.month.wrapped.busiestDay')}</dt>
						<dd>
							<strong>{busiestDayLabel(summary.busiest_day.date)}</strong>
							<span class="soft">{tn('mediaservers.month.wrapped.busiestPlays', summary.busiest_day.plays)}</span>
						</dd>
					</div>
				{/if}
				{#if summary.top_genre}
					<div>
						<dt class="soft">{t('mediaservers.month.wrapped.topGenre')}</dt>
						<dd><strong>{summary.top_genre}</strong></dd>
					</div>
				{/if}
			</dl>
		{/if}
	</div>
</Shell>

<style>
	.poster {
		flex: 1 0 auto;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--s-4);
		margin-inline: var(--s-4);
		padding: var(--s-5);
		border-radius: var(--r-card);
		background: var(--accent-fill);
		color: var(--text-on-red);
	}
	p,
	dl,
	dd,
	h2 {
		margin: 0;
	}
	.soft {
		font: var(--t-subhead);
		color: color-mix(in oklab, var(--text-on-red) 88%, transparent);
	}
	.whose {
		font: var(--t-headline);
	}
	h2 {
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
	}
	.hero {
		display: flex;
		flex-direction: column;
	}
	.figure {
		font: var(--t-large-title);
		font-size: min(calc(var(--s-16) * 2 + var(--s-4)), 30cqi);
		line-height: 0.95;
		letter-spacing: var(--tracking-display);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.counts {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--s-4);
	}
	.counts > div {
		display: flex;
		flex-direction: column-reverse;
	}
	.counts dd {
		font: var(--t-large-title);
		letter-spacing: var(--t-large-title-track);
	}
	.facts > div {
		display: grid;
		grid-template-columns: 1fr auto;
		column-gap: var(--s-3);
		align-content: center;
		padding-block: var(--s-3);
		border-top: var(--border-w) solid color-mix(in oklab, var(--text-on-red) 32%, transparent);
	}
	.facts > div:last-child {
		padding-bottom: 0;
	}
	.facts dt,
	.facts dd {
		grid-column: 1;
	}
	.facts dd {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--s-2);
		min-width: 0;
	}
	.facts strong {
		font: var(--t-title3);
	}
	.facts dd.thumb {
		display: block;
		grid-column: 2;
		grid-row: 1 / span 2;
		align-self: center;
		width: var(--s-12);
	}
</style>
