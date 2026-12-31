<script lang="ts">
	// One show in the Up next list: poster, name, next episode, progress, the
	// server word or the Download action, the tick for the next episode and the
	// dots menu with Drop show at the row end. A show watched again reads
	// Watching again under its code. The row writes nothing itself; the page
	// saves and answers.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import type { Snippet } from 'svelte';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import DropMenu from './DropMenu.svelte';
	import PlayTick from './PlayTick.svelte';
	import type { PlayEpisode, PlayTarget } from './plays.ts';
	import { leftAfterNext, nextKind, progressPercent, rawEpisode, stateKey, watchCode, type UpNextShow } from './watch-view.ts';

	let {
		show,
		canDownload = false,
		searching = false,
		ondownload,
		pending = false,
		ontick,
		ondrop,
		dropping = false,
		drop
	}: {
		show: UpNextShow;
		canDownload?: boolean;
		searching?: boolean;
		ondownload?: (show: UpNextShow) => Promise<void> | void;
		pending?: boolean;
		ontick?: (show: UpNextShow, episodes: PlayEpisode[]) => void;
		ondrop?: (show: UpNextShow) => void;
		dropping?: boolean;
		/** A design variant's drop control; the dots menu stands without it. */
		drop?: Snippet<[UpNextShow]>;
	} = $props();

	// Busy while this row's own search call runs; searching means a queued search waits for the next read.
	let busy = $state(false);
	const href = $derived(to(`/library/${show.title_id}`));
	const code = $derived(watchCode(show));
	const left = $derived(leftAfterNext(show));
	const count = $derived(t('watch.progress', { watched: show.watched, total: show.total }));
	const missing = $derived(nextKind(show.next.state) === 'missing');
	const download = $derived(missing && canDownload);
	// A missing kept episode without the right to download reads as kept.
	const word = $derived(download ? '' : missing && show.next.keep_up_to_date && !canDownload ? t('watch.state.kept') : t(stateKey(show.next.state)));
	const target = $derived<PlayTarget>({ kind: 'show', tmdb_id: show.tmdb_id, ref: show.ref });
	const raw = $derived(rawEpisode(show.next));

	async function press() {
		if (busy || searching) return;
		busy = true;
		try {
			await ondownload?.(show);
		} finally {
			busy = false;
		}
	}
</script>

<article class="row" data-testid="up-next-row">
	<a class="pic" {href} tabindex="-1" aria-hidden="true">
		<Poster src={show.poster} name={show.name} />
	</a>
	<div class="main">
		<a class="name" {href}>{show.name}</a>
		<p class="code">{code}{#if left > 0}<span class="left">{' '}{t('watch.left', { n: left })}</span>{/if}</p>
		{#if show.again}<p class="again">{t('watch.again')}</p>{/if}
	</div>
	<div class="progress">
		<span class="count">{count}</span>
		<ProgressBar value={progressPercent(show.watched, show.total)} label={count} size="sm" tone="neutral" />
	</div>
	<div class="end">
		{#if download}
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
		{:else}
			<span class="word">{word}</span>
		{/if}
		{#if ontick}
			<PlayTick
				kind="show"
				{target}
				season={raw.season}
				episode={raw.episode}
				displaySeason={show.next.season}
				displayEpisode={show.next.episode}
				name={show.name}
				pressed={false}
				{pending}
				ontick={(episodes) => ontick(show, episodes)}
			/>
		{/if}
		{#if drop}
			{@render drop(show)}
		{:else if ondrop}
			<DropMenu name={show.name} busy={dropping} ondrop={() => ondrop(show)} />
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
	.again { color: var(--text-muted); font: var(--t-footnote); }
	.progress { grid-area: progress; display: flex; align-items: center; gap: 10px; width: 200px; }
	.count { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.progress :global(.ui-progress) { flex: 1; min-width: 0; }
	.end { grid-area: end; display: flex; align-items: center; justify-content: flex-end; gap: 10px; }
	.word { color: var(--text-muted); font: var(--t-subhead); white-space: nowrap; }
	/* Below 768 px the row stacks the word or button and the tick under the bar. */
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
