<!--
	The watched marks of a title that is not in the Library. The full form
	draws one Mark watched button for a movie, or the seasons of a show with
	a mark button each, and turns into a pressed Watched button with a menu
	once the title is marked. The seasonsOnly form draws only the season
	list with a SeasonTick each, for a host that keeps its own Mark watched
	button. The part reads the play state itself and draws nothing when that
	answers 404, which is what a Kid gets. The rows use the title page's own
	list and row classes, kept on one line on a phone.
-->
<script lang="ts">
	import { untrack } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import { api } from '#lib/core/api.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { ask } from '#lib/ui/ask.svelte.ts';
	import { seasonName } from '#lib/shows/index.ts';
	import {
		DateSheet,
		MarkPlayedSheet,
		SeasonTick,
		addRewatch,
		loadPlays,
		playTarget,
		playsNow,
		removeWatched,
		restoreWatched,
		seasonEpisodes,
		targetPath,
		undoCreated,
		updatePlayDate,
		type PlayEpisode,
		type PlayTarget,
		type TitlePlays
	} from '#lib/mediafiles/index.ts';

	let {
		kind,
		tmdb,
		ids,
		name,
		seasons,
		releaseDate = null,
		seasonsOnly = false,
		onchanged
	}: {
		kind: 'movie' | 'show';
		tmdb?: string;
		ids?: Record<string, string | undefined> | null;
		name: string;
		seasons?: { number: number; episodes?: number }[];
		releaseDate?: string | null;
		seasonsOnly?: boolean;
		onchanged?: () => void;
	} = $props();

	// The key of this title. The tmdb prop joins the ids when they lack it.
	const target = $derived<PlayTarget>(playTarget(kind, ids?.tmdb ? ids : { ...(ids ?? {}), ...(tmdb ? { tmdb } : {}) }));
	const key = $derived(targetPath(target));
	// Undefined while the read runs, null when it answered 404 or failed.
	const answer = $derived(playsNow.byKey[key]);
	$effect(() => {
		const tgt = target;
		untrack(() => void loadPlays(tgt));
	});

	// Date-only values pin to UTC, so the air day comparison reads the same way.
	const today = new Date().toISOString().slice(0, 10);

	type SeasonRead = { episodes: PlayEpisode[] } | { error: true };
	let reads = $state<Record<number, SeasonRead>>({});
	let readSig = '';

	// Specials sort last, the rest newest first, as the season folds do.
	const ordered = $derived([...(seasons ?? [])].sort((a, b) => Number(a.number === 0) - Number(b.number === 0) || b.number - a.number));

	// The episodes of each season, read at most four at a time.
	$effect(() => {
		if (kind !== 'show' || !target.tmdb_id || !seasons) return;
		const id = target.tmdb_id;
		const list = ordered.map((s) => s.number);
		const sig = `${id}:${list.join(',')}`;
		if (sig === readSig) return;
		readSig = sig;
		reads = {};
		untrack(() => {
			void (async () => {
				for (let i = 0; i < list.length; i += 4) {
					await Promise.all(list.slice(i, i + 4).map((n) => readSeason(id, n)));
				}
			})();
		});
	});

	async function readSeason(id: string, n: number) {
		try {
			const r = await api.get<{ episodes?: { number: number; name?: string; air_day?: string }[] }>(
				`/metadata/show/${encodeURIComponent(id)}/seasons/${n}`
			);
			reads[n] = { episodes: (r.episodes ?? []).map((e) => ({ season: n, episode: e.number, name: e.name, air_day: e.air_day })) };
		} catch {
			reads[n] = { error: true };
		}
	}

	function retry(n: number) {
		const id = target.tmdb_id;
		if (!id) return;
		delete reads[n];
		void readSeason(id, n);
	}

	// The rows of the answer, matched on TMDB or source numbers.
	function rowOf(a: TitlePlays | null, season: number, episode: number) {
		return (a?.episodes ?? []).find((r) => (r.tmdb_season ?? r.season) === season && (r.tmdb_episode ?? r.episode) === episode);
	}

	function watchedRow(a: TitlePlays | null, season: number, episode: number): boolean {
		const r = rowOf(a, season, episode);
		return !!r && r.watched && !r.hidden;
	}

	// The tick state of one season, read from the answer itself: the shared
	// helpers count Library titles only.
	function seasonWatched(a: TitlePlays | null, season: number, episodes: PlayEpisode[]): 'none' | 'some' | 'all' | null {
		const aired = seasonEpisodes(episodes, season, today);
		if (!aired.length) return null;
		const n = aired.filter((e) => watchedRow(a, season, e.episode)).length;
		return n === 0 ? 'none' : n === aired.length ? 'all' : 'some';
	}

	function seasonFraction(a: TitlePlays | null, season: number, episodes: PlayEpisode[]): number {
		const aired = seasonEpisodes(episodes, season, today);
		if (!aired.length) return 0;
		return aired.filter((e) => watchedRow(a, season, e.episode)).length / aired.length;
	}

	// The movie row and the watched state of the whole title.
	const movieRow = $derived(answer ? rowOf(answer, 0, 0) : undefined);
	const movieWatched = $derived(!!movieRow && movieRow.watched && !movieRow.hidden);

	const watchedEpisodes = $derived.by(() => {
		const out: PlayEpisode[] = [];
		for (const r of answer?.episodes ?? []) {
			if (r.watched && !r.hidden) out.push({ season: r.tmdb_season ?? r.season, episode: r.tmdb_episode ?? r.episode });
		}
		return out;
	});

	// A show is watched when every aired episode outside specials is watched.
	const showWatched = $derived.by(() => {
		if (kind !== 'show' || !answer) return false;
		let any = false;
		for (const s of ordered) {
			if (s.number === 0) continue;
			const read = reads[s.number];
			if (!read || 'error' in read) return false;
			const aired = seasonEpisodes(read.episodes, s.number, today);
			if (!aired.length) continue;
			any = true;
			if (aired.some((e) => !watchedRow(answer, s.number, e.episode))) return false;
		}
		return any;
	});

	const watched = $derived(kind === 'movie' ? movieWatched : showWatched);

	// The date of the mark: the movie row, or the newest play of the show.
	const watchedDate = $derived.by(() => {
		if (kind === 'movie') return movieRow?.last_watched_at ?? '';
		let latest = '';
		for (const r of answer?.episodes ?? []) {
			if (!r.watched || r.hidden) continue;
			const at = r.last_watched_at ?? '';
			if (at > latest) latest = at;
		}
		return latest;
	});
	const pillLabel = $derived(watchedDate ? t('mediafiles.target.watched', { date: date(watchedDate) }) : t('mediafiles.watched.all'));

	// The own play a date change saves on: the movie row, or the newest play.
	const changePlayId = $derived.by(() => {
		if (kind === 'movie') return movieRow?.play_id;
		let best: { at: string; id: number } | null = null;
		for (const r of answer?.episodes ?? []) {
			if (!r.watched || r.hidden || r.play_id === undefined) continue;
			const at = r.last_watched_at ?? '';
			if (!best || at > best.at) best = { at, id: r.play_id };
		}
		return best?.id;
	});

	let sheetOpen = $state(false);
	let dateOpen = $state(false);
	let picked = $state<number | null>(null);

	const menuItems = $derived<MenuItem[]>([
		{ label: t('mediafiles.target.changeDate'), icon: 'calendar', onselect: () => (dateOpen = true), testid: 'menu-change-date' },
		{ label: t('mediafiles.target.watchedAgain'), icon: 'replay', onselect: () => void rewatch(), testid: 'menu-watched-again' },
		{ kind: 'separator' },
		{ label: t('mediafiles.target.removeMark'), icon: 'trash', destructive: true, onselect: () => void remove(), testid: 'menu-remove-mark' }
	]);

	function failed() {
		toasts.push(t('mediafiles.target.failed'), 'fail');
	}

	async function rewatch() {
		try {
			const list = kind === 'movie' ? [{ season: 0, episode: 0 }] : watchedEpisodes;
			let created: number[] = [];
			for (const e of list) created.push(...(await addRewatch(target, e.season, e.episode)));
			undoCreated(created, t('mediafiles.target.rewatchAdded', { name }), target);
			onchanged?.();
		} catch {
			failed();
		}
	}

	async function remove() {
		// A show asks first, a movie removes at once.
		if (kind === 'show') {
			const said = await ask(t('mediafiles.mark.removeTitle', { season: name }), { yes: t('mediafiles.target.removeMark'), danger: true });
			if (!said) return;
		}
		try {
			const removed = await removeWatched(target, kind === 'movie' ? [{ season: 0, episode: 0 }] : watchedEpisodes);
			toasts.push(t('mediafiles.plays.removed', { name }), 'ok', {
				action: { label: t('mediafiles.plays.undo'), run: () => void restoreWatched(removed) }
			});
			onchanged?.();
		} catch {
			failed();
		}
	}

	// Change date saves the new day on the own play of the mark. A failure
	// keeps the sheet open, so the error goes up after the toast.
	async function saveDate(iso: string) {
		if (changePlayId === undefined) return;
		try {
			await updatePlayDate(changePlayId, iso);
			onchanged?.();
		} catch {
			failed();
			throw new Error('save failed');
		}
	}

	function openSeason(n: number) {
		picked = n;
		sheetOpen = true;
	}

	const pickedEpisodes = $derived.by(() => {
		if (picked === null) return [];
		const read = reads[picked];
		return read && 'episodes' in read ? read.episodes : [];
	});
