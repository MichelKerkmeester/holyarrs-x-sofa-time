<script lang="ts">
	// The Wrapped view of one finished month: five pages over the top show's art.
	// A page whose fact is missing is left out, with its bar. Nothing moves by itself.
	import type { Snippet } from 'svelte';
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { sized } from '#lib/core/tmdb-image.ts';
	import BrandMark from '#lib/ui/BrandMark.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import { busiestDayLabel, type MonthSummary } from './month.svelte.ts';

	let {
		whose,
		heading,
		summary,
		estimated,
		actions,
		onclose
	}: {
		whose: string;
		heading: string;
		summary: MonthSummary;
		estimated: boolean;
		actions?: Snippet;
		onclose: () => void;
	} = $props();

	let dialog = $state<HTMLDialogElement>();
	let closeBtn = $state<HTMLElement>();
	let page = $state(0);
	let bgGone = $state(false);

	// The pages present, in order. A missing fact leaves its page out with its bar.
	const pages = $derived.by(() => {
		const list = ['overview'];
		if (summary.top_show) list.push('most');
		if (summary.busiest_day) list.push('busiest');
		if (summary.top_genre) list.push('genre');
		if (summary.watch_ms > 0) list.push('time');
		return list;
	});
	const total = $derived(pages.length);
	const current = $derived(pages[Math.min(page, total - 1)]);
	const top = $derived(summary.top_show);
	const bg = $derived(!bgGone && top?.backdrop ? sized(top.backdrop, 'backdrop') : '');

	$effect(() => {
		if (dialog && !dialog.open) {
			dialog.showModal();
			closeBtn?.focus();
		}
	});

	function go(delta: number) {
		const next = Math.min(Math.max(page + delta, 0), total - 1);
		if (next !== page) page = next;
	}

	function keys(e: KeyboardEvent) {
		if (!dialog) return;
		const rtl = getComputedStyle(dialog).direction === 'rtl';
		if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) {
			e.preventDefault();
			go(1);
		} else if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) {
			e.preventDefault();
			go(-1);
		}
	}

	// A tap on the end half goes forward, on the start third back. Taps on a
	// button or a link never move the page.
	function tap(e: MouseEvent) {
		if ((e.target as HTMLElement).closest('button, a')) return;
		const el = e.currentTarget as HTMLElement;
		const r = el.getBoundingClientRect();
		const rtl = getComputedStyle(el).direction === 'rtl';
		const x = (e.clientX - r.left) / r.width;
		const pos = rtl ? 1 - x : x;
		if (pos >= 0.5) go(1);
		else if (pos <= 1 / 3) go(-1);
	}
</script>

<dialog
	bind:this={dialog}
	class="wrapped"
	aria-labelledby="wrapped-heading"
	onclose={onclose}
	onclick={(e) => e.target === dialog && dialog.close()}
	onkeydown={keys}
