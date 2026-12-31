// The made-up facts of the part page, mirroring the demo dataset so every
// picture tells the same story: the show keeps 13 of its 55 aired episodes
// watched, the next up is S2 E4, season 2 has 10 episodes with 7 left to
// mark, and the whole show has 55 aired of 60. The film has no release day
// yet. The names and posters arrive from the demo server, not from here.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { date } from '#lib/core/format.ts';
import { seasonName } from '#lib/shows/labels.ts';
import type { MarkChoice, MarkSheetProps } from './types.ts';

const noop = () => {};

export interface Meta {
	name: string;
	poster: string | null;
}

const countWord = (n: number) => t(n === 1 ? 'shows.list.countOne' : 'shows.list.countOther', { n });

// Season 2: ten episodes, all out, the first three already watched.
function seasonDots() {
	return Array.from({ length: 10 }, (_, i) => ({ watched: i < 3, aired: true }));
}

// The whole show: six seasons of ten, season 6 has only its first five out,
// season 1 and the first three of season 2 are watched.
function showDots() {
	const out: { watched: boolean; aired: boolean }[] = [];
	for (let s = 1; s <= 6; s++) {
		for (let e = 1; e <= 10; e++) {
			out.push({ watched: s === 1 || (s === 2 && e <= 3), aired: !(s === 6 && e > 5) });
		}
	}
	return out;
}

export function showChoices(): MarkChoice[] {
	return [
		{
			id: 'next',
			title: t('discover.titleWatched.episodeChoice', { season: 2, episode: 4 }),
			sub: t('mediafiles.titleWatched.nextUpChip'),
			dots: [{ watched: false, aired: true }]
		},
		{ id: 'season', title: seasonName(2), sub: countWord(10), dots: seasonDots() },
		{ id: 'show', title: t('discover.titleWatched.wholeShow'), sub: countWord(55), dots: showDots() }
	];
}

// The words every rendering shares, read from the same message files the app
// uses. The release day is the air day of S2 E4, the first day a press would
// write for any of the three choices.
function words() {
	const today = new Date().toISOString().slice(0, 10);
	return {
		title: t('discover.titleWatched.markAsWatched'),
		whatLabel: t('discover.titleWatched.whatDidYouWatch'),
		whenLabel: t('discover.titleWatched.when'),
		movieWhenLabel: t('discover.titleWatched.whenDidYouWatch'),
		todayWord: date(today),
		todayDay: today,
		releaseWord: date('2022-07-12'),
		noDateWord: t('discover.movieFacts.noDateYet'),
		nowWord: t('discover.titleWatched.justNow'),
		releaseAnswerWord: t('discover.titleWatched.onReleaseDate'),
		pickWord: t('discover.titleWatched.pickADate')
	};
}

export function showProps(meta: Meta, over: Partial<MarkSheetProps> = {}): MarkSheetProps {
	const w = words();
	return {
		kind: 'show',
		name: meta.name,
		poster: meta.poster,
		title: w.title,
		whatLabel: w.whatLabel,
		whenLabel: w.whenLabel,
		choices: showChoices(),
		selectedId: 'next',
		loading: false,
		todayWord: w.todayWord,
		todayDay: w.todayDay,
		releaseWord: w.releaseWord,
		noDateWord: w.noDateWord,
		nowWord: w.nowWord,
		releaseAnswerWord: w.releaseAnswerWord,
		pickWord: w.pickWord,
		busy: null,
		savingLine: null,
		closable: true,
		onselect: noop,
		onsave: noop,
		onpick: noop,
		onpickday: noop,
		onclose: noop,
		...over
	};
}

// The film asks only when, and its release day is still ahead, so the release
// answer stays off with its reason.
export function movieProps(meta: Meta, over: Partial<MarkSheetProps> = {}): MarkSheetProps {
	const w = words();
	return {
		...showProps(meta, over),
		kind: 'movie',
		whatLabel: '',
		whenLabel: w.movieWhenLabel,
		choices: [],
		selectedId: '',
		releaseWord: null
	};
}
