<script lang="ts">
	// One show in the Up next poster grid: poster with a progress line on its bottom edge,
	// the show name, the next episode, the aired count with a bar and the server state.
	// Below 768 px the card keeps only the poster, its line and the short code.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { leftAfterNext, progressPercent, stateKey, watchCode, type UpNextShow } from './watch-view.ts';

	let { show, showWord = false }: { show: UpNextShow; showWord?: boolean } = $props();

	const href = $derived(to(`/library/${show.title_id}`));
	const code = $derived(watchCode(show));
	const left = $derived(leftAfterNext(show));
	const pct = $derived(progressPercent(show.watched, show.total));
	const count = $derived(t('watch.progress', { watched: show.watched, total: show.total }));
	const word = $derived(t(stateKey(show.next.state)));
	// The card is one link and one tab stop. Its name carries what the phone card hides.
	const aria = $derived(
		left > 0 ? t('watch.cardAria', { name: show.name, code, n: left }) : t('watch.cardAriaLast', { name: show.name, code })
	);
</script>

<article class="cell" class:words={showWord} data-testid="up-next-cell">
	<!-- Not the global .card class: that draws a frame with padding around the
	     poster. The Library grid draws the poster edge to edge, words below. -->
	<a class="open" {href} aria-label={aria}>
		<span class="pic">
			<Poster src={show.poster} name={show.name} />
			<span class="edge" aria-hidden="true">
				<ProgressBar value={pct} label={count} size="sm" tone="accent" on="art" />
			</span>
		</span>
		<span class="name">{show.name}</span>
	</a>
	<p class="code">
		<span class="full">{code}{#if left > 0}<span class="left">{' '}{t('watch.left', { n: left })}</span>{/if}</span>
		<span class="short">{left > 0 ? t('watch.cardNext', { code, n: left }) : code}</span>
	</p>
	<div class="meter">
		<span class="count">{count}</span>
		<ProgressBar value={pct} label={count} size="sm" tone="neutral" />
	</div>
	<p class="word">{word}</p>
</article>

<style>
	.cell { display: flex; flex-direction: column; gap: 6px; min-width: 0; content-visibility: auto; }
	.open { display: flex; flex-direction: column; gap: 6px; min-width: 0; color: var(--text); text-decoration: none; }
	.open:hover .name { text-decoration: underline; }
	/* The line sits on the poster's bottom edge, clipped to its rounded corners. */
	.pic { position: relative; display: block; border-radius: var(--r-sm); overflow: hidden; }
	.edge { position: absolute; inset-inline: 0; bottom: 0; display: block; }
	.name { font: var(--t-subhead); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.code { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.short { display: none; }
	.meter { display: flex; align-items: center; gap: 8px; }
	.count { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.meter :global(.ui-progress) { flex: 1; min-width: 0; }
	.word { color: var(--text-muted); font: var(--t-footnote); }
	/* Below 768 px the card shows only the poster, its line and the short code.
	   The Up next page asks for the state word as well, short beside the code. */
	@media (max-width: 767px) {
		.name, .meter, .full { display: none; }
		.short { display: inline; }
		.word { display: none; }
		.words .word { display: block; }
	}
</style>
