<!--
	The mark sheet. Episode mode asks once about earlier unwatched aired
	episodes and marks with the answer. Season and movie mode embed the date
	sheet. Rewatch mode offers Watched again and Remove marks, and Remove marks
	asks first. Closing writes nothing.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { sized } from '#lib/core/tmdb-image.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import DateSheet from './DateSheet.svelte';
	import { todayDay } from './month-picker.ts';
	import { dateChoiceToIso, earlierUnwatched, episodeList, seasonEpisodes, targetPath, type DateChoice, type PlayEpisode, type PlayTarget } from './plays.ts';
	import { episodeStateOf, markEpisode, markMovie, markSeason, playsNow, removeWatched, restoreWatched, undoCreated } from './plays.svelte.ts';

	let {
		open = $bindable(false),
		mode,
		target,
		name = '',
		poster,
		season,
		episode,
		seasonWord = '',
		episodes = [],
		releaseDate,
		report,
		ondone
	}: {
		open?: boolean;
		mode: 'movie' | 'episode' | 'season' | 'rewatch';
		target: PlayTarget;
		name?: string;
		poster?: string | null;
		season?: number;
		episode?: number;
		seasonWord?: string;
		episodes?: PlayEpisode[];
		releaseDate?: string | null;
		/** Receives the chosen episodes and writes nothing, for a caller that saves. */
		report?: (episodes: PlayEpisode[]) => void;
		ondone?: () => void;
	} = $props();

	const today = todayDay();
	let step = $state<'menu' | 'confirm'>('menu');
	let busy = $state(false);

	$effect(() => {
		if (open) {
			step = 'menu';
			busy = false;
		}
	});

	const aired = $derived(season === undefined ? [] : seasonEpisodes(episodes, season, today));
	// The aired unwatched episodes a season mark would save. Outside the
	// Library the shared helper answers null, so the rows of the cached
	// answer are read themselves, as the target plays part reads them.
	const toMark = $derived(aired.filter((e) => !isWatched(season ?? 0, e.episode)));

	function isWatched(season: number, episode: number): boolean {
		const state = episodeStateOf(target, season, episode);
		if (state) return state.watched;
		const answer = playsNow.byKey[targetPath(target)];
		const row = (answer?.episodes ?? []).find((r) => (r.tmdb_season ?? r.season) === season && (r.tmdb_episode ?? r.episode) === episode);
		return !!row && !!row.watched && !row.hidden;
	}
	// The earlier unwatched aired episodes the question asks about.
	const earlier = $derived(
		season === undefined || episode === undefined
			? []
			: earlierUnwatched(episodes, season, episode, (e) => !!episodeStateOf(target, season, e.episode)?.watched, today)
	);
	const question = $derived(
		earlier.length === 1
			? t('mediafiles.mark.earlierTitleOne', { n: earlier[0].episode })
			: t('mediafiles.mark.earlierTitle', { list: episodeList(earlier.map((e) => e.episode)) })
	);
	const markList = $derived(t('mediafiles.mark.markList', { list: episodeList([...earlier.map((e) => e.episode), episode ?? 0]) }));
	// The line names the episode, with its name when the list carries one.
	const epName = $derived(episodes.find((e) => e.season === season && e.episode === episode)?.name ?? '');
	const line = $derived(mode === 'episode' ? [epName, `S${season} E${episode}`].filter(Boolean).join(', ') : name);
	// The release row labels the air day of the first episode the mark saves.
	const firstDay = $derived(releaseDate ?? toMark[0]?.air_day ?? null);
	// How many plays a removal takes away.
	const playCount = $derived(
		aired.reduce((n, e) => {
			const row = episodeStateOf(target, season ?? 0, e.episode);
			return n + (row?.playId ? 1 : 0) + (row?.synced ? 1 : 0);
		}, 0)
	);

	function failed() {
		toasts.push(t('mediafiles.plays.failed'), 'fail');
	}

	async function answerEpisode(all: boolean) {
		if (busy || season === undefined || episode === undefined) return;
		const list = all ? [...earlier, { season, episode }] : [{ season, episode }];
		// A caller that saves takes the chosen episodes and writes nothing here.
		if (report) {
			report(list);
			open = false;
			return;
		}
		busy = true;
		try {
			const ids = await markEpisode(target, list);
			undoCreated(ids, t('mediafiles.plays.markedEpisode', { season, episode }), target);
			open = false;
			ondone?.();
		} catch {
			failed();
		} finally {
			busy = false;
		}
	}

	// The date sheet save of a season or a movie. A failure keeps the sheet
	// open, so the error goes up after the toast.
	async function saveDate(iso: string, choice: DateChoice) {
		busy = true;
		try {
			let ids: number[] = [];
			if (mode === 'movie') {
				ids = await markMovie(target, choice === 'now' ? undefined : iso);
				undoCreated(ids, t('mediafiles.plays.marked', { name }), target);
			} else if (choice === 'release') {
				// Each episode gets its own air day, one request per day.
				const byDay = new Map<string, PlayEpisode[]>();
				for (const e of toMark) {
					const d = e.air_day ?? '';
					byDay.set(d, [...(byDay.get(d) ?? []), e]);
				}
				for (const [d, group] of byDay) ids.push(...(await markEpisode(target, group, dateChoiceToIso('release', d))));
				undoCreated(ids, t('mediafiles.mark.seasonDone', { season: seasonWord }), target);
			} else {
				ids = await markSeason(target, toMark, choice === 'now' ? undefined : iso);
				undoCreated(ids, t('mediafiles.mark.seasonDone', { season: seasonWord }), target);
			}
			ondone?.();
		} catch {
			failed();
			throw new Error('save failed');
		} finally {
			busy = false;
		}
	}

	async function rewatch() {
		if (busy) return;
		busy = true;
		try {
			const ids = await markSeason(target, aired);
			undoCreated(ids, t('mediafiles.rewatch.done', { name: name || seasonWord }), target);
			open = false;
			ondone?.();
		} catch {
			failed();
		} finally {
			busy = false;
		}
	}

	async function remove() {
		if (busy) return;
		busy = true;
		try {
			const removed = await removeWatched(target, aired);
			toasts.push(t('mediafiles.mark.removed', { season: seasonWord }), 'ok', {
				action: { label: t('mediafiles.plays.undo'), run: () => void restoreWatched(removed) }
			});
			open = false;
			ondone?.();
		} catch {
			failed();
		} finally {
			busy = false;
		}
	}
