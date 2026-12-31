<script lang="ts">
	// The watched sheet of the title page. In mark mode (phase 006) it asks
	// what was watched and when; TitleWatchedButton hosts it in a Sheet on a
	// phone and in a Popover panel on desktop, and a season control hosts it
	// in a Sheet with a scope. In menu mode (phase 007) it is the sheet behind
	// the green Watched button: Change date, Watched again and Remove from
	// watched, with feature 1's DateSheet behind the date rows. The writes go
	// through the stand-in plays store, and one Undo reverses one run.
	// Feature 1 owns the real store, the DateSheet and the routes.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import { api } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { untrack, type Component } from 'svelte';
	import { page } from '$app/state';
	import Now from '#lib/variants/mark-watched-sheet/Now.svelte';
	import A from '#lib/variants/mark-watched-sheet/A.svelte';
	import B from '#lib/variants/mark-watched-sheet/B.svelte';
	import C from '#lib/variants/mark-watched-sheet/C.svelte';
	import D from '#lib/variants/mark-watched-sheet/D.svelte';
	import E from '#lib/variants/mark-watched-sheet/E.svelte';
	import type { MarkSheetProps } from '#lib/variants/mark-watched-sheet/types.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { ask } from '#lib/ui/ask.svelte.ts';
	import { sized } from '#lib/core/tmdb-image.ts';
	import { seasonName } from '#lib/shows/labels.ts';
	import DateSheet from '#lib/mediafiles/DateSheet.svelte';
	import { titlePlays, loadTitlePlays, markPlayed, unmarkPlayed, watchedEpisodes, watchedDay, changePlayDates, restorePlayDates, removeOwnPlays, restoreOwnPlays } from '#lib/mediafiles/plays.svelte.ts';
	import { nextEpisode, isAired, type AiredEpisode } from '#lib/mediafiles/watched.ts';
	import type { LookupMovie } from '#lib/core/types.ts';

	type Ep = { season: number; episode: number; air_day?: string };
	type SeasonFact = { number: number; episodes?: number };

	let {
		kind,
		tmdb,
		name,
		poster = null,
		movie = null,
		titleId,
		seasons = [],
		scope = null,
		closable = false,
		onclose,
		mode = 'mark',
		airedCount = 0,
		offWatchlist = false,
		open = $bindable(false)
	}: {
		kind: string;
		tmdb: string;
		name: string;
		poster?: string | null;
		movie?: LookupMovie | null;
		titleId?: number;
		seasons?: SeasonFact[];
		/** A season control opens the sheet at the when rows for that season. */
		scope?: { season: number } | null;
		/** The host is a Sheet without its own header, so the head row carries the close X. */
		closable?: boolean;
		onclose?: () => void;
		/** Mark mode asks what was watched; menu mode holds the three actions of the green button. */
		mode?: 'mark' | 'menu';
		/** The aired episodes of a show, for the menu head. */
		airedCount?: number;
		/** The title was on the Watchlist before this mark. */
		offWatchlist?: boolean;
		/** The menu sheet of the phone, bound by the button. */
		open?: boolean;
	} = $props();

	const today = $derived(new Date().toISOString().slice(0, 10));
	let phone = $state(false);
	$effect(() => {
		const mq = matchMedia('(max-width: 767px)');
		const set = () => (phone = mq.matches);
		set();
		mq.addEventListener('change', set);
		return () => mq.removeEventListener('change', set);
	});

	// The episode list: the Library read for an owned show, every regular
	// metadata season for a show outside it, none for a movie.
	let episodes = $state<Ep[]>([]);
	let loadingEpisodes = $state(kind === 'show');
	$effect(() => {
		if (kind !== 'show') return;
		let live = true;
		const read = titleId
			? api.get<{ episodes?: Ep[] }>(`/titles/${titleId}/episodes?files=1`).then((r) => r.episodes ?? [])
			: readMetadataSeasons();
		read
			.then((list) => {
				if (!live) return;
				episodes = list;
				loadingEpisodes = false;
			})
			.catch(() => {
				if (live) loadingEpisodes = false;
			});
		return () => {
			live = false;
		};
	});

	async function readMetadataSeasons(): Promise<Ep[]> {
		const regular = seasons.filter((s) => s.number > 0);
		const lists = await Promise.all(
			regular.map((s) =>
				api
					.get<{ episodes?: { episode?: number; number?: number; air_day?: string }[] }>(`/metadata/show/${encodeURIComponent(tmdb)}/seasons/${s.number}`)
					.then((r) => (r.episodes ?? []).map((e, i) => ({ season: s.number, episode: e.episode ?? e.number ?? i + 1, air_day: e.air_day })))
					.catch(() => [] as Ep[])
			)
		);
		return lists.flat();
	}

	$effect(() => {
		const k = kind;
		const key = tmdb;
		untrack(() => void loadTitlePlays(k, key));
	});
	const entry = $derived(titlePlays(kind, tmdb));
	const plays = $derived(entry && entry !== 'loading' && entry !== 'error' ? entry.episodes : []);
	const watched = $derived(new Set(plays.filter((p) => p.watched).map((p) => `${p.season}:${p.episode}`)));

	// Aired episodes outside the specials, and the next one.
	const aired = $derived(episodes.filter((e) => e.season > 0 && isAired(e, today)));
	const next = $derived(kind === 'show' ? nextEpisode(episodes, plays, today) : null);
	const countWord = (n: number) => t(n === 1 ? 'shows.list.countOne' : 'shows.list.countOther', { n });

	type Choice = { id: string; title: string; sub: string; eps: Ep[]; season?: number };
	// The choices of a show: the next episode, its season and the whole show.
	// The counts are all aired episodes, while only the unwatched ones are
	// written. A choice with nothing left is not offered, and the whole show
	// stays out when one season would be the same choice.
	const choices = $derived.by((): Choice[] => {
		if (kind !== 'show' || scope || !next) return [];
		const left = (list: Ep[]) => list.filter((e) => !watched.has(`${e.season}:${e.episode}`));
		const out: Choice[] = [
			{
				id: 'next',
				title: t('discover.titleWatched.episodeChoice', { season: next.season, episode: next.episode }),
				sub: t('mediafiles.titleWatched.nextUpChip'),
				eps: [next]
			}
		];
		const seasonEps = aired.filter((e) => e.season === next.season);
		const seasonLeft = left(seasonEps);
		if (seasonLeft.length) out.push({ id: 'season', title: seasonName(next.season), sub: countWord(seasonEps.length), eps: seasonLeft, season: next.season });
		const allLeft = left(aired);
		if (allLeft.length && new Set(aired.map((e) => e.season)).size > 1) out.push({ id: 'show', title: t('discover.titleWatched.wholeShow'), sub: countWord(aired.length), eps: allLeft });
		return out;
	});

	let selected = $state('next');
	const current = $derived(choices.find((c) => c.id === selected) ?? choices[0]);

	// The episodes one press writes: the scope of a season control, else the
	// selected choice.
	const scopeEps = $derived(scope ? aired.filter((e) => e.season === scope.season && !watched.has(`${e.season}:${e.episode}`)) : []);
	const target = $derived<Ep[]>(kind === 'movie' ? [{ season: 0, episode: 0 }] : scope ? scopeEps : (current?.eps ?? []));

	// The release day of the target: the air day of one episode, the first air
	// day of a season or show mark, the home date of a movie. A day still ahead
	// is unknown, so no future date is sent.
	const releaseDay = $derived.by(() => {
		if (kind === 'movie') {
			const day = movie?.digital_date ?? movie?.physical_date ?? movie?.cinema_date ?? null;
			return day && day.slice(0, 10) <= today ? day.slice(0, 10) : null;
		}
		const days = target
			.map((e) => e.air_day)
			.filter((d): d is string => !!d)
			.sort();
		const first = days[0] ?? null;
		return first && first <= today ? first : null;
	});

	let busy = $state(false);
	let busyRow = $state<'now' | 'release' | 'pick' | null>(null);
	let requests = $state(0);
	let saved = $state(0);
	// The mark one save writes, captured when the save starts. The choices and
	// the target recompute from the plays as the store updates, and the words,
	// the counts and the release day must name what was pressed.
	let mark = $state<{ eps: Ep[]; total: number; releaseDay: string | null; choice: Choice | null; scope: { season: number } | null; offWatchlist: boolean } | null>(null);
	const total = $derived(mark ? mark.total : target.length);
	// The release day the when row shows: the captured one while that row saves.
	const shownReleaseDay = $derived(busyRow === 'release' && mark ? mark.releaseDay : releaseDay);
	// The saving line reads from the second request of one mark on.
	const savingLine = $derived(busy && requests >= 2);

	function undoOf(ids: number[]) {
		return () =>
			void unmarkPlayed(kind, tmdb, ids).catch(() => toasts.push(t('discover.titleWatched.undoFailed'), 'fail'));
	}

	function toastFor(ids: number[]) {
		const action = { label: t('discover.titleWatched.undo'), run: undoOf(ids) };
		const m = mark;
		if (kind === 'movie') {
			const word = m?.offWatchlist
				? t(phone ? 'discover.titleWatched.markedOffWatchlistPhone' : 'discover.titleWatched.markedOffWatchlist')
				: t('discover.titleWatched.marked');
			toasts.push(word, 'ok', { action });
			return;
		}
		if (m?.scope) {
			toasts.push(t('discover.titleWatched.markedSeason', { n: m.scope.season }), 'ok', { action });
			return;
		}
		if (m?.choice?.id === 'season' && m.choice.season !== undefined) {
			toasts.push(t('discover.titleWatched.markedSeason', { n: m.choice.season }), 'ok', { action });
			return;
		}
		if (m?.choice?.id === 'show') {
			toasts.push(t('discover.titleWatched.markedShow'), 'ok', { action });
			return;
		}
		const e = m?.eps[0];
		if (m && m.eps.length === 1 && e) {
			// The next episode after the mark, from the updated store.
			const after = nextEpisode(episodes, watchedEpisodes(kind, tmdb), today);
			const text =
				phone || !after
					? t('discover.titleWatched.markedEpisode', { season: e.season, episode: e.episode })
					: t('discover.titleWatched.markedNext', { season: e.season, episode: e.episode, nextSeason: after.season, nextEpisode: after.episode });
			toasts.push(text, 'ok', { action });
			return;
		}
		toasts.push(t('discover.titleWatched.marked'), 'ok', { action });
	}

	async function save(when: 'now' | 'release') {
		if (busy || !target.length) return;
		// Capture the mark before the store updates, so the words, the counts
		// and the release day name what was pressed.
		const eps = target;
		mark = { eps, total: eps.length, releaseDay, choice: current ?? null, scope, offWatchlist };
		busy = true;
		busyRow = when;
		requests = 0;
		saved = 0;
		const ids: number[] = [];
		try {
			if (kind === 'movie' || when === 'now') {
				// One request: one episode sends season and episode, several send
				// episodes, a movie neither.
				requests = 1;
				const body =
					kind === 'movie'
						? { kind, tmdb_id: tmdb }
						: eps.length === 1
							? { kind, tmdb_id: tmdb, season: eps[0].season, episode: eps[0].episode }
							: { kind, tmdb_id: tmdb, episodes: eps.map((e) => ({ season: e.season, episode: e.episode })) };
				ids.push(...(await markPlayed(kind, tmdb, body)));
				saved = eps.length;
			} else {
				// On release date each episode gets its own air day, one request
				// per day.
				const byDay = new Map<string, Ep[]>();
				for (const e of eps) {
					const day = e.air_day ?? today;
					byDay.set(day, [...(byDay.get(day) ?? []), e]);
				}
				for (const [day, list] of byDay) {
					requests += 1;
					const body =
						list.length === 1
							? { kind, tmdb_id: tmdb, season: list[0].season, episode: list[0].episode, watched_at: `${day}T12:00:00Z` }
							: { kind, tmdb_id: tmdb, episodes: list.map((e) => ({ season: e.season, episode: e.episode })), watched_at: `${day}T12:00:00Z` };
					ids.push(...(await markPlayed(kind, tmdb, body)));
					saved += list.length;
				}
			}
			toastFor(ids);
			onclose?.();
		} catch {
			if (saved > 0 && ids.length) {
				// A later request of one mark failed: what was saved stays, with
				// one Undo for it, and the sheet closes.
				toasts.push(t('discover.titleWatched.partial', { n: saved, total }), 'warn', {
					action: { label: t('discover.titleWatched.undo'), run: undoOf(ids) }
				});
				onclose?.();
			} else {
				// The first request failed: nothing was saved, the sheet stays open.
				toasts.push(t('discover.titleWatched.failed'), 'fail');
			}
		} finally {
			busy = false;
			busyRow = null;
			mark = null;
		}
	}

	// ---- The five forms of the mark sheet (variant round) ----

	// ?variant=A to E draws one of the five forms in place of the present
	// markup; no parameter keeps the present sheet. now draws the present
	// form from the same props, for the part page beside the five.
	const variantKey = $derived(page.url.searchParams.get('variant') ?? '');
	const forms: Record<string, Component<MarkSheetProps>> = { now: Now, A, B, C, D, E };
	const Variant = $derived(forms[variantKey] ?? null);

	// Pick a date opens the shared date sheet in its mark mode; the day it
	// returns saves the same target with that day.
	let pickOpen = $state(false);

	// The dots of a choice: every episode it covers, capped so a long show
	// still draws a small grid; the count word carries the total.
	function dotsOf(c: Choice) {
		const list =
			c.id === 'next'
				? c.eps
				: c.id === 'season' && c.season !== undefined
					? episodes.filter((e) => e.season === c.season)
					: episodes.filter((e) => e.season > 0);
		return list.slice(0, 60).map((e) => ({ watched: watched.has(`${e.season}:${e.episode}`), aired: isAired(e, today) }));
	}

	// The props every form shares. The host computes every fact and word; a
	// form only decides how the same facts are drawn and pressed.
	const sheetProps = $derived<MarkSheetProps>({
		kind: kind === 'movie' ? 'movie' : 'show',
		name,
		poster,
		title: t('discover.titleWatched.markAsWatched'),
		whatLabel: t('discover.titleWatched.whatDidYouWatch'),
		whenLabel: kind === 'movie' ? t('discover.titleWatched.whenDidYouWatch') : t('discover.titleWatched.when'),
		choices: choices.map((c) => ({ id: c.id, title: c.title, sub: c.sub, dots: dotsOf(c) })),
		selectedId: selected,
		scopeLine: scope ? `${seasonName(scope.season)} · ${countWord(aired.filter((e) => e.season === scope.season).length)}` : null,
		loading: loadingEpisodes,
		todayWord: date(today),
		todayDay: today,
		releaseWord: shownReleaseDay ? date(shownReleaseDay) : null,
		noDateWord: t('discover.movieFacts.noDateYet'),
		nowWord: t('discover.titleWatched.justNow'),
		releaseAnswerWord: t('discover.titleWatched.onReleaseDate'),
		pickWord: t('discover.titleWatched.pickADate'),
		busy: busyRow,
		savingLine: savingLine ? t('discover.titleWatched.saving', { done: saved, total }) : null,
		closable,
		phone,
		onselect: (id) => (selected = id),
		onsave: (when) => void save(when),
		onpick: () => (pickOpen = true),
		onpickday: (day) => void savePick(day),
		onclose: () => onclose?.()
	});

	// A day picked in a calendar saves the same target with that day, one
	// request; a failure saves nothing, so the sheet stays open.
	async function savePick(day: string) {
		if (busy || !target.length) return;
		pickOpen = false;
		const eps = target;
		mark = { eps, total: eps.length, releaseDay, choice: current ?? null, scope, offWatchlist };
		busy = true;
		busyRow = 'pick';
		requests = 1;
		saved = 0;
		try {
			const body =
				kind === 'movie'
					? { kind, tmdb_id: tmdb, watched_at: `${day}T12:00:00Z` }
					: eps.length === 1
						? { kind, tmdb_id: tmdb, season: eps[0].season, episode: eps[0].episode, watched_at: `${day}T12:00:00Z` }
						: { kind, tmdb_id: tmdb, episodes: eps.map((e) => ({ season: e.season, episode: e.episode })), watched_at: `${day}T12:00:00Z` };
			const ids = await markPlayed(kind, tmdb, body);
			saved = eps.length;
			toastFor(ids);
			onclose?.();
		} catch {
			toasts.push(t('discover.titleWatched.failed'), 'fail');
		} finally {
			busy = false;
			busyRow = null;
			mark = null;
		}
	}

	// ---- The menu behind the green Watched button (phase 007) ----

	const watchedAt = $derived(watchedDay(kind, tmdb));
	const dateWord = $derived(watchedAt ? date(watchedAt) : '');
	let dateOpen = $state(false);
	let dateMode = $state<'change' | 'rewatch'>('change');
	let menuBusy = $state(false);

	// The date sheet for Change date or Watched again. The menu sheet closes
	// so one window stands on the page at a time.
	export function openDate(mode: 'change' | 'rewatch') {
		dateMode = mode;
		dateOpen = true;
		open = false;
	}

	// Remove from watched. A show asks first, a movie does not; one Undo
	// brings every play back with its date.
	export async function remove() {
		if (menuBusy) return;
		open = false;
		if (kind === 'show') {
			const yes = await ask(t('discover.titleWatched.removeQuestion', { name }), {
				yes: t('discover.titleWatched.removeFromWatched'),
				no: t('discover.titleWatched.keepWatched'),
				danger: true
			});
			if (!yes) return;
		}
		menuBusy = true;
		try {
			const snapshot = await removeOwnPlays(kind, tmdb);
			toasts.push(t('discover.titleWatched.removed'), 'ok', {
				action: {
					label: t('discover.titleWatched.undo'),
					run: () => void restoreOwnPlays(kind, tmdb, snapshot).catch(() => toasts.push(t('discover.titleWatched.undoFailed'), 'fail'))
				}
			});
		} catch {
			toasts.push(t('discover.titleWatched.failed'), 'fail');
		} finally {
			menuBusy = false;
		}
	}

	const at = (day: string) => `${day}T12:00:00Z`;
	async function saveDate(day: string) {
		if (menuBusy) return;
		dateOpen = false;
		menuBusy = true;
		try {
			if (dateMode === 'change') {
				const before = await changePlayDates(kind, tmdb, day);
				toasts.push(t('discover.titleWatched.dateChanged'), 'ok', {
					action: {
						label: t('discover.titleWatched.undo'),
						run: () => void restorePlayDates(kind, tmdb, before).catch(() => toasts.push(t('discover.titleWatched.undoFailed'), 'fail'))
					}
				});
			} else {
				// Watched again only adds: every aired episode outside the
				// specials gets a new play, and the earlier plays stay.
				const body =
					kind === 'movie'
						? { kind, tmdb_id: tmdb, watched_at: at(day) }
						: { kind, tmdb_id: tmdb, episodes: aired.map((e) => ({ season: e.season, episode: e.episode })), watched_at: at(day) };
				const ids = await markPlayed(kind, tmdb, body);
				toasts.push(t('discover.titleWatched.markedAgain'), 'ok', { action: { label: t('discover.titleWatched.undo'), run: undoOf(ids) } });
			}
		} catch {
			toasts.push(t('discover.titleWatched.failed'), 'fail');
		} finally {
			menuBusy = false;
		}
	}
