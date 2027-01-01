<script lang="ts">
	// One show in the Up next list. The row writes nothing itself: the page saves and answers.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Frame from './Frame.svelte';
	import DropMenu from '#lib/mediafiles/DropMenu.svelte';
	import NextAction from '#lib/mediafiles/NextAction.svelte';
	import type { RowAct } from '#lib/mediafiles/next-action.ts';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import type { PlayEpisode, PlayTarget } from '#lib/mediafiles/plays.ts';
	import { rawEpisode, watchCode, type UpNextShow } from '#lib/mediafiles/watch-view.ts';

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
	const target = $derived<PlayTarget>({ kind: 'show', tmdb_id: show.tmdb_id, ref: show.ref });
	const raw = $derived(rawEpisode(show.next));
</script>

<Frame name={show.name} {href} poster={show.poster} watched={show.watched} total={show.total} testid="up-next-row">
	{#snippet words()}
		<p><b>{code}</b>{#if show.next.name}{' '}<span>{show.next.name}</span>{/if}</p>
		{#if show.again}<p class="again">{t('watch.again')}</p>{/if}
	{/snippet}
	{#snippet lead()}<NextAction {show} {canDownload} {searching} {ondownload} {watchHref} {onact} />{/snippet}
	{#snippet end()}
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
		{#if ondrop}
			<DropMenu raised name={show.name} busy={dropping} ondrop={() => ondrop(show)} />
		{/if}
	{/snippet}
</Frame>

<style>
	p.again { font: var(--t-footnote); }
</style>
