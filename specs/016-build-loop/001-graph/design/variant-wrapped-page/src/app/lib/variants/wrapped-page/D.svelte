<script lang="ts">
	// Variant D, "Round story": one fact per page, each one inside a large
	// circle: the month's art on the first page, then the fact itself. Arrows,
	// arrow keys and a tap on either side turn the page.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { sized } from '#lib/core/tmdb-image.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { busiestDayLabel } from '#lib/mediaservers/month.svelte.ts';
	import Shell from './Shell.svelte';
	import { backdropOf, factPages } from './parts.ts';
	import type { WrappedPageProps } from './types.ts';

	let { whose, heading, summary, estimated, actions, onclose, inline = false }: WrappedPageProps = $props();

	const hid = $props.id();
	let page = $state(0);
	let gone = $state('');
	const pages = $derived(factPages(summary));
	const total = $derived(pages.length);
	const at = $derived(Math.min(page, total - 1));
	const current = $derived(pages[at]);
	const top = $derived(summary.top_show);
	const poster = $derived(top?.poster ? sized(top.poster, 'poster') : '');
	const art = $derived(backdropOf(summary) || poster);
	const picture = $derived(current === 'overview' ? art : current === 'most' ? poster : '');

	const go = (delta: number) => (page = Math.min(Math.max(at + delta, 0), total - 1));
	const rtl = (el: Element) => getComputedStyle(el).direction === 'rtl';

	function keys(e: KeyboardEvent) {
		if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
		e.preventDefault();
		go((e.key === 'ArrowRight') !== rtl(e.currentTarget as Element) ? 1 : -1);
	}

	function tap(e: MouseEvent) {
		const el = e.currentTarget as HTMLElement;
		const r = el.getBoundingClientRect();
		const x = (e.clientX - r.left) / r.width;
		go((x >= 0.5) !== rtl(el) ? 1 : -1);
	}
</script>