</script>

{#if mode === 'season' || mode === 'movie'}
	<DateSheet
		bind:open
		name={mode === 'season' ? seasonWord : name}
		line={mode === 'season' ? t('mediafiles.date.seasonLine', { name: seasonWord, count: toMark.length }) : name}
		{poster}
		releaseDate={firstDay}
		onpick={saveDate}
		onclose={() => (open = false)}
	/>
{:else}
	<Sheet bind:open title={mode === 'episode' ? question : t('mediafiles.mark.season', { season: seasonWord })} size="sm" hideTitle onclose={() => (open = false)}>
		{#if mode === 'episode'}
			<div class="head">
				{#if poster}<span class="art"><img src={sized(poster, 'poster', 88)} alt="" onerror={(e) => (e.currentTarget.style.display = 'none')} /></span>{/if}
				<div class="titles">
					<h3 aria-hidden="true">{question}</h3>
					<p>{line}</p>
				</div>
				<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="sm" tooltip={false} onclick={() => (open = false)} />
			</div>
			<div class="answers">
				<Button variant="secondary" size="lg" onclick={() => answerEpisode(false)} disabled={busy}>{t('mediafiles.mark.onlyThis')}</Button>
				<Button variant="primary" size="lg" busy={busy} onclick={() => answerEpisode(true)}>{markList}</Button>
			</div>
		{:else if step === 'menu'}
			<div class="head">
				{#if poster}<span class="art"><img src={sized(poster, 'poster', 88)} alt="" onerror={(e) => (e.currentTarget.style.display = 'none')} /></span>{/if}
				<div class="titles">
					<h3 aria-hidden="true">{t('mediafiles.mark.season', { season: seasonWord })}</h3>
					{#if name}<p>{name}</p>{/if}
				</div>
				<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="sm" tooltip={false} onclick={() => (open = false)} />
			</div>
			<div class="rows">
				<button type="button" class="row" onclick={rewatch} disabled={busy} data-testid="menu-rewatch">
					<Icon name="replay" size={20} />
					<span class="row-text">
						<span>{t('mediafiles.rewatch.button')}</span>
						<span class="sub">{t('mediafiles.rewatch.adds')}</span>
					</span>
				</button>
				<button type="button" class="row danger" onclick={() => (step = 'confirm')} data-testid="menu-remove">
					<Icon name="trash" size={20} />
					<span class="row-text"><span>{t('mediafiles.mark.removeSeason')}</span></span>
				</button>
			</div>
		{:else}
			<div class="head">
				<div class="titles">
					<h3 aria-hidden="true">{t('mediafiles.mark.removeTitle', { season: seasonWord })}</h3>
				</div>
				<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="sm" tooltip={false} onclick={() => (open = false)} />
			</div>
			<p class="note">{t('mediafiles.mark.removeText', { count: playCount })}</p>
			<div class="answers">
				<Button variant="secondary" size="lg" autofocus data-testid="confirm-keep" onclick={() => (open = false)}>{t('mediafiles.mark.removeKeep')}</Button>
				<Button variant="destructive" size="lg" busy={busy} data-testid="confirm-remove" onclick={remove}>{t('mediafiles.mark.removeSeason')}</Button>
			</div>
		{/if}
	</Sheet>
{/if}

<style>
	.head {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 4px 0 14px;
	}
	.art {
		flex: none;
		width: 44px;
		aspect-ratio: 2 / 3;
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-2);
	}
	.art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.titles {
		flex: 1;
		min-width: 0;
	}
	.titles h3 {
		margin: 0;
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.titles p {
		margin: 2px 0 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.answers {
		display: flex;
		gap: 8px;
		justify-content: flex-end;
		flex-wrap: wrap;
	}
	.rows {
		border: 1px solid var(--line);
		border-radius: var(--r-panel);
		overflow: hidden;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 12px;
		width: 100%;
		padding: 14px;
		border: 0;
		border-bottom: 1px solid var(--line);
		background: none;
		color: var(--text);
		font: var(--t-headline);
		text-align: start;
		cursor: pointer;
	}
	.row:last-child {
		border-bottom: 0;
	}
	.row.danger {
		color: var(--fail-text);
	}
	.row-text {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.sub {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.note {
		margin: 0 0 16px;
		color: var(--text-muted);
		font: var(--t-callout);
	}
</style>
