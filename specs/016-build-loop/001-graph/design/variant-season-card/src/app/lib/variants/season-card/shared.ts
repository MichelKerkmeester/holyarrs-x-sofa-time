// The facts every form of the season card reads, in one place: the state
// line, the date line, the download gate, the dots menu and the watched
// words. All five variants call these helpers, so all five tell the same
// story with the same words.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import type { MenuItem } from '#lib/ui/Menu.svelte';
import type { SeasonFacts } from './types.ts';

export interface StateLine {
	key: 'downloading' | 'failed' | 'onServer' | 'notOutYet' | 'missing' | 'notOnServer' | 'none';
	word: string;
	icon?: 'alert' | 'check';
	percent?: number | null;
}

export function seasonStateLine(facts: SeasonFacts | null | undefined, percent: number | null): StateLine {
	if (!facts) return { key: 'none', word: '' };
	if ((facts.downloading ?? 0) > 0) {
		return {
			key: 'downloading',
			word: percent !== null ? t('shows.seasonCard.downloadingPercent', { percent }) : t('shows.seasonCard.downloading'),
			percent
		};
	}
	if ((facts.failed ?? 0) > 0) return { key: 'failed', word: t('shows.seasonCard.failed'), icon: 'alert' };
	if ((facts.aired ?? 0) > 0 && (facts.in_library ?? 0) >= (facts.aired ?? 0)) {
		return { key: 'onServer', word: t('shows.seasonCard.onServer'), icon: 'check' };
	}
	if ((facts.aired ?? 0) === 0 && (facts.in_library ?? 0) === 0 && (facts.not_out_yet ?? 0) > 0) {
		return { key: 'notOutYet', word: t('shows.seasonCard.notOutYet') };
	}
	if ((facts.in_library ?? 0) > 0 && (facts.aired ?? 0) > (facts.in_library ?? 0)) {
		return { key: 'missing', word: t('shows.season.missing', { n: (facts.aired ?? 0) - (facts.in_library ?? 0) }) };
	}
	return { key: 'notOnServer', word: t('shows.seasonCard.notOnServer') };
}

// The date and count line under the season name. Closed cards read the first
// air date, opened cards the first and last, and the card of the next episode
// adds its words to the same line.
export function seasonDateLine(
	season: { first?: string | null; last?: string | null; year?: number; episodes: number },
	open: boolean,
	nextUp: number | null,
	formatDate: (d: string) => string
): string {
	const count = t(season.episodes === 1 ? 'shows.list.countOne' : 'shows.list.countOther', { n: season.episodes });
	let line: string;
	if (season.first) {
		line = open && season.last ? `${formatDate(season.first)} to ${formatDate(season.last)}` : `${formatDate(season.first)} · ${count}`;
	} else if (season.year) {
		line = `${season.year} · ${count}`;
	} else {
		line = count;
	}
	if (nextUp) line += ` · ${t('mediafiles.titleWatched.nextUpCard', { episode: nextUp })}`;
	return line;
}

// Episodes to fetch: more aired than the server has or is downloading.
export function showDownload(season: { facts?: SeasonFacts | null }, manage: boolean): boolean {
	const f = season.facts;
	const toFetch = f ? (f.aired ?? 0) > (f.in_library ?? 0) + (f.downloading ?? 0) : true;
	return manage && toFetch;
}

export function canMarkSeason(allowed: boolean, watched: number, total: number): boolean {
	return allowed && (total === 0 || watched < total);
}

// The dots show for a manager and for everyone who may mark the season.
export function hasDots(titleId: number | undefined, manage: boolean, canMark: boolean): boolean {
	return !!titleId && (manage || canMark);
}

// The dots menu entries, the same ones the present card carries.
export function seasonMenuItems(o: {
	season: { number: number; label: string };
	manage: boolean;
	canMark: boolean;
	canSave: boolean;
	busy: boolean;
	inLibrary: number;
	ondownload: (n: number) => void;
	oncheck?: (n: number) => void;
	onsave?: (n: number) => void;
	onmark?: (n: number) => void;
}): (MenuItem & { accent?: boolean })[] {
	const word = o.season.label.toLowerCase();
	const items: (MenuItem & { accent?: boolean })[] = [];
	if (o.manage) {
		items.push({
			label: t('shows.seasonCard.downloadSeason', { season: word }),
			icon: 'download',
			accent: true,
			disabled: o.busy,
			onselect: () => o.ondownload(o.season.number)
		});
		items.push({ label: t('shows.seasonCard.checkReleases'), icon: 'list', onselect: () => o.oncheck?.(o.season.number) });
	}
	if (o.canMark) {
		items.push({ label: t('discover.titleWatched.markSeasonWatched'), icon: 'check', onselect: () => o.onmark?.(o.season.number) });
	}
	if (o.manage && o.canSave && o.inLibrary > 0) {
		items.push({ label: t('shows.seasonCard.saveToDevice'), icon: 'download', onselect: () => o.onsave?.(o.season.number) });
	}
	return items;
}

// The watched words of a season, the same words the tick circle reads.
export function watchedLine(watched: number, total: number): string {
	if (total > 0 && watched >= total) return t('shows.seasonCard.watchedAll');
	if (watched > 0) return t('shows.seasonCard.watchedSome', { n: watched, total });
	return t('shows.seasonCard.watchedNone');
}
