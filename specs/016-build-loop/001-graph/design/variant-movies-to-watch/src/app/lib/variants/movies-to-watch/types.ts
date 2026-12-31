// One props type for all five movies-to-watch variants, so any variant
// replaces any other without a change in the page. The five forms, written
// down before the build:
//   A poster wall   bare poster grid, the action only on the hovered poster
//   B big rows      airy rows, a large poster, the name beside it, icon action
//   C tight lines   open divided rows, name and year on one line, the state
//                   word stacked over the quiet action at the row end
//   D sideways shelf one snap-scroll strip, the action rides the poster foot
//   E film cards    a 2-up grid of filled cards, each with its foot button
// Every form shows the same facts: name, year, state word, the bySelf line,
// the action, the sent word where the action stands, the count and See all.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { actionFor, type ListDisplayItem, type ListItem } from '#lib/requests/personal-lists.ts';
import { releaseWords } from '#lib/requests/watch-movies.ts';

export interface MoviesToWatchProps {
	layout: 'panel' | 'row';
	oncount?: (n: number) => void;
	/** Data drawn straight, with no read. The watch page leaves it out and the part reads the lists itself. */
	data?: MoviesData;
}

export type MovieState = 'on_server' | 'missing' | 'in_cinemas' | 'not_out' | 'unknown';

export interface MovieRow {
	id: number;
	name: string;
	year: string;
	poster?: string;
	href: string;
	state: MovieState;
	stateWord: string;
	bySelf: boolean;
	action: 'download' | 'request' | null;
	sent: 'search' | 'request' | null;
	sentWord: string;
	actionWord: string;
	actionAria: string;
	actionIcon: 'download' | 'requests';
}

export interface MoviesData {
	listId: number;
	/** All movies of the set, so the count words name them, not only the six shown. */
	total: number;
	/** The first six, in list order. */
	rows: MovieRow[];
}

// The word a sent press leaves where the action stood.
export function sentWordOf(s: 'search' | 'request' | null): string {
	return s === 'search' ? t('watch.state.searching') : s === 'request' ? t('watch.movies.requested') : '';
}

// The facts of one movie, the same for every form. The state word stands next
// to the year; the sent word stands where the action would stand.
export function rowFacts(item: ListItem, d: ListDisplayItem | undefined, canManage: boolean, canAsk: boolean): MovieRow {
	const name = d?.name ?? '';
	const rel = item.server_state === 'not_out_yet' ? releaseWords(item) : null;
	const state: MovieState =
		item.server_state === 'on_server'
			? 'on_server'
			: item.server_state === 'not_on_server'
				? 'missing'
				: rel
					? rel.word === 'in_cinemas'
						? 'in_cinemas'
						: 'not_out'
					: 'unknown';
	const stateWord =
		state === 'on_server'
			? t('watch.state.onServer')
			: state === 'missing'
				? t('watch.state.missing')
				: state === 'in_cinemas'
					? t('watch.movies.inCinemas')
					: state === 'not_out'
						? t('watch.movies.notOut')
						: '';
	const action = actionFor(item, canManage, canAsk);
	const sent = item.sent ?? null;
	const date = item.release_date ?? '';
	return {
		id: item.id,
		name,
		year: date.length >= 4 ? date.slice(0, 4) : '',
		poster: d?.poster,
		href: d?.href ?? '',
		state,
		stateWord,
		bySelf: rel?.bySelf ?? false,
		action,
		sent,
		sentWord: sentWordOf(sent),
		actionWord: action === 'request' ? t('watch.movies.request') : t('watch.action.download'),
		actionAria: action === 'request' ? t('watch.movies.requestAria', { name }) : t('watch.movies.downloadAria', { name }),
		actionIcon: action === 'request' ? 'requests' : 'download'
	};
}

// The data of one list: the first six rows in list order, the count of all.
export function buildData(listId: number, movies: ListItem[], display: Map<number, ListDisplayItem>, canManage: boolean, canAsk: boolean): MoviesData {
	return {
		listId,
		total: movies.length,
		rows: movies.slice(0, 6).map((item) => rowFacts(item, display.get(item.id), canManage, canAsk))
	};
}

// A small shelf drawn from a bigger one, for the state examples of the part
// page. The count names the rows the example holds.
export function sample(data: MoviesData, rows: MovieRow[]): MoviesData {
	return { ...data, rows, total: rows.length };
}

// The same shelf with presses already sent, for the sent example.
export function withSent(data: MoviesData, sent: Record<number, 'search' | 'request'>): MoviesData {
	return {
		...data,
		rows: data.rows.map((row) => {
			const s = sent[row.id];
			if (!s) return row;
			return { ...row, action: null, sent: s, sentWord: sentWordOf(s) };
		})
	};
}
