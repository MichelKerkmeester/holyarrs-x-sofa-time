<script lang="ts">
	// One show as a poster card. The poster stays clean but for the check. Under it
	// come the same words, bar and button as in the list row, so the two views of one
	// list say the same. The buttons of cards side by side stand on one line.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import DropMenu from '#lib/mediafiles/DropMenu.svelte';
	import NextAction from '#lib/mediafiles/NextAction.svelte';
	import type { RowAct } from '#lib/mediafiles/next-action.ts';
	import Frame from './Frame.svelte';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import type { PlayEpisode, PlayTarget } from '#lib/mediafiles/plays.ts';
	import { progressPercent, rawEpisode, watchCode, type UpNextShow } from '#lib/mediafiles/watch-view.ts';

	let {
		show,
		canDownload = false,
		searching = false,
		ondownload,
		pending = false,
		ontick,
		ondrop,
		dropping = false,
		watchHref,
		onact
	}: {
		show: UpNextShow;
		canDownload?: boolean;
		searching?: boolean;
		ondownload?: (show: UpNextShow) => Promise<void> | void;
		pending?: boolean;
		ontick?: (show: UpNextShow, episodes: PlayEpisode[]) => void;
		ondrop?: (show: UpNextShow) => void;
		dropping?: boolean;
		/** The address of the show on the media server. */
		watchHref?: string;
		onact?: (show: UpNextShow, act: RowAct) => void;
	} = $props();

	const href = $derived(to(`/library/${show.title_id}`));
	const code = $derived(watchCode(show));
	const count = $derived(t('watch.hero.progress', { watched: show.watched, total: show.total }));
	const target = $derived<PlayTarget>({ kind: 'show', tmdb_id: show.tmdb_id, ref: show.ref });
	const raw = $derived(rawEpisode(show.next));
</script>

<Frame name={show.name} {href} poster={show.poster} testid="poster-cell" check={ontick ? check : undefined} end={ondrop ? end : undefined}>
	{#snippet words()}
		<p><b>{code}</b>{#if show.next.name}{' '}<span>{show.next.name}</span>{/if}</p>
		{#if show.again}<p class="again">{t('watch.again')}</p>{/if}
	{/snippet}
	{#snippet progress()}
		<div class="progress">
			<p class="facts"><span>{tn('watch.hero.episodesLeft', show.left)}</span><span>{t('watch.hero.ofTotal', { watched: show.watched, total: show.total })}</span></p>
			<ProgressBar value={progressPercent(show.watched, show.total)} label={count} size="sm" tone="neutral" />
		</div>
	{/snippet}
	{#snippet lead()}<NextAction {show} {canDownload} {searching} {ondownload} {watchHref} {onact} />{/snippet}
</Frame>

{#snippet check()}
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
		ontick={(episodes) => ontick?.(show, episodes)}
	/>
{/snippet}
{#snippet end()}<DropMenu raised name={show.name} busy={dropping} ondrop={() => ondrop?.(show)} />{/snippet}

<style>
	p.again { font: var(--t-footnote); }
	.progress { display: flex; flex-direction: column; gap: .5rem; }
	.facts { display: flex; justify-content: space-between; gap: .5rem; color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
</style>
