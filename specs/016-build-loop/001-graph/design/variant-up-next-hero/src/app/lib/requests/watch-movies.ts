// The pure helpers of the Movies to watch part: which Watchlist items are
// movies to watch, the release words of a movie not out yet, and the list
// names per show the Up next search reads.
import { listName, type ListItem, type PersonalList } from './personal-lists.ts';

// A dropped title key: kind and TMDB id, else the ref, as loadDropped answers.
export type DroppedKey = { kind: string; tmdb_id?: string; ref?: string };

const keyOf = (kind: string, tmdb: string, ref: string) => (tmdb ? `${kind}:${tmdb}` : `${kind}:ref:${ref}`);

// The movies of the Watchlist in list order: kind movie, not watched (the
// read already hides watched Watchlist items, this keeps the rule local) and
// not among the dropped titles. A failed read of the drops passes an empty
// list, so it hides nothing.
export function watchMovies(items: ListItem[], dropped: DroppedKey[]): ListItem[] {
	const out = new Set(dropped.map((d) => keyOf(d.kind, d.tmdb_id ?? '', d.ref ?? '')));
	return items
		.filter((i) => i.kind === 'movie' && !i.watched && !out.has(keyOf(i.kind, i.tmdb_id, i.ref)))
		.sort((a, b) => a.position - b.position || a.id - b.id);
}

// The release words of a movie that is not out yet: in cinemas when the item
// carries the flag, else not out, and bySelf when a title_id exists, so the
// row can add the downloads-by-itself line.
export function releaseWords(item: ListItem): { word: 'in_cinemas' | 'not_out'; bySelf: boolean } {
	return { word: item.in_cinemas ? 'in_cinemas' : 'not_out', bySelf: item.title_id != null };
}

// The full release date as the owner writes it, such as 23 February, 2026.
// The day has no time zone, so it is read and written in UTC.
export function releaseDate(item: ListItem, locale?: string): string {
	const d = new Date(`${(item.release_date ?? '').slice(0, 10)}T00:00:00Z`);
	if (Number.isNaN(d.getTime())) return '';
	const month = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(d);
	return `${d.getUTCDate()} ${month}, ${d.getUTCFullYear()}`;
}

// The list names per show, keyed the way filterShows reads them:
// `show:{tmdb_id}`, or `show:{ref}` when a show has no TMDB id. A show on more
// than one list carries all the names, joined with '; '.
export function listNamesByTitle(lists: PersonalList[], itemsByList: Record<number, ListItem[]>): Record<string, string> {
	const out: Record<string, string[]> = {};
	for (const list of lists) {
		for (const item of itemsByList[list.id] ?? []) {
			if (item.kind !== 'show') continue;
			const key = `show:${item.tmdb_id || item.ref}`;
			(out[key] ??= []).push(listName(list));
		}
	}
	const flat: Record<string, string> = {};
	for (const [key, names] of Object.entries(out)) flat[key] = names.join('; ');
	return flat;
}
