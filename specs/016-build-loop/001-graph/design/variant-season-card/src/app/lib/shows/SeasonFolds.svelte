<script lang="ts">
	// Season cards with the server facts of a show in the Library, and the
	// opened season as compact episode rows. An owned show reads its episodes
	// once with files=1; a show outside the Library reads the metadata season
	// when its card opens. The watched circles, the watched dates and the next
	// episode read the per-title answer of the stand-in plays store, the same
	// read the progress panel uses. Feature 1 owns the real store.
	// Everyone who may mark gets the season entries: the dots menu item and
	// the opened season's button open the mark sheet at the when rows for that
	// season, and an unwatched aired row of a show in the Library gets a
	// pressable circle that asks about the earlier episodes under the row.
	import { api } from '#lib/core/api.ts';
	import { date } from '#lib/core/format.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import { untrack } from 'svelte';
	import { seasonName } from './labels.ts';
	import { fileHere, saveHref } from '#lib/mediafiles/index.ts';
	import { titlePlays, loadTitlePlays, markPlayed, unmarkPlayed, watchedEpisodes } from '#lib/mediafiles/plays.svelte.ts';
	import { nextEpisode, isAired } from '#lib/mediafiles/watched.ts';
	import SeasonCard from './SeasonCard.svelte';
	import EpisodeList, { type EpisodeRow } from './EpisodeList.svelte';
	import TickCircle from './TickCircle.svelte';
	import TitleWatchedSheet from '#lib/discover/TitleWatchedSheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { page } from '$app/state';
	import { canMarkSeason, showDownload } from '#lib/variants/season-card/shared.ts';
	import A from '#lib/variants/season-card/A.svelte';
	import B from '#lib/variants/season-card/B.svelte';
	import C from '#lib/variants/season-card/C.svelte';
	import D from '#lib/variants/season-card/D.svelte';
	import E from '#lib/variants/season-card/E.svelte';

	type Facts = { number: number; name?: string; episodes?: number; aired?: number; in_library?: number; downloading?: number; failed?: number; not_out_yet?: number };
	type MetaSeason = { number: number; episodes?: number; year?: number; art?: string | null };
	type Slot = { state?: string; file_id?: number; file?: { ID?: number } | null; file_missing?: boolean };
	type Ep = { id: number; season: number; episode: number; name?: string; air_day?: string; slots?: Slot[] };

	let {
		tmdb,
		titleId,
		seasons = [],
		serverSeasons = [],
		fallback = null,
		manage = false,
		canAsk = false,
		canSave = false,
		canMark = false,
		name = '',
		poster = null,
		onchanged,
		oncheck,
		onrequest,
		onadd,
		seasonPercent
	}: {
		tmdb: string;
		titleId?: number;
		seasons?: MetaSeason[];
		serverSeasons?: Facts[];
		fallback?: string | null;
		manage?: boolean;
		canAsk?: boolean;
		canSave?: boolean;
		/** May mark episodes and seasons watched: the season entries show. */
		canMark?: boolean;
		/** The show's name and poster, for the head of the mark sheet. */
		name?: string;
		poster?: string | null;
		onchanged?: () => void | Promise<void>;
		oncheck?: (n: number) => void;
		onrequest?: (season: number, episode: number) => void;
		onadd?: (n: number) => void;
		seasonPercent?: (n: number) => number | null;
	} = $props();

	const owned = $derived(!!titleId);

	// The design variant of the season card, when ?variant=A to E is set.
	// With no variant the present card renders, unchanged.
	const variantKey = $derived(page.url.searchParams.get('variant') ?? '');
	const variantCards: Record<string, unknown> = { A, B, C, D, E };
	const VariantCard = $derived(variantKey ? (variantCards[variantKey] ?? null) : null);

	let opened = $state<Set<number>>(new Set());
	let episodes = $state<Ep[] | null>(null);
	let episodesError = $state(false);
	let metaEps = $state<Record<number, Ep[] | 'error' | 'loading'>>({});
	let busySeason = $state<number | null>(null);
	let saveOpen = $state(false);
	let saveSeason = $state<number | null>(null);
	// The mark sheet a season entry opens, at the when rows for that season.
	let markOpen = $state(false);
	let markSeason = $state<number | null>(null);
	// The earlier-episode question under a ticked row: the ticked episode and
	// the earlier aired, unwatched ones of the same season.
	let question = $state<{ season: number; episode: number; earlier: Ep[] } | null>(null);

	// The viewer's phone, for the toast words.
	let phone = $state(false);
	$effect(() => {
		const mq = matchMedia('(max-width: 767px)');
		const set = () => (phone = mq.matches);
		set();
		mq.addEventListener('change', set);
		return () => mq.removeEventListener('change', set);
	});

	function openMark(n: number) {
		markSeason = n;
		markOpen = true;
	}

	// The per-title watched answer of the stand-in store, the same read the
	// progress panel uses, so the ticks, the dates and the panel agree.
	const entry = $derived(titlePlays('show', tmdb));
	const plays = $derived(entry && entry !== 'loading' && entry !== 'error' ? entry.episodes : []);

	// One episode read and the watched read for a show in the Library.
	function loadEpisodes() {
		const id = titleId;
		if (!id) return;
		episodes = null;
		episodesError = false;
		api
			.get<{ episodes?: Ep[] }>(`/titles/${id}/episodes?files=1`)
			.then((r) => (episodes = r.episodes ?? []))
			.catch(() => (episodesError = true));
	}

	$effect(() => {
		const id = titleId;
		const key = tmdb;
		untrack(() => void loadTitlePlays('show', key));
		if (!id) return;
		loadEpisodes();
	});

	// The viewer's today, on their own clock.
	const today = $derived(new Date().toISOString().slice(0, 10));
	// The next episode of an owned show, from the same episode list the cards
	// read. A show outside the Library loads its seasons one at a time, so no
	// next episode shows there.
	const next = $derived(owned && episodes ? nextEpisode(episodes, plays, today) : null);

	const cards = $derived.by(() => {
		const meta = new Map(seasons.map((s) => [s.number, s]));
		const source = owned ? serverSeasons : seasons;
		return [...source]
			.map((s) => {
				const m = meta.get(s.number);
				const list = owned ? (episodes ?? []).filter((e) => e.season === s.number) : Array.isArray(metaEps[s.number]) ? (metaEps[s.number] as Ep[]) : [];
				const days = list.map((e) => e.air_day).filter((d): d is string => !!d).sort();
				const facts = owned ? (s as Facts) : null;
				return {
					number: s.number,
					label: s.number === 0 ? t('shows.season.specials') : seasonName(s.number),
					episodes: owned ? ((s as Facts).episodes ?? m?.episodes ?? 0) : (m?.episodes ?? 0),
					year: m?.year,
					art: m?.art ?? null,
					first: days[0] ?? null,
					last: days[days.length - 1] ?? null,
					facts
				};
			})
			.sort((a, b) => Number(a.number === 0) - Number(b.number === 0) || a.number - b.number);
	});

	const regularCount = $derived(cards.filter((c) => c.number > 0).length);
	// The newest season with aired episodes, with the first and last day that
	// really aired, for the desktop heading line. Days still ahead stay out,
	// so the line never calls a future date aired.
	const newestAired = $derived.by(() => {
		const card = cards.filter((c) => c.number > 0 && (c.facts?.aired ?? 0) > 0).sort((a, b) => b.number - a.number)[0];
		if (!card) return null;
		const days = raw(card.number)
			.map((e) => e.air_day)
			.filter((d) => d && Date.parse(d) <= Date.now())
			.sort();
		if (!days.length) return null;
		return { number: card.number, first: days[0], last: days[days.length - 1] };
	});

	function toggle(n: number) {
		const next = new Set(opened);
		if (next.has(n)) next.delete(n);
		else next.add(n);
		opened = next;
		if (!owned && next.has(n)) readMeta(n);
	}

	function readMeta(n: number) {
		if (metaEps[n] === 'loading' || Array.isArray(metaEps[n])) return;
		metaEps[n] = 'loading';
		api
			.get<{ episodes?: Ep[] }>(`/metadata/show/${encodeURIComponent(tmdb)}/seasons/${n}`)
			.then((r) => (metaEps[n] = (r.episodes ?? []).map((e, i) => ({ id: i + 1, season: n, episode: e.episode ?? e.number, name: e.name, air_day: e.air_day, slots: [] }))))
			.catch(() => (metaEps[n] = 'error'));
	}

	function raw(n: number): Ep[] {
		const list = owned ? (episodes ?? []) : Array.isArray(metaEps[n]) ? (metaEps[n] as Ep[]) : [];
		return list.filter((e) => e.season === n).sort((a, b) => a.episode - b.episode);
	}

	function rowsOf(list: Ep[]): EpisodeRow[] {
		return list.map((e) => {
			const play = plays.find((p) => p.watched && p.season === e.season && p.episode === e.episode);
			const day = play?.last_watched_at?.slice(0, 10);
			return {
				key: e.id,
				number: String(e.episode),
				name: e.name ?? '',
				when: e.air_day ? date(e.air_day) : t('shows.seasonCard.noDate'),
				// The watched day of the row, on the viewer's clock.
				note: day ? (day === today ? t('mediafiles.titleWatched.watchedToday') : t('mediafiles.titleWatched.watchedOn', { date: date(day) })) : undefined,
				chip: next && next.season === e.season && next.episode === e.episode ? t('mediafiles.titleWatched.nextUpChip') : undefined
			};
		});
	}

	// One state per row: not aired, on the server, downloading, failed or
	// to download.
	function rowState(e: Ep): 'notAired' | 'onServer' | 'downloading' | 'failed' | 'download' {
		const air = e.air_day ? Date.parse(e.air_day) : NaN;
		if (Number.isFinite(air) && air > Date.now()) return 'notAired';
		const slot = (e.slots ?? [])[0];
		if (slot && fileHere(slot as any)) return 'onServer';
		if (slot?.state === 'downloading' || slot?.state === 'importing') return 'downloading';
		if (slot?.state === 'failed') return 'failed';
		return 'download';
	}

	const code = (e: Ep) => `S${String(e.season).padStart(2, '0')}E${String(e.episode).padStart(2, '0')}`;
	const played = (e: Ep) => plays.some((p) => p.watched && p.season === e.season && p.episode === e.episode);
	const watchedOf = (n: number) => plays.filter((p) => p.watched && p.season === n).length;

	async function downloadSeason(n: number) {
		if (!titleId || busySeason !== null) return;
		busySeason = n;
		try {
			await api.put(`/titles/${titleId}/seasons/${n}`, { keep_up_to_date: true });
			await api.post(`/titles/${titleId}/search`, { season: n });
			await onchanged?.();
		} finally {
			busySeason = null;
		}
	}

	async function downloadEpisode(e: Ep) {
		if (!titleId) return;
		await api.post(`/titles/${titleId}/search`, { item_id: e.id });
		await onchanged?.();
	}

	function cardDownload(n: number) {
		if (owned) void downloadSeason(n);
		else onadd?.(n);
	}

	function openSave(n: number) {
		saveSeason = n;
		saveOpen = true;
	}

	// A press on the circle of an unwatched aired row: the earlier aired,
	// unwatched episodes of the same season are offered under the row. With
	// none earlier, the press marks the one episode at once.
	function askQuestion(e: Ep) {
		const earlier = raw(e.season).filter((x) => x.episode < e.episode && isAired(x, today) && !played(x));
		if (!earlier.length) return void saveQuestion([e]);
		question = { season: e.season, episode: e.episode, earlier };
	}

	// "4 and 5" for the question words.
	const listWords = (nums: number[]) => (nums.length <= 1 ? nums.join('') : nums.slice(0, -1).join(', ') + ' and ' + nums[nums.length - 1]);

	// The question's buttons save through the stand-in store, with one Undo
	// for every id of the mark, and the toast words of the sheet.
	async function saveQuestion(eps: Ep[]) {
		question = null;
		if (!eps.length) return;
		try {
			const ids = await markPlayed(
				'show',
				tmdb,
				eps.length === 1
					? { kind: 'show', tmdb_id: tmdb, season: eps[0].season, episode: eps[0].episode }
					: { kind: 'show', tmdb_id: tmdb, episodes: eps.map((e) => ({ season: e.season, episode: e.episode })) }
			);
			const action = {
				label: t('discover.titleWatched.undo'),
				run: () => void unmarkPlayed('show', tmdb, ids).catch(() => toasts.push(t('discover.titleWatched.undoFailed'), 'fail'))
			};
			if (eps.length === 1) {
				const e = eps[0];
				const after = nextEpisode(episodes ?? [], watchedEpisodes('show', tmdb), today);
				const text =
					phone || !after
						? t('discover.titleWatched.markedEpisode', { season: e.season, episode: e.episode })
						: t('discover.titleWatched.markedNext', { season: e.season, episode: e.episode, nextSeason: after.season, nextEpisode: after.episode });
				toasts.push(text, 'ok', { action });
			} else {
				toasts.push(t('discover.titleWatched.marked'), 'ok', { action });
			}
		} catch {
			toasts.push(t('discover.titleWatched.failed'), 'fail');
		}
	}

	const saveFiles = $derived(
		saveSeason === null
			? []
			: raw(saveSeason)
					.map((e) => ({ e, slot: (e.slots ?? [])[0] }))
					.filter(({ slot }) => slot && fileHere(slot as any) && slot.file_id)
					.map(({ e, slot }) => ({ id: e.id, code: code(e), name: e.name ?? '', href: saveHref(titleId, slot.file_id) }))
	);