</script>

{#if mode === 'menu'}
	<Sheet bind:open title={t('discover.titleWatched.watchedOn', { date: dateWord })} hideTitle size="sm">
		<div class="mw-sheet">
			<div class="mw-head">
				{#if phone && poster}<img class="mw-poster" src={sized(poster, 'poster', 92)} alt="" />{/if}
				<div class="mw-headtext">
					<h3 class="mw-title">{t('discover.titleWatched.watchedOn', { date: dateWord })}</h3>
					<p class="mw-name">{name}</p>
				</div>
				<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="lg" tooltip={false} onclick={() => (open = false)} />
			</div>
			{#if kind === 'show'}<p class="mw-scope">{t('discover.titleWatched.airedEpisodes', { n: airedCount })}</p>{/if}
			<div class="mw-when">
				<button type="button" class="mw-row" onclick={() => openDate('change')} disabled={menuBusy} data-testid="watched-change-date">
					<Icon name="calendar" size={16} />
					<span class="mw-row-word">{t('discover.titleWatched.changeDate')}</span>
					<span class="mw-row-date">{dateWord}</span>
				</button>
				<button type="button" class="mw-row" onclick={() => openDate('rewatch')} disabled={menuBusy} data-testid="watched-again">
					<Icon name="replay" size={16} />
					<span class="mw-row-word">{t('discover.titleWatched.watchedAgain')}</span>
				</button>
				<button type="button" class="mw-row danger" onclick={() => void remove()} disabled={menuBusy} data-testid="watched-remove">
					<Icon name="trash" size={16} />
					<span class="mw-row-word">{t('discover.titleWatched.removeFromWatched')}</span>
				</button>
			</div>
		</div>
	</Sheet>
	<DateSheet bind:open={dateOpen} {name} {poster} releaseDate={kind === 'movie' ? releaseDay : null} mode={dateMode} initialDay={dateMode === 'change' ? watchedAt : null} onsave={(day) => void saveDate(day)} />
{:else}
	{#if Variant}
		<Variant {...sheetProps} />
	{:else}
<div class="mw-sheet">
	<div class="mw-head">
		{#if phone && poster}<img class="mw-poster" src={sized(poster, 'poster', 92)} alt="" />{/if}
		<div class="mw-headtext">
			<h3 class="mw-title">{t('discover.titleWatched.markAsWatched')}</h3>
			{#if phone}<p class="mw-name">{name}</p>{/if}
		</div>
		{#if closable}<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="lg" tooltip={false} onclick={() => onclose?.()} />{/if}
	</div>

	{#if kind === 'show'}
		{#if scope}
			<p class="mw-scope">
				{seasonName(scope.season)} · {countWord(aired.filter((e) => e.season === scope.season).length)}
			</p>
			<p class="mw-label">{t('discover.titleWatched.when')}</p>
		{:else}
			<p class="mw-label" id="mw-what">{t('discover.titleWatched.whatDidYouWatch')}</p>
			{#if loadingEpisodes}
				<div class="mw-choices" aria-busy="true">
					{#each [0, 1, 2] as i (i)}<span class="mw-choice mw-skel"></span>{/each}
				</div>
			{:else}
				<div class="mw-choices" role="radiogroup" aria-labelledby="mw-what">
					{#each choices as c (c.id)}
						<button
							type="button"
							class="mw-choice"
							class:on={current?.id === c.id}
							role="radio"
							aria-checked={current?.id === c.id}
							onclick={() => (selected = c.id)}
							disabled={busy}
							data-testid="choice-{c.id}"
						>
							<span class="mw-c-title">{c.title}</span>
							<span class="mw-c-sub">{c.sub}</span>
						</button>
					{/each}
				</div>
			{/if}
			<p class="mw-label">{t('discover.titleWatched.when')}</p>
		{/if}
	{:else if kind === 'movie'}
		<p class="mw-label">{t('discover.titleWatched.whenDidYouWatch')}</p>
	{/if}

	<div class="mw-when">
		<button type="button" class="mw-row" onclick={() => void save('now')} disabled={busy} aria-busy={busyRow === 'now'} data-testid="when-now">
			{#if busyRow === 'now'}<span class="mw-spin" aria-hidden="true"></span>{:else}<Icon name="check" size={16} />{/if}
			<span class="mw-row-word">{t('discover.titleWatched.justNow')}</span>
			<span class="mw-row-date">{date(today)}</span>
		</button>
		<button type="button" class="mw-row" onclick={() => void save('release')} disabled={busy || !releaseDay} aria-busy={busyRow === 'release'} data-testid="when-release">
			{#if busyRow === 'release'}<span class="mw-spin" aria-hidden="true"></span>{:else}<Icon name="calendar" size={16} />{/if}
			<span class="mw-row-word">{t('discover.titleWatched.onReleaseDate')}</span>
			<span class="mw-row-date">{shownReleaseDay ? date(shownReleaseDay) : t('discover.movieFacts.noDateYet')}</span>
		</button>
		<button type="button" class="mw-row" onclick={() => (pickOpen = true)} disabled={busy} aria-busy={busyRow === 'pick'} data-testid="when-pick">
			{#if busyRow === 'pick'}<span class="mw-spin" aria-hidden="true"></span>{:else}<Icon name="calendarPlus" size={16} />{/if}
			<span class="mw-row-word">{t('discover.titleWatched.pickADate')}</span>
			<Icon name="chevronRight" size={16} />
		</button>
	</div>
	{#if savingLine}<p class="mw-saving" role="status">{t('discover.titleWatched.saving', { done: saved, total })}</p>{/if}
</div>
	{/if}
	<DateSheet bind:open={pickOpen} {name} {poster} releaseDate={releaseDay} mode="rewatch" onsave={(day) => void savePick(day)} />
{/if}

<style>
	.mw-sheet { display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; }
	.mw-head { display: flex; align-items: center; gap: var(--s-3); min-width: 0; }
	.mw-poster { flex: none; width: var(--s-12); aspect-ratio: 2 / 3; object-fit: cover; border-radius: var(--r-sm); background: var(--surface-2); }
	.mw-headtext { flex: 1; min-width: 0; }
	.mw-title { margin: 0; font: var(--t-title3); }
	.mw-name { margin: 0; color: var(--text-muted); font: var(--t-callout); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.mw-label { margin: 0; color: var(--text-muted); font: var(--t-subhead); font-weight: 600; }
	.mw-scope { margin: 0; font: var(--t-headline); }
	.mw-choices { display: flex; gap: var(--s-2); }
	.mw-choice {
		flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--s-1);
		min-height: var(--tap); padding: var(--s-2);
		border: var(--border-w) solid var(--line); border-radius: var(--r-btn);
		background: var(--surface-2); color: var(--text); font: inherit; cursor: pointer; text-align: center;
	}
	.mw-choice.on { background: var(--text); border-color: var(--text); color: var(--bg); }
	.mw-choice:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.mw-c-title { font: var(--t-headline); }
	.mw-c-sub { color: var(--text-muted); font: var(--t-footnote); }
	.mw-choice.on .mw-c-sub { color: inherit; opacity: 0.75; }
	.mw-skel { min-height: calc(var(--tap) * 2); }
	.mw-when { display: flex; flex-direction: column; border: var(--border-w) solid var(--line); border-radius: var(--r-btn); overflow: hidden; }
	.mw-row {
		display: flex; align-items: center; gap: var(--s-3);
		min-height: var(--tap); padding: 0 var(--s-4);
		background: var(--surface-1); color: var(--text);
		border: 0; border-top: var(--border-w) solid var(--line);
		font: var(--t-headline); cursor: pointer; text-align: start;
	}
	.mw-row:first-child { border-top: 0; }
	.mw-row:hover:not(:disabled) { background: var(--surface-2); }
	.mw-row:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.mw-row.danger { color: var(--fail-text); }
	.mw-row-word { flex: 1; min-width: 0; }
	.mw-row-date { color: var(--text-muted); font: var(--t-callout); font-variant-numeric: tabular-nums; }
	.mw-spin { flex: none; width: var(--s-4); height: var(--s-4); border-radius: 50%; border: var(--border-w) solid currentColor; border-right-color: transparent; animation: mw-spin 0.8s linear infinite; }
	@keyframes mw-spin { to { transform: rotate(1turn); } }
	.mw-saving { margin: 0; color: var(--text-muted); font: var(--t-callout); font-variant-numeric: tabular-nums; }
</style>