{#snippet bars()}
	<div class="bars" aria-hidden="true">
		{#each pages as p, i (p)}<span class:filled={i <= at}></span>{/each}
	</div>
{/snippet}

<Shell {inline} {onclose} {estimated} {actions} labelledby={hid} onkeydown={keys} top={bars}>
	<p class="sr-only" aria-live="polite">{t('mediaservers.month.wrapped.pageOf', { n: at + 1, total })}</p>
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="page" onclick={tap}>
		{#if current === 'overview'}
			<p class="whose">{whose}</p>
		{:else}
			<p class="whose">
				{t(`mediaservers.month.wrapped.${current === 'most' ? 'mostWatched' : current === 'busiest' ? 'busiestDay' : current === 'genre' ? 'topGenre' : 'watchTime'}`)}
			</p>
		{/if}

		<div class="circle" class:plain={!picture || picture === gone}>
			{#if picture && picture !== gone}
				<img src={picture} alt="" onerror={() => (gone = picture)} />
			{:else if current === 'busiest' && summary.busiest_day}
				<span class="value">{busiestDayLabel(summary.busiest_day.date)}</span>
			{:else if current === 'genre'}
				<span class="value">{summary.top_genre}</span>
			{:else if current === 'time'}
				<span class="value">{t('mediaservers.month.wrapped.hours', { n: summary.about_hours })}</span>
			{/if}
		</div>

		<div class="words">
			{#if current === 'overview'}
				<h2 id={hid}>{heading}</h2>
				<dl>
					<div><dt>{tn('mediaservers.month.wrapped.episodes', summary.episodes)}</dt><dd>{summary.episodes}</dd></div>
					<div><dt>{tn('mediaservers.month.wrapped.movies', summary.movies)}</dt><dd>{summary.movies}</dd></div>
					<div><dt>{t('mediaservers.month.wrapped.watched')}</dt><dd>{t('mediaservers.month.wrapped.hours', { n: summary.about_hours })}</dd></div>
				</dl>
			{:else if current === 'most' && top}
				<h2 id={hid}>{top.title || t('mediaservers.month.noTitle')}</h2>
				<p>{tn('mediaservers.month.wrapped.topShowPlays', top.plays)}</p>
				{#if top.title_id === 0}<p>{t('mediaservers.month.notOnServer')}</p>{/if}
			{:else}
				<h2 id={hid} class="sr-only">
					{current === 'busiest' && summary.busiest_day
						? busiestDayLabel(summary.busiest_day.date)
						: current === 'genre'
							? summary.top_genre
							: t('mediaservers.month.wrapped.hours', { n: summary.about_hours })}
				</h2>
				{#if current === 'busiest' && summary.busiest_day}
					<p class="big">{tn('mediaservers.month.wrapped.busiestPlays', summary.busiest_day.plays)}</p>
				{:else if current === 'time'}
					<p class="big">{t('mediaservers.month.wrapped.watched')}</p>
					<p>{t('mediaservers.month.wrapped.both', { episodes: tn('mediaservers.month.episodeCount', summary.episodes), movies: tn('mediaservers.month.movieCount', summary.movies) })}</p>
				{/if}
			{/if}
		</div>
	</div>
	<div class="turn">
		<span class="arrow"><IconButton icon="chevronLeft" variant="tinted" label={t('mediaservers.month.wrapped.previous')} disabled={at === 0} onclick={() => go(-1)} /></span>
		<span class="count" aria-hidden="true">{t('mediaservers.month.wrapped.pageOf', { n: at + 1, total })}</span>
		<span class="arrow"><IconButton icon="chevronRight" variant="tinted" label={t('mediaservers.month.wrapped.next')} disabled={at === total - 1} onclick={() => go(1)} /></span>
	</div>
</Shell>

<style>
	.bars {
		display: flex;
		gap: var(--s-1);
		padding: var(--s-3) var(--s-4) 0;
	}
	.bars span {
		flex: 1;
		height: var(--s-1);
		border-radius: var(--r-pill);
		background: color-mix(in oklab, var(--text) 18%, transparent);
	}
	.bars .filled {
		background: var(--text);
	}
	p,
	h2,
	dl,
	dd {
		margin: 0;
	}
	.page {
		flex: 1 0 auto;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: safe space-evenly;
		gap: var(--s-4);
		padding-inline: var(--s-5);
		text-align: center;
	}
	.whose {
		color: var(--accent-text);
		font: var(--t-headline);
	}
	.circle {
		display: grid;
		place-items: center;
		flex: none;
		width: min(76cqi, calc(var(--s-16) * 5), 36dvh);
		aspect-ratio: 1;
		border-radius: 50%;
		overflow: hidden;
		container-type: inline-size;
		background: var(--accent-soft);
	}
	.circle.plain {
		border: var(--s-2) solid var(--accent);
	}
	img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.value {
		padding: var(--s-4);
		font: var(--t-large-title);
		font-size: 15cqi;
		letter-spacing: var(--t-large-title-track);
		text-wrap-style: balance;
	}
	.words {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-2);
		width: 100%;
		min-height: calc(var(--s-16) * 2);
	}
	h2 {
		font: var(--t-large-title);
		letter-spacing: var(--t-large-title-track);
		text-wrap-style: balance;
	}
	.words p,
	dt {
		font: var(--t-subhead);
		color: var(--text-muted);
	}
	.words p.big {
		font: var(--t-title2);
		color: var(--text);
	}
	dl {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		width: 100%;
		margin-top: var(--s-2);
	}
	dl div {
		display: flex;
		flex-direction: column-reverse;
	}
	dd {
		font: var(--t-title2);
	}
	.turn {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--s-3) var(--s-4) 0;
	}
	.arrow {
		display: grid;
		place-items: center;
		min-width: var(--tap);
		min-height: var(--tap);
	}
	.count {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
</style>