</script>

{#if cards.length}
	<section class="tp-section seasons" aria-labelledby="h-seasons" data-testid="season-row">
		<div class="h-row">
			<h2 id="h-seasons" class="tp-h2">{t(regularCount === 1 ? 'shows.page.seasonCountOne' : 'shows.page.seasonCountOther', { n: regularCount })}</h2>
			{#if newestAired}<p class="aired">{t('shows.seasonCard.aired', { n: newestAired.number, first: date(newestAired.first), last: date(newestAired.last) })}</p>{/if}
			{#if next}<p class="nextup">{t('mediafiles.titleWatched.nextUpHeading', { season: next.season, episode: next.episode })}</p>{/if}
		</div>
		<div class="cards">
			{#each cards as c (c.number)}
				{@const Card = VariantCard ?? SeasonCard}
				{@const watched = watchedOf(c.number)}
				{@const markable = canMarkSeason(canMark, watched, c.episodes)}
				<Card
					season={c}
					open={opened.has(c.number)}
					{manage}
					{canSave}
					{canMark}
					{titleId}
					busy={busySeason === c.number}
					{watched}
					nextUp={next && next.season === c.number ? next.episode : null}
					percent={seasonPercent?.(c.number) ?? null}
					ontoggle={toggle}
					ondownload={cardDownload}
					oncheck={(n) => oncheck?.(n)}
					onsave={openSave}
					onmark={openMark}
				>
					{#if opened.has(c.number)}
						{@const list = raw(c.number)}
						{@const downloadable = showDownload(c, manage)}
						<div class="body" id="season-body-{c.number}">
							{#if owned && (manage || markable)}
								<div class="actions" class:checkOnly={!markable && !downloadable}>
									{#if downloadable}
										<Button size="sm" icon="download" class="dl" disabled={busySeason === c.number} onclick={() => void downloadSeason(c.number)}>{t('shows.seasonCard.downloadSeason', { season: c.label.toLowerCase() })}</Button>
									{/if}
									{#if manage}<Button size="sm" icon="list" class="check" onclick={() => oncheck?.(c.number)}>{t('shows.seasonCard.checkReleases')}</Button>{/if}
									{#if markable}
										<Button size="sm" icon="check" class="mark" onclick={() => openMark(c.number)}>
											<span class="lbl-d">{t('discover.titleWatched.markSeasonWatched')}</span>
											<span class="lbl-p">{t('discover.titleWatched.markWatched')}</span>
										</Button>
									{/if}
								</div>
							{/if}
							{#if owned}
								{#if episodesError}
									<LoadError hasData={false} onretry={loadEpisodes} />
								{:else if episodes === null}
									<div class="sk" aria-busy="true">{#each [0, 1, 2] as i (i)}<Skeleton lines={2} />{/each}</div>
								{:else if !list.length}
									<p class="small muted">{t('shows.seasonCard.noEpisodes')}</p>
								{:else}
									{#snippet rowStatus(i: number)}
										{@const st = rowState(list[i])}
										{#if st === 'onServer'}{' · '}{t('shows.seasonCard.episodeOnServer')}{:else if st === 'downloading'}{' · '}{t('shows.seasonCard.episodeDownloading')}{:else if st === 'failed'}{' · '}{t('shows.seasonCard.episodeFailed')}{/if}
									{/snippet}
									{#snippet rowAction(i: number)}
										{@const e = list[i]}
										{@const st = rowState(e)}
										{#if st === 'onServer'}
											{@const href = saveHref(titleId, (e.slots ?? [])[0]?.file_id)}
											{#if canSave && href}<a class="save" {href} download aria-label="{t('shows.seasonCard.episodeSave')} {code(e)}"><Icon name="download" size={14} />{t('shows.seasonCard.episodeSave')}</a>{/if}
										{:else if st === 'download' || st === 'failed'}
											{#if manage}
												<Button size="sm" icon="download" class="dl" aria-label="{t('shows.seasonCard.episodeDownload')} {code(e)}" onclick={() => void downloadEpisode(e)}>{t('shows.seasonCard.episodeDownload')}</Button>
											{:else if canAsk}
												<Button size="sm" icon="wish" aria-label="{t('shows.seasonCard.episodeRequest')} {code(e)}" onclick={() => onrequest?.(e.season, e.episode)}>{t('shows.seasonCard.episodeRequest')}</Button>
											{/if}
										{/if}
									{/snippet}
									{#snippet rowTick(i: number)}
										{@const e = list[i]}
										{@const isPlayed = played(e)}
										<TickCircle
											watched={isPlayed ? 1 : 0}
											total={1}
											pressable={canMark && !isPlayed && isAired(e, today)}
											label={t('discover.titleWatched.markEpisode', { season: e.season, episode: e.episode })}
											ontick={() => askQuestion(e)}
										/>
									{/snippet}
									{#snippet rowAfter(i: number)}
										{#if question && question.season === c.number && question.episode === list[i].episode}
											{@const q = question}
											<div class="ask" data-testid="ask-earlier">
												<p class="ask-q">{t('discover.titleWatched.askEarlier', { list: listWords(q.earlier.map((x) => x.episode)) })}</p>
												<div class="ask-btns">
													<Button size="sm" variant="secondary" onclick={() => void saveQuestion([list[i]])}>{t('discover.titleWatched.onlyThisOne')}</Button>
													<Button size="sm" variant="primary" onclick={() => void saveQuestion([...q.earlier, list[i]])}>
														{t('discover.titleWatched.markAll', { list: q.earlier.map((x) => x.episode).join(', '), episode: String(list[i].episode) })}
													</Button>
												</div>
											</div>
										{/if}
									{/snippet}
									<EpisodeList compact rows={rowsOf(list)} {fallback} status={rowStatus} action={rowAction} tick={rowTick} after={rowAfter} />
								{/if}
							{:else}
								{#if metaEps[c.number] === 'error'}
									<LoadError hasData={false} onretry={() => readMeta(c.number)} />
								{:else if !Array.isArray(metaEps[c.number])}
									<div class="sk" aria-busy="true">{#each [0, 1, 2] as i (i)}<Skeleton lines={2} />{/each}</div>
								{:else if !list.length}
									<p class="small muted">{t('shows.seasonCard.noEpisodes')}</p>
								{:else}
									{#snippet metaAction(i: number)}
										{@const e = list[i]}
										{#if canAsk}
											<Button size="sm" icon="wish" aria-label="{t('shows.seasonCard.episodeRequest')} {code(e)}" onclick={() => onrequest?.(e.season, e.episode)}>{t('shows.seasonCard.episodeRequest')}</Button>
										{/if}
									{/snippet}
									{#snippet metaTick(i: number)}
										<TickCircle watched={played(list[i]) ? 1 : 0} total={1} />
									{/snippet}
									<EpisodeList compact rows={rowsOf(list)} {fallback} action={metaAction} tick={metaTick} />
								{/if}
							{/if}
						</div>
					{/if}
				</Card>
			{/each}
		</div>
	</section>
{/if}

<Sheet bind:open={saveOpen} title={t('shows.seasonCard.saveSheetTitle')} size="sm">
	{#if saveFiles.length}
		<ul class="files">
			{#each saveFiles as f (f.id)}
				<li>
					<a class="file" href={f.href} download>
						<Icon name="download" size={15} />
						<span class="grow">{f.code} · {f.name}</span>
						<span class="word">{t('shows.seasonCard.saveFile')}</span>
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="small muted">{t('shows.seasonCard.noFiles')}</p>
	{/if}
</Sheet>

<!-- A season entry opens the mark sheet at the when rows for that season. -->
<Sheet bind:open={markOpen} title={t('discover.titleWatched.markAsWatched')} hideTitle size="sm">
	{#if markOpen && markSeason !== null}
		<TitleWatchedSheet kind="show" {tmdb} {name} {poster} {titleId} {seasons} scope={{ season: markSeason }} closable onclose={() => (markOpen = false)} />
	{/if}
</Sheet>

<style>
	.h-row { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
	.aired { margin: 0; color: var(--text-muted); font: var(--t-callout); }
	/* The next episode words sit in the heading on a phone only. */
	.nextup { display: none; margin: 0; color: var(--text-muted); font: var(--t-callout); }
	.cards { display: flex; flex-direction: column; gap: 10px; margin-top: 12px; }
	.body { flex: 1 1 100%; padding: 2px 0 8px; }
	.actions { display: flex; gap: 10px; flex-wrap: wrap; padding: 8px 0 12px; }
	:global(.ui-btn.dl) { background: var(--accent-fill); border-color: var(--accent-fill); color: var(--text-on-red); }
	:global(.ui-btn.dl:hover) { background: var(--accent-fill-hover); border-color: var(--accent-fill-hover); }
	.save { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; color: var(--text); font: 600 14px/1 var(--font-ui); text-decoration: underline; text-underline-offset: 3px; }
	.sk { display: flex; flex-direction: column; gap: 10px; padding: 8px 0; }
	/* The season mark button reads Mark season watched on desktop and Mark
	   watched on a phone. */
	.lbl-p { display: none; }
	/* The earlier-episode question under a ticked row. */
	.ask { padding: var(--s-2) 0 var(--s-3); }
	.ask-q { margin: 0 0 var(--s-2); font: var(--t-callout); }
	.ask-btns { display: flex; gap: var(--s-2); flex-wrap: wrap; }
	.files { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
	.files li + li { border-top: 1px solid var(--line); }
	.file { display: flex; align-items: center; gap: 10px; min-height: 48px; color: var(--text); text-decoration: none; }
	.file .grow { flex: 1; min-width: 0; font: var(--t-callout); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.file .word { color: var(--accent-text); font: 600 14px/1 var(--font-ui); }
	@media (max-width: 767px) {
		.aired { display: none; }
		.nextup { display: block; }
		.actions.checkOnly, .actions :global(.ui-btn.check) { display: none; }
		.lbl-d { display: none; }
		.lbl-p { display: inline; }
	}
</style>
