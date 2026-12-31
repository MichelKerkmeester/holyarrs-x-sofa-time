<!--
	The shared logic of every watched-tick variant. It reads the plays state,
	handles the press (tick, untick, the earlier-episode question and the mark
	sheet) and hands the facts to the variant through a snippet. A variant
	renders only its form; the facts and the actions stay the same in all five.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import MarkPlayedSheet from '#lib/mediafiles/MarkPlayedSheet.svelte';
	import { episodeStateOf, loadPlays, markEpisode, seasonStateOf, tickEpisode, undoCreated, untickEpisode } from '#lib/mediafiles/plays.svelte.ts';
	import { earlierUnwatched, episodeList, loadSeasonEpisodes, seasonEpisodes, type PlayEpisode } from '#lib/mediafiles/plays.ts';
	import { todayDay } from '#lib/mediafiles/month-picker.ts';
	import type { TickView, WatchedTickProps } from './types.ts';

	let { props, children }: { props: WatchedTickProps; children: (view: TickView) => unknown } = $props();

	const today = todayDay();
	let busy = $state(false);
	let sheetOpen = $state(false);
	let asking = $state(false);
	let asked = $state<PlayEpisode[]>([]);
	let read = $state<PlayEpisode[] | null>(null);

	const isSeason = $derived(props.episode === undefined);
	// Null until the title answer lands, so a card never flashes a state.
	const epState = $derived(isSeason ? null : episodeStateOf(props.target, props.season, props.episode ?? 0));
	const seasonState = $derived(
		isSeason ? (props.watched ?? seasonStateOf(props.target, props.season, props.episodes ?? [], today)) : null
	);
	const controlled = $derived(props.ontick !== undefined || props.pressed !== undefined);
	const shown = $derived(isSeason ? seasonState !== null : controlled ? true : epState !== null);
	const on = $derived(isSeason ? seasonState === 'all' : (props.pressed ?? epState?.watched ?? false));
	const wait = $derived(busy || (props.pending ?? false));

	const list = $derived(props.episodes ?? read ?? []);
	const aired = $derived(isSeason ? seasonEpisodes(list, props.season, today) : []);
	const watchedCount = $derived(aired.filter((e) => episodeStateOf(props.target, props.season, e.episode)?.watched).length);
	const fraction = $derived(isSeason ? (aired.length ? watchedCount / aired.length : 0) : on ? 1 : 0);

	const earlier = $derived(
		!isSeason && props.kind === 'show'
			? earlierUnwatched(list, props.season, props.episode ?? 0, (e) => !!episodeStateOf(props.target, e.season, e.episode)?.watched)
			: []
	);
	const question = $derived(
		asked.length === 1
			? t('mediafiles.mark.earlierTitleOne', { n: asked[0].episode })
			: t('mediafiles.mark.earlierTitle', { list: episodeList(asked.map((e) => e.episode)) })
	);
	const markList = $derived(t('mediafiles.mark.markList', { list: episodeList([...asked.map((e) => e.episode), props.episode ?? 0]) }));

	const label = $derived(
		isSeason
			? t('mediafiles.mark.season', { season: props.seasonWord ?? String(props.season) })
			: props.kind === 'movie'
				? t('mediafiles.plays.titleName', { name: props.name ?? '' })
				: t('mediafiles.plays.episodeName', { season: props.season, episode: props.episode ?? 0 })
	);

	async function press() {
		if (wait || props.readonly) return;
		if (isSeason) {
			sheetOpen = true;
			return;
		}
		if (on) {
			if (props.ontick) {
				props.ontick(false);
				return;
			}
			busy = true;
			try {
				await untickEpisode(props.target, props.season, props.episode ?? 0);
			} finally {
				busy = false;
			}
			return;
		}
		if (props.kind === 'show' && !props.episodes && !read) {
			if (props.ontick) await loadPlays(props.target);
			read = await loadSeasonEpisodes(props.target, props.season);
		}
		if (earlier.length) {
			asked = earlier;
			if (props.inlineQuestion && !props.ontick) asking = true;
			else sheetOpen = true;
			return;
		}
		if (props.ontick) {
			props.ontick(true, [{ season: props.season, episode: props.episode ?? 0 }]);
			return;
		}
		busy = true;
		try {
			await tickEpisode(props.target, props.season, props.episode ?? 0);
		} finally {
			busy = false;
		}
	}

	async function answerInline(all: boolean) {
		if (busy) return;
		const chosen = all ? [...asked, { season: props.season, episode: props.episode ?? 0 }] : [{ season: props.season, episode: props.episode ?? 0 }];
		asking = false;
		if (props.ontick) {
			props.ontick(true, chosen);
			return;
		}
		busy = true;
		try {
			const ids = await markEpisode(props.target, chosen);
			undoCreated(ids, t('mediafiles.plays.markedEpisode', { season: props.season, episode: props.episode ?? 0 }), props.target);
		} finally {
			busy = false;
		}
	}

	const view = $derived<TickView>({
		isSeason,
		shown,
		on,
		fraction,
		seasonState: seasonState ?? 'none',
		wait,
		label,
		episodeNumber: props.episode ?? 0,
		seasonNumber: props.season,
		watchedCount,
		airedCount: aired.length,
		press,
		asking,
		question,
		onlyThisLabel: t('mediafiles.mark.onlyThis'),
		markListLabel: markList,
		answerInline,
		closeInline: () => (asking = false),
		watchedWord: t('mediafiles.watched.all'),
		partlyWord: t('mediafiles.watched.partly'),
		markWord: t('mediafiles.plays.mark')
	});
</script>

{#if shown}
	{@render children(view)}
{/if}

<MarkPlayedSheet
	bind:open={sheetOpen}
	mode={isSeason ? (seasonState === 'all' ? 'rewatch' : 'season') : 'episode'}
	target={props.target}
	season={props.season}
	episode={props.episode}
	episodes={list}
	name={props.name ?? ''}
	poster={props.poster}
	seasonWord={props.seasonWord ?? ''}
	report={props.ontick
		? (chosen) => {
				sheetOpen = false;
				props.ontick?.(true, chosen);
			}
		: undefined}
/>