>
	{#if bg}<img class="bg" src={bg} alt="" onerror={() => (bgGone = true)} />{/if}
	<div class="shade" aria-hidden="true"></div>
	<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
	<div class="content" onclick={tap} role="document">
		<div class="bars" aria-hidden="true">
			{#each pages as p, i (p)}<span class="bar" class:filled={i <= page}></span>{/each}
		</div>
		<header>
			<BrandMark size={26} />
			<span class="word">{t('mediaservers.month.wrapped.title')}</span>
			<span class="grow"></span>
			<IconButton bind:node={closeBtn} icon="x" label={t('mediaservers.month.wrapped.close')} onclick={() => dialog?.close()} />
		</header>
		<p class="sr-only" aria-live="polite">{t('mediaservers.month.wrapped.pageOf', { n: page + 1, total })}</p>

		{#if current === 'overview'}
			<div class="page">
				<p class="whose">{whose}</p>
				<h2 id="wrapped-heading" class="heading">{heading}</h2>
				<dl class="numbers">
					<div><dd>{summary.episodes}</dd><dt>{tn('mediaservers.month.wrapped.episodes', summary.episodes)}</dt></div>
					<div><dd>{summary.movies}</dd><dt>{tn('mediaservers.month.wrapped.movies', summary.movies)}</dt></div>
					<div><dd>{t('mediaservers.month.wrapped.hours', { n: summary.about_hours })}</dd><dt>{t('mediaservers.month.wrapped.watched')}</dt></div>
				</dl>
				<div class="tiles">
					{#if top}
						<div class="tile most">
							<span class="tile-label">{t('mediaservers.month.wrapped.mostWatched')}</span>
							<span class="most-row">
								<span class="most-art"><Poster src={top.poster || null} name={top.title} /></span>
								<span class="most-facts">
									<span class="most-name">{top.title || t('mediaservers.month.noTitle')}</span>
									<span class="muted small">{tn('mediaservers.month.wrapped.topShowPlays', top.plays)}</span>
									{#if top.title_id === 0}<span class="muted small">{t('mediaservers.month.notOnServer')}</span>{/if}
								</span>
							</span>
						</div>
					{/if}
					{#if summary.busiest_day}
						<div class="tile">
							<span class="tile-label">{t('mediaservers.month.wrapped.busiestDay')}</span>
							<span class="tile-big">{busiestDayLabel(summary.busiest_day.date)}</span>
							<span class="muted small">{tn('mediaservers.month.wrapped.busiestPlays', summary.busiest_day.plays)}</span>
						</div>
					{/if}
					{#if summary.top_genre}
						<div class="tile">
							<span class="tile-label">{t('mediaservers.month.wrapped.topGenre')}</span>
							<span class="tile-big">{summary.top_genre}</span>
						</div>
					{/if}
				</div>
			</div>
		{:else if current === 'most' && top}
			<div class="page center">
				<p class="tile-label">{t('mediaservers.month.wrapped.mostWatched')}</p>
				<span class="big-art"><Poster src={top.poster || null} name={top.title} /></span>
				<h2 id="wrapped-heading" class="fact">{top.title || t('mediaservers.month.noTitle')}</h2>
				<p class="muted">{tn('mediaservers.month.episodeCount', top.plays)}</p>
				{#if top.title_id === 0}<p class="muted small">{t('mediaservers.month.notOnServer')}</p>{/if}
			</div>
		{:else if current === 'busiest' && summary.busiest_day}
			<div class="page center">
				<p class="tile-label">{t('mediaservers.month.wrapped.busiestDay')}</p>
				<h2 id="wrapped-heading" class="fact">{busiestDayLabel(summary.busiest_day.date)}</h2>
				<p class="muted">{tn('mediaservers.month.wrapped.busiestPlays', summary.busiest_day.plays)}</p>
			</div>
		{:else if current === 'genre'}
			<div class="page center">
				<p class="tile-label">{t('mediaservers.month.wrapped.topGenre')}</p>
				<h2 id="wrapped-heading" class="fact">{summary.top_genre}</h2>
			</div>
		{:else if current === 'time'}
			<div class="page center">
				<p class="tile-label">{t('mediaservers.month.wrapped.watchTime')}</p>
				<h2 id="wrapped-heading" class="fact">{t('mediaservers.month.wrapped.hours', { n: summary.about_hours })}</h2>
				<p class="muted">{t('mediaservers.month.wrapped.watched')}</p>
				<p class="muted small">{t('mediaservers.month.wrapped.both', { episodes: tn('mediaservers.month.episodeCount', summary.episodes), movies: tn('mediaservers.month.movieCount', summary.movies) })}</p>
			</div>
		{/if}

		<footer>
			<p class="muted small">{t('mediaservers.month.wrapped.counted')}</p>
			{#if estimated}<p class="muted small">{t('mediaservers.month.wrapped.hoursEstimated')}</p>{/if}
			{@render actions?.()}
		</footer>
	</div>

	{#if page > 0}
		<span class="nav prev"><IconButton icon="chevronLeft" label={t('mediaservers.month.wrapped.previous')} variant="tinted" onclick={() => go(-1)} /></span>
	{/if}
	{#if page < total - 1}
		<span class="nav next"><IconButton icon="chevronRight" label={t('mediaservers.month.wrapped.next')} variant="tinted" onclick={() => go(1)} /></span>
	{/if}
</dialog>

<style>
	.wrapped {
		/* Fixed, not relative: a modal dialog stays on the viewport when the page
		   behind it scrolls. The absolute art inside still anchors to it. */
		position: fixed;
		padding: 0;
		border: 1px solid var(--line);
		border-radius: var(--r-modal);
		background: var(--surface-1);
		color: var(--text);
		width: min(560px, calc(100vw - 32px));
		max-width: none;
		height: min(780px, 86dvh);
		max-height: none;
		margin: auto;
		overflow: hidden;
	}
	.wrapped::backdrop {
		background: var(--scrim);
	}
	.bg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.shade {
		position: absolute;
		inset: 0;
		/* The page colour fades over the art: quiet ground under every word,
		   in light and dark, and open art in the upper band behind the big words. */
		background:
			linear-gradient(to bottom, color-mix(in oklab, var(--surface-1) 85%, transparent), transparent 28%),
			linear-gradient(
				to top,
				var(--surface-1) 40%,
				color-mix(in oklab, var(--surface-1) 90%, transparent) 72%,
				color-mix(in oklab, var(--surface-1) 55%, transparent) 88%,
				transparent
			);
	}
	.content {
		position: relative;
		display: flex;
		flex-direction: column;
		height: 100%;
		padding: var(--s-4);
		gap: var(--s-4);
	}
	.bars {
		display: flex;
		gap: var(--s-1);
	}
	.bar {
		flex: 1;
		height: var(--s-1);
		border-radius: var(--r-pill);
		background: color-mix(in oklab, var(--text) 22%, transparent);
	}
	.bar.filled {
		background: var(--text);
	}
	header {
		display: flex;
		align-items: center;
		gap: var(--s-2);
	}
	.word {
		font: var(--t-headline);
		font-weight: 600;
	}
	.grow {
		flex: 1;
	}
	.page {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: 0;
		overflow: auto;
	}
	.page.center {
		align-items: center;
		justify-content: center;
		justify-content: safe space-evenly;
		text-align: center;
		gap: var(--s-4);
	}
	.whose {
		color: var(--accent);
		font: var(--t-headline);
		font-weight: 600;
	}
	.heading {
		font: var(--t-title1);
		margin: var(--s-1) 0 var(--s-4);
	}
	.numbers {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--s-3);
		/* The free room of the page splits above the numbers and above the
		   tiles, so the parts fill the whole height instead of packing at the top. */
		margin: auto 0 0;
	}
	.numbers > div {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.numbers dd {
		font: var(--t-title1);
		margin: 0;
		order: 1;
	}
	.numbers dt {
		font: var(--t-footnote);
		color: var(--text-muted);
		order: 2;
	}
	.tiles {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--s-3);
		margin: auto 0 0;
		padding-top: var(--s-4);
	}
	.tile {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		padding: var(--s-3);
		border-radius: var(--r-card);
		background: color-mix(in oklab, var(--surface-2) 88%, transparent);
	}
	.tile.most {
		grid-column: 1 / -1;
	}
	.tile-label {
		font: var(--t-footnote);
		color: var(--text-muted);
		text-transform: uppercase;
		letter-spacing: var(--tracking-body);
	}
	.tile-big {
		font: var(--t-title2);
	}
	.most-row {
		display: flex;
		gap: var(--s-3);
		align-items: center;
	}
	.most-art {
		width: calc(var(--s-16) + var(--s-8));
		flex: none;
	}
	.most-facts {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.most-name {
		font: var(--t-title3);
	}
	.big-art {
		width: min(72%, 33vh);
	}
	.fact {
		font: var(--t-large-title);
		letter-spacing: var(--t-large-title-track);
	}
	footer {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		align-items: center;
		text-align: center;
	}
	.nav {
		position: absolute;
		top: 50%;
		transform: translateY(-50%);
	}
	.nav.prev {
		inset-inline-start: var(--s-2);
	}
	.nav.next {
		inset-inline-end: var(--s-2);
	}
	@media (max-width: 767px) {
		.wrapped {
			width: 100vw;
			height: 100dvh;
			max-height: 100dvh;
			border: 0;
			border-radius: 0;
			margin: 0;
		}
		/* On the phone the arrows stand over the free art below the pages,
		   so they never cover a tile or a line. */
		.nav {
			top: auto;
			bottom: 18%;
			transform: none;
		}
	}
</style>
