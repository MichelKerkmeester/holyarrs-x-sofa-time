<script lang="ts">
	// One movie as a poster card, in the same frame as a show. A movie has no episodes, so it has no
	// bar: under the name stands its release date, and the button is as wide as that of a show.
	import { appLocale, t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import StateButton from '#lib/ui/StateButton.svelte';
	import DropMenu from '#lib/mediafiles/DropMenu.svelte';
	import PlayTick from '#lib/mediafiles/PlayTick.svelte';
	import { releaseDate } from '#lib/requests/watch-movies.ts';
	import type { ListItem } from '#lib/requests/personal-lists.ts';
	import PosterCard from './PosterCard.svelte';

	let {
		item,
		name,
		href,
		poster,
		action,
		onpress,
		ontick,
		onremove
	}: {
		item: ListItem;
		name: string;
		href?: string;
		poster?: string | null;
		/** What the person may do about a movie that is not on the server. */
		action?: 'download' | 'request' | null;
		onpress?: (item: ListItem, action: 'download' | 'request') => void;
		/** Marks the movie as watched. */
		ontick?: (item: ListItem) => void;
		/** Takes the movie off the Watchlist. */
		onremove?: (item: ListItem) => void;
	} = $props();

	const date = $derived(releaseDate(item, appLocale('en-GB')));
	const ready = $derived(item.server_state === 'on_server');
	// Nobody can have seen a movie that is not out, so it has no check.
	const seeable = $derived(item.server_state !== 'not_out_yet' || !!item.in_cinemas);
	// The state as a button, for a movie with nothing to get.
	const state = $derived.by<{ kind: 'in_library' | 'downloading' | 'requested' | 'coming_soon' | 'missing'; label: string }>(() => {
		if (ready) return { kind: 'in_library', label: t('watch.act.watch') };
		if (item.sent === 'search') return { kind: 'downloading', label: t('watch.state.searching') };
		if (item.sent === 'request') return { kind: 'requested', label: t('watch.movies.requested') };
		if (item.server_state === 'not_out_yet') return { kind: 'coming_soon', label: item.in_cinemas ? t('watch.movies.cinemas') : t('watch.movies.soon') };
		return { kind: 'missing', label: t('watch.state.missing') };
	});
</script>

<PosterCard {name} {href} {poster} testid="movie-cell" check={ontick && seeable ? check : undefined}>
	{#snippet words()}{#if date}<p>{date}</p>{/if}{/snippet}
	{#snippet lead()}
		<div class="lead">
			{#if action}
				<Button size="sm" variant={action === 'download' ? 'primary' : 'secondary'} aria-label={t(action === 'download' ? 'watch.movies.downloadAria' : 'watch.movies.requestAria', { name })} onclick={() => onpress?.(item, action)}>{t(action === 'download' ? 'watch.action.download' : 'watch.movies.request')}</Button>
			{:else}
				<StateButton kind={state.kind} label={state.label} aria={t('watch.movies.stateAria', { name, state: state.label })} watch={ready} {href} />
			{/if}
		</div>
	{/snippet}
	{#snippet end()}<DropMenu raised kind="movie" {name} ondrop={() => onremove?.(item)} />{/snippet}
</PosterCard>

{#snippet check()}
	<PlayTick kind="movie" target={{ kind: 'movie', tmdb_id: item.tmdb_id, ref: item.ref }} season={0} episode={0} episodes={[]} {name} pressed={item.watched} ontick={() => ontick?.(item)} />
{/snippet}

<style>
	.lead { display: grid; min-width: 0; }
</style>
