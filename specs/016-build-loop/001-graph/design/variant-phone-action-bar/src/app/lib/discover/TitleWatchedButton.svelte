<script lang="ts">
	// The watched button of the title page hero (phases 006 and 007 of feature
	// 02). Unwatched it reads Mark watched and opens the mark sheet. Watched
	// it turns green with the date beside it, and opens the menu with
	// Change date, Watched again and Remove from watched: a popover menu on
	// desktop, the sheet of TitleWatchedSheet.svelte on the phone.
	// Feature 1 owns the real store and the play routes this stand-in calls.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import { api } from '#lib/core/api.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { untrack } from 'svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import Popover from '#lib/ui/Popover.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import TitleWatchedSheet from './TitleWatchedSheet.svelte';
	import { titlePlays, loadTitlePlays, watchedDay } from '#lib/mediafiles/plays.svelte.ts';
	import { titleWatchedTotals, type AiredEpisode } from '#lib/mediafiles/watched.ts';
	import type { LookupMovie } from '#lib/core/types.ts';
	import type { BarFace } from '#lib/variants/phone-action-bar/types.ts';

	let {
		kind,
		tmdb,
		name,
		poster = null,
		movie = null,
		titleId,
		seasons = [],
		offWatchlist = false,
		fully = $bindable(false),
		compact = false,
		face = 'icon'
	}: {
		kind: string;
		tmdb: string;
		name: string;
		poster?: string | null;
		movie?: LookupMovie | null;
		titleId?: number;
		seasons?: { number: number; episodes?: number }[];
		/** The title was on the Watchlist before this mark. */
		offWatchlist?: boolean;
		/** The parent reads the same fully-watched rule for its lists control. */
		fully?: boolean;
		compact?: boolean;
		face?: BarFace;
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
	let menuOpen = $state(false);
	// The menu host: the desktop menu items call its date sheet and remove.
	let menuSheet = $state<TitleWatchedSheet>();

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
	const isFully = $derived(kind === 'movie' ? plays.length > 0 : totals.aired > 0 && totals.seen >= totals.aired);
	$effect(() => { fully = isFully; });
	// The day of the mark: the newest play of the title.
	const watchedAt = $derived(watchedDay(kind, tmdb));
	const dateWord = $derived(watchedAt ? date(watchedAt) : '');

	// The desktop menu of the green button. The phone sheet of the same
	// actions stands in TitleWatchedSheet.svelte.
	const items = $derived<MenuItem[]>([
		{ label: t('discover.titleWatched.changeDate'), hint: dateWord, testid: 'menu-change-date', onselect: () => menuSheet?.openDate('change') },
		{ label: t('discover.titleWatched.watchedAgain'), testid: 'menu-watched-again', onselect: () => menuSheet?.openDate('rewatch') },
		{ label: t('discover.titleWatched.removeFromWatched'), destructive: true, testid: 'menu-remove-watched', onselect: () => void menuSheet?.remove() }
	]);
</script>

{#if !hidden}
	{#if compact && face === 'row'}
		<button type="button" class="mw-row" class:done={isFully} onclick={() => (isFully ? (menuOpen = true) : (open = true))} data-testid="mark-watched-phone">
			<Icon name="check" size={18} /><span>{isFully ? t('discover.titleWatched.watched') : t('discover.titleWatched.markWatched')}</span>
		</button>
	{:else if compact && face === 'label'}
		<button type="button" class="mw-label" class:done={isFully} onclick={() => (isFully ? (menuOpen = true) : (open = true))} data-testid="mark-watched-phone">
			<Icon name="check" size={20} /><span class="w">{isFully ? t('discover.titleWatched.watched') : t('discover.titleWatched.markWatched')}</span>
		</button>
	{:else if compact}
		<button
			type="button"
			class="mw-compact"
			class:done={isFully}
			aria-label={isFully ? t('discover.titleWatched.watched') : t('discover.titleWatched.markWatched')}
			onclick={() => (isFully ? (menuOpen = true) : (open = true))}
			data-testid="mark-watched-phone"
		>
			<Icon name="check" />
		</button>
	{:else if isFully}
		{#if phone}
			<span class="mw-done">
				<button type="button" class="mw-face done" onclick={() => (menuOpen = true)} data-testid="mark-watched">
					<Icon name="check" size={18} /><span>{t('discover.titleWatched.watched')}</span>
				</button>
				{#if watchedAt}<span class="mw-when">{t('discover.titleWatched.watchedOn', { date: dateWord })}</span>{/if}
			</span>
		{:else}
			<span class="mw-done">
				<span class="mw-menu">
					<Menu label={t('discover.titleWatched.watched')} {items} variant="button" width={264} align="start" panelClass="mw-menu-panel">
						{#snippet trigger()}
							<Icon name="check" size={18} /><span>{t('discover.titleWatched.watched')}</span>
						{/snippet}
						{#snippet head()}
							{#if kind === 'show'}<p class="mw-head-word">{t('discover.titleWatched.airedEpisodes', { n: totals.aired })}</p>{/if}
						{/snippet}
					</Menu>
				</span>
				{#if watchedAt}<span class="mw-when">{t('discover.titleWatched.watchedOn', { date: dateWord })}</span>{/if}
			</span>
		{/if}
	{:else if phone}
		<button type="button" class="mw-face" onclick={() => (open = true)} data-testid="mark-watched">
			<Icon name="check" size={18} /><span>{t('discover.titleWatched.markWatched')}</span>
		</button>
	{:else}
		<span class="mw-pop">
			<Popover bind:open label={t('discover.titleWatched.markWatched')} variant="button" width={360} align="start" placement="below" panelClass="mw-panel">
				{#snippet trigger()}
					<Icon name="check" size={18} /><span>{t('discover.titleWatched.markWatched')}</span>
				{/snippet}
				{#snippet children(close)}
					<TitleWatchedSheet {kind} {tmdb} {name} {poster} {movie} {titleId} {seasons} {offWatchlist} onclose={close} />
				{/snippet}
			</Popover>
		</span>
	{/if}
	{#if isFully}
		<TitleWatchedSheet bind:this={menuSheet} mode="menu" {kind} {tmdb} {name} {poster} {movie} {titleId} {seasons} airedCount={totals.aired} {offWatchlist} bind:open={menuOpen} />
	{:else if phone || compact}
		<Sheet bind:open title={t('discover.titleWatched.markAsWatched')} hideTitle placement="bottom" size="sm">
			{#if open}
				<TitleWatchedSheet {kind} {tmdb} {name} {poster} {movie} {titleId} {seasons} {offWatchlist} closable onclose={() => (open = false)} />
			{/if}
		</Sheet>
	{/if}
{/if}

<style>
	.mw-compact { display: grid; place-items: center; width: var(--tap); height: var(--tap); padding: 0; border: 0; border-radius: var(--r-btn); background: none; color: var(--text); cursor: pointer; }
	.mw-compact:hover { background: var(--surface-3); }
	.mw-compact.done { color: var(--ok); }
	.mw-compact:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	/* The labelled faces keep the same word, green state and sheet as the icon. */
	.mw-label { display: inline-flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--s-1); min-width: var(--tap); min-height: var(--tap); padding: var(--s-1) var(--s-2); border: 0; border-radius: var(--r-btn); background: none; color: var(--text); font: var(--t-caption); cursor: pointer; }
	.mw-label:hover { background: var(--surface-3); }
	.mw-label.done { color: var(--ok); }
	.mw-label:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.mw-label .w { max-width: 100%; text-align: center; }
	.mw-row { display: flex; align-items: center; gap: var(--s-3); width: 100%; min-height: var(--tap); padding: 0 var(--s-3); border: 0; border-radius: var(--r-btn); background: none; color: var(--text); font: var(--t-headline); text-align: start; cursor: pointer; }
	.mw-row:hover { background: var(--surface-2); }
	.mw-row.done { color: var(--ok); }
	.mw-row:focus-visible { outline: none; box-shadow: var(--focus-ring); }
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
	.mw-face.done { background: var(--mark-have); border-color: var(--mark-have); color: var(--mark-ink); }
	.mw-done { display: inline-flex; align-items: center; gap: var(--s-3); min-width: 0; }
	.mw-when { color: var(--on-art-soft); font: var(--t-callout); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.mw-head-word { margin: 0; padding: var(--s-2) var(--s-3) 0; color: var(--text-muted); font: var(--t-footnote); }
	:global(.mw-panel) { padding: var(--s-4); }
	/* The Popover and the Menu own their trigger button, so the same face is
	   laid on it from outside, with the on-art tokens of the hero row. The
	   green face of the watched menu keeps the mark colours. */
	:global(.mw-pop .trigger.button),
	:global(.mw-menu .trigger.button) {
		display: inline-flex; align-items: center; justify-content: center; gap: var(--s-2);
		height: var(--hero-btn, var(--tap)); min-width: var(--hero-btn, var(--tap)); min-height: 0; padding: 0 var(--s-5) 0 var(--s-4);
		border: var(--border-w) solid var(--on-art-ring); border-radius: var(--r-btn);
		background: var(--on-art-fill); color: var(--on-art);
		-webkit-backdrop-filter: blur(20px) saturate(170%); backdrop-filter: blur(20px) saturate(170%);
		font: var(--t-headline); white-space: nowrap;
	}
	:global(.mw-pop .trigger.button:hover) { background: var(--on-art-fill-hover); }
	:global(.mw-menu .trigger.button) { background: var(--mark-have); border-color: var(--mark-have); color: var(--mark-ink); }
	:global(.mw-menu-panel) { padding: var(--s-2); }
</style>