</script>

{#if answer === undefined}
	<div role="status" aria-label={t('mediafiles.target.loadingSeasons')} data-testid="target-plays">
		{#each [0, 1] as i (i)}<div class="tp-row"><Skeleton lines={1} width="45%" /></div>{/each}
	</div>
{:else if answer === null}
	<!-- A Kid or a hidden kind: the part draws nothing at all. -->
{:else if kind === 'show' && !seasons}
	<div role="status" aria-label={t('mediafiles.target.loadingSeasons')} data-testid="target-plays">
		{#each [0, 1] as i (i)}<div class="tp-row"><Skeleton lines={1} width="45%" /></div>{/each}
	</div>
{:else if kind === 'show' && !ordered.length}
	<p class="tp-none" data-testid="target-plays">{t('mediafiles.target.noSeasons')}</p>
{:else if seasonsOnly}
	<ul class="tp-list" data-testid="target-plays">
		{#each ordered as s (s.number)}
			{@const read = reads[s.number]}
			<li class="tp-row">
				<span class="tp-name">
					{seasonName(s.number)}
					{#if read && 'error' in read}<span class="tp-fail">{t('mediafiles.target.seasonReadFailed')}</span>{/if}
				</span>
				<span class="tp-end">
					{#if read && 'error' in read}
						<Button size="sm" variant="secondary" onclick={() => retry(s.number)}>{t('ui.loadError.tryAgain')}</Button>
					{:else if read}
						<SeasonTick
							{target}
							season={s.number}
							episodes={read.episodes}
							seasonWord={seasonName(s.number)}
							{name}
							watched={seasonWatched(answer, s.number, read.episodes) ?? undefined}
							fraction={seasonFraction(answer, s.number, read.episodes)}
						/>
					{:else}
						<Skeleton lines={1} width="44px" />
					{/if}
				</span>
			</li>
		{/each}
	</ul>
{:else if watched}
	<div class="tp-watched" data-testid="target-plays">
		<div class="tp-menu">
			<Menu label={pillLabel} items={menuItems} width={240} variant="button">
				{#snippet trigger()}
					<span class="tp-pill" data-testid="target-watched">
						<Icon name="check" size={16} />
						<span>{pillLabel}</span>
						<Icon name="chevronDown" size={14} />
					</span>
				{/snippet}
			</Menu>
		</div>
		{#if !watchedDate}<span class="tp-unknown">{t('mediafiles.date.unknown')}</span>{/if}
	</div>
{:else if kind === 'movie'}
	<div class="tp-mark" data-testid="target-plays">
		<Button variant="primary" size="lg" icon="check" full onclick={() => (sheetOpen = true)}>{t('mediafiles.target.markWatched')}</Button>
	</div>
{:else}
	<ul class="tp-list" data-testid="target-plays">
		{#each ordered as s (s.number)}
			{@const read = reads[s.number]}
			<li class="tp-row">
				<span class="tp-name">
					{seasonName(s.number)}
					{#if read && 'error' in read}<span class="tp-fail">{t('mediafiles.target.seasonReadFailed')}</span>{/if}
				</span>
				<span class="tp-end">
					{#if read && 'error' in read}
						<Button size="sm" variant="secondary" onclick={() => retry(s.number)}>{t('ui.loadError.tryAgain')}</Button>
					{:else if read}
						<Button size="sm" variant="secondary" icon="check" onclick={() => openSeason(s.number)}>
							{t('mediafiles.target.markSeason', { season: seasonName(s.number) })}
						</Button>
					{:else}
						<Skeleton lines={1} width="44px" />
					{/if}
				</span>
			</li>
		{/each}
	</ul>
{/if}

{#if answer}
	{#if kind === 'movie'}
		<MarkPlayedSheet bind:open={sheetOpen} mode="movie" {target} {name} {releaseDate} ondone={() => onchanged?.()} />
	{:else}
		<MarkPlayedSheet
			bind:open={sheetOpen}
			mode="season"
			{target}
			{name}
			season={picked ?? undefined}
			seasonWord={picked === null ? '' : seasonName(picked)}
			episodes={pickedEpisodes}
			ondone={() => onchanged?.()}
		/>
	{/if}
	<DateSheet bind:open={dateOpen} {name} line={name} value={watchedDate || null} {releaseDate} onpick={saveDate} onclose={() => (dateOpen = false)} />
{/if}

<style>
	/* The page's own row classes stack on a narrow phone; these rows stay on
		one line, name at the start, control at the end. */
	.tp-row {
		flex-direction: row;
		align-items: center;
	}
	.tp-name {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
		color: var(--text);
		font: var(--t-headline);
		overflow-wrap: anywhere;
	}
	.tp-end {
		display: flex;
		align-items: center;
		gap: 10px;
		flex: none;
	}
	.tp-fail {
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.tp-none {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.tp-mark {
		max-width: 420px;
	}
	.tp-watched {
		display: flex;
		align-items: center;
		gap: 10px;
		flex-wrap: wrap;
	}
	.tp-menu :global(.trigger.button) {
		min-height: var(--tap);
		padding: 0;
		background: none;
		border-radius: var(--r-pill);
	}
	.tp-pill {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: var(--tap);
		padding: 0 14px;
		border-radius: var(--r-pill);
		background: var(--ok);
		color: var(--on-art);
		font: var(--t-headline);
		font-weight: 600;
		white-space: nowrap;
	}
	.tp-unknown {
		color: var(--text-muted);
		font: var(--t-callout);
	}
</style>
