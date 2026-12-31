// One props type for all five still-to-rate variants, so any variant replaces
// any other without a change in the page. The five forms, written down before
// the build:
//   A one title at a time   one title holds the stage with its ten values, a
//                           filmstrip of the queue brings any title forward
//   B poster wall           a wrapping grid of covers, each with its own scale
//   C quiet table           dense divided rows, every fact in its own aligned
//                           column, one connected scale in the last column
//   D big key rows          the identity on one line, ten large keys under it
//   E sideways shelf        one snap-scroll shelf of large covers, a
//                           connected scale under each
// Every form shows the same facts and words: the poster, the name, the
// finished line with its date, the Not on the server mark, the count line,
// Show more, and the loading, failed, checking and empty states. On a wide
// list one press of one of ten values saves; on a narrow list Rate opens the
// score sheet.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { date } from '#lib/core/format.ts';
import type { StillItem } from '#lib/requests/ratings.ts';

export interface StillToRateProps {
	/** Drawn straight, with no read and no save. The ratings page leaves it out and the variant reads the still store itself. */
	data?: StillView;
	/** Injected mode only: what a press does. The real save flow runs when data is absent. */
	onscore?: (item: StillItem, n: number) => void;
	onrate?: (item: StillItem) => void;
	onmore?: () => void;
	onretry?: () => void;
}

// Everything the component draws, in one object, so a picture can hand it over.
export interface StillView {
	state: 'loading' | 'failed' | 'ready';
	enabled: boolean;
	linked: boolean;
	complete: boolean;
	checkFailed: boolean;
	items: StillItem[];
	total: number;
	/** The key of the row whose score is saving, empty when none. */
	busy: string;
	moreBusy: boolean;
}

export const keyOf = (item: StillItem) => `${item.kind}:${item.tmdb_id}:${item.season}`;

// A season row carries its season number beside the show name. A whole show row does not.
export function nameOf(item: StillItem): string {
	return item.kind === 'show' && item.season > 0 ? t('requests.ratings.stillSeasonName', { name: item.name, n: item.season }) : item.name;
}

// The date line. Wide rows name the kind, narrow rows stay short. An unknown date leaves the kind word alone.
export function lineOf(item: StillItem, wide: boolean): string {
	const d = date(item.watched_at);
	if (item.kind === 'movie') {
		if (!d) return t('requests.ratings.stillMovie');
		const key = wide ? (item.again ? 'requests.ratings.stillMovieAgain' : 'requests.ratings.stillMovieWatched') : item.again ? 'requests.ratings.stillAgain' : 'requests.ratings.stillWatched';
		return t(key, { date: d });
	}
	return d ? t('requests.ratings.stillFinished', { date: d }) : t('requests.ratings.stillFinishedNoDate');
}

export function countTextOf(total: number): string {
	return t(total === 1 ? 'requests.ratings.stillCountOne' : 'requests.ratings.stillCount', { n: total });
}
