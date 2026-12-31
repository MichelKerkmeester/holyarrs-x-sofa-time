<script lang="ts">
	// The Mark watched button of the title page hero: a labelled glass button
	// in the part of the action row after Trailer, for every title in the
	// Library or not. It is hidden when signed out and for a Kid on a title
	// outside the Library. A movie with a play, or a show with every aired
	// episode watched, turns it into a green Watched button with the date
	// beside it; a press does nothing there until phase 007 adds the menu.
	// It opens the mark sheet: a Sheet on a phone, a Popover panel on desktop.
	// Feature 1 owns the real store and the play routes this stand-in calls.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import { api } from '#lib/core/api.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { untrack } from 'svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Popover from '#lib/ui/Popover.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import TitleWatchedSheet from './TitleWatchedSheet.svelte';
	import { titlePlays, loadTitlePlays, watchedDay } from '#lib/mediafiles/plays.svelte.ts';
	import { titleWatchedTotals, type AiredEpisode } from '#lib/mediafiles/watched.ts';
	import type { LookupMovie } from '#lib/core/types.ts';

	let {
		kind,
		tmdb,
		name,
		poster = null,
		movie = null,
		titleId,
		seasons = []
	}: {
		kind: string;
		tmdb: string;
		name: string;
		poster?: string | null;
		movie?: LookupMovie | null;
		titleId?: number;
		seasons?: { number: number; episodes?: number }[];
	} = $props();

	let phone = $state(false);
	$effect(() => {
		const mq = matchMedia('(max-width: 767px)');
		const set = () => (phone = mq.matches);
		set();
		mq.addEventListener('change', set);
		return () => mq.removeEventListener('change', set);
	});

	// Signed in, and not a Kid on a title outside the Library.
	const hidden = $derived(!session.s.id || (session.kid && !titleId));

	let open = $state(false);

	// The plays of the title, and the episode list of an owned show, for the
	// green state. A show outside the Library loads no list here.
	$effect(() => {
		const k = kind;
		const key = tmdb;
		untrack(() => void loadTitlePlays(k, key));
	});
	let episodes = $state<AiredEpisode[]>([]);
	$effect(() => {
		const id = titleId;
		if (kind !== 'show' || !id) return;
		let live = true;
		api
			.get<{ episodes?: AiredEpisode[] }>(`/titles/${id}/episodes?files=1`)
			.then((r) => live && (episodes = r.episodes ?? []))
			.catch(() => {});
		return () => {
			live = false;
		};
	});

	const today = $derived(new Date().toISOString().slice(0, 10));
	const entry = $derived(titlePlays(kind, tmdb));
	const plays = $derived(entry && entry !== 'loading' && entry !== 'error' ? entry.episodes.filter((p) => p.watched) : []);
	const totals = $derived(titleWatchedTotals(episodes, plays, today));
	// A movie with a play, or a show with every aired episode watched.
	const fully = $derived(kind === 'movie' ? plays.length > 0 : totals.aired > 0 && totals.seen >= totals.aired);
	// The day of the mark: the newest play of the title.
	const watchedAt = $derived(watchedDay(kind, tmdb));
</script>

{#if !hidden}
	{#if fully}
		<span class="mw-done">
			<button
				type="button"
				class="mw-face done"
				aria-disabled="true"
				aria-label={watchedAt ? t('discover.titleWatched.watchedOn', { date: date(watchedAt) }) : t('discover.titleWatched.watched')}
				data-testid="mark-watched"
			>
				<Icon name="check" size={18} /><span>{t('discover.titleWatched.watched')}</span>
			</button>
			{#if watchedAt}<span class="mw-when">{t('discover.titleWatched.watchedOn', { date: date(watchedAt) })}</span>{/if}
		</span>
	{:else if phone}
		<button type="button" class="mw-face" onclick={() => (open = true)} data-testid="mark-watched">
			<Icon name="check" size={18} /><span>{t('discover.titleWatched.markWatched')}</span>
		</button>
		<Sheet bind:open title={t('discover.titleWatched.markAsWatched')} hideTitle placement="bottom" size="sm">
			{#if open}
				<TitleWatchedSheet {kind} {tmdb} {name} {poster} {movie} {titleId} {seasons} closable onclose={() => (open = false)} />
			{/if}
		</Sheet>
	{:else}
		<span class="mw-pop">
			<Popover bind:open label={t('discover.titleWatched.markWatched')} variant="button" width={360} align="start" placement="below" panelClass="mw-panel">
				{#snippet trigger()}
					<Icon name="check" size={18} /><span>{t('discover.titleWatched.markWatched')}</span>
				{/snippet}
				{#snippet children(close)}
					<TitleWatchedSheet {kind} {tmdb} {name} {poster} {movie} {titleId} {seasons} onclose={close} />
				{/snippet}
			</Popover>
		</span>
	{/if}
{/if}

<style>
	/* The face matches the glass action buttons of the hero row. The colours
	   are the on-art tokens; the height follows the hero row's own button
	   size, and the blur mirrors ActionButton so the row reads as one. */
	.mw-face {
		display: inline-flex; align-items: center; justify-content: center; gap: var(--s-2);
		height: var(--hero-btn, var(--tap)); min-width: var(--hero-btn, var(--tap)); padding: 0 var(--s-5) 0 var(--s-4);
		border: var(--border-w) solid var(--on-art-ring); border-radius: var(--r-btn);
		background: var(--on-art-fill); color: var(--on-art);
		-webkit-backdrop-filter: blur(20px) saturate(170%); backdrop-filter: blur(20px) saturate(170%);
		font: var(--t-headline); white-space: nowrap; cursor: pointer;
	}
	.mw-face:hover { background: var(--on-art-fill-hover); }
	.mw-face.done { background: var(--mark-have); border-color: var(--mark-have); color: var(--mark-ink); cursor: default; }
	.mw-done { display: inline-flex; align-items: center; gap: var(--s-3); min-width: 0; }
	.mw-when { color: var(--on-art-soft); font: var(--t-callout); font-variant-numeric: tabular-nums; white-space: nowrap; }
	:global(.mw-panel) { padding: var(--s-4); }
	/* The Popover owns its trigger button, so the same face is laid on it
	   from outside, with the on-art tokens of the hero row. */
	:global(.mw-pop .trigger.button) {
		display: inline-flex; align-items: center; justify-content: center; gap: var(--s-2);
		height: var(--hero-btn, var(--tap)); min-width: var(--hero-btn, var(--tap)); min-height: 0; padding: 0 var(--s-5) 0 var(--s-4);
		border: var(--border-w) solid var(--on-art-ring); border-radius: var(--r-btn);
		background: var(--on-art-fill); color: var(--on-art);
		-webkit-backdrop-filter: blur(20px) saturate(170%); backdrop-filter: blur(20px) saturate(170%);
		font: var(--t-headline); white-space: nowrap;
	}
	:global(.mw-pop .trigger.button:hover) { background: var(--on-art-fill-hover); }
</style>
