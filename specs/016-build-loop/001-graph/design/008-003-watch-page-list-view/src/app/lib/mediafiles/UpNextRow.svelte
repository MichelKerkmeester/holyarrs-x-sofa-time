<script lang="ts">
	// One show in the Up next list: poster, name, next episode, progress, server state and Download.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { isMissingNext, leftAfterNext, nextKind, progressPercent, stateKey, watchCode, type UpNextShow } from './watch-view.ts';

	let {
		show,
		canSearch,
		searching = false,
		onsearch
	}: { show: UpNextShow; canSearch: boolean; searching?: boolean; onsearch: (show: UpNextShow) => Promise<void> | void } = $props();

	// Busy while this row's own search call runs; searching means a queued search waits for the next read.
	let busy = $state(false);
	const href = $derived(to(`/library/${show.title_id}`));
	const kind = $derived(nextKind(show.next.state));
	const code = $derived(watchCode(show));
	const left = $derived(leftAfterNext(show));
	const count = $derived(t('watch.progress', { watched: show.watched, total: show.total }));
	const word = $derived(t(stateKey(show.next.state)));
	// Download shows only for a missing next episode when this person may search.
	const showButton = $derived(isMissingNext(show) && canSearch);

	async function press() {
		if (busy || searching) return;
		busy = true;
		try {
			await onsearch(show);
		} finally {
			busy = false;
		}
	}
</script>

<article class="row" class:has-button={showButton} data-testid="up-next-row">
	<a class="pic" {href} tabindex="-1" aria-hidden="true">
		<Poster src={show.poster} name={show.name} />
	</a>
	<div class="main">
		<a class="name" {href}>{show.name}</a>
		<p class="code">{code}{#if left > 0}<span class="left">{' '}{t('watch.left', { n: left })}</span>{/if}</p>
	</div>
	<div class="progress">
		<span class="count">{count}</span>
		<ProgressBar value={progressPercent(show.watched, show.total)} label={count} size="sm" tone="neutral" />
	</div>
	<div class="end">
		<span class="word">{word}</span>
		{#if showButton}
			<Button
				size="sm"
				variant="primary"
				icon="download"
				{busy}
				aria-disabled={searching || undefined}
				aria-label={t('watch.action.downloadAria', { name: show.name, code })}
				onclick={press}
			>
				{searching ? t('watch.state.searching') : t('watch.action.download')}
			</Button>
		{/if}
	</div>
</article>

<style>
	.row {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto auto;
		grid-template-areas: 'pic main progress end';
		align-items: center;
		gap: 4px 16px;
		padding: 12px 16px;
		content-visibility: auto;
	}
	/* One card holds the list, so a row draws the divider above itself. */
	.row + .row { border-top: 1px solid var(--line); }
	.pic { grid-area: pic; display: block; width: 48px; }
	.main { grid-area: main; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
	/* The name's tap area reaches 44px on a phone without moving the lines apart. */
	.name {
		display: inline-block;
		align-self: flex-start;
		max-width: 100%;
		padding-block: 12px;
		margin-block: -12px;
		color: var(--text);
		font: var(--t-headline);
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.name:hover { text-decoration: underline; }
	.code { color: var(--text-muted); font: var(--t-subhead); }
	.progress { grid-area: progress; display: flex; align-items: center; gap: 10px; width: 200px; }
	.count { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.progress :global(.ui-progress) { flex: 1; min-width: 0; }
	.end { grid-area: end; display: flex; align-items: center; justify-content: flex-end; gap: 10px; }
	.word { color: var(--text-muted); font: var(--t-subhead); white-space: nowrap; }
	/* From 768 px up the Download button stands in place of the Not on server word. */
	@media (min-width: 768px) {
		.has-button .word { display: none; }
	}
	/* Below 768 px the row shows the word and the button together, under the bar. */
	@media (max-width: 767px) {
		.row {
			grid-template-columns: auto minmax(0, 1fr);
			grid-template-areas: 'pic main' 'pic progress' 'pic end';
			align-items: start;
			gap: 6px 12px;
		}
		.progress { width: auto; }
		.end { justify-content: flex-start; flex-wrap: wrap; }
	}
</style>
