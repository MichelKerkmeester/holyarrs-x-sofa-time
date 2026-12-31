// The words and links every form of the day sheet shares, so all five draw the
// same facts with the same words.
import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
import { to, detailPath } from '#lib/core/paths.ts';
import type { DayItem, DayTitle } from '#lib/mediaservers/month.svelte.ts';

// A title links to its library row, else to its title page, else it has no link.
export function titleHref(title: DayTitle): string | null {
	if (title.title_id > 0) return to(`/library/${title.title_id}`);
	if (title.tmdb_id) return to(detailPath(title.kind === 'movie' ? 'movie' : 'show', title.tmdb_id));
	return null;
}

// One episode line: the code, then the name when it is known.
export function itemLine(item: DayItem): string {
	if (!item.episode) return t('mediaservers.month.day.episodeUnknown');
	const code = t('mediaservers.month.day.episode', { season: item.season, episode: item.episode });
	return item.episode_name ? `${code} ${item.episode_name}` : code;
}

export function itemCode(item: DayItem): string {
	if (!item.episode) return t('mediaservers.month.day.episodeUnknown');
	return t('mediaservers.month.day.episode', { season: item.season, episode: item.episode });
}

// The parts of one episode line, for forms that set the code apart so it never
// splits across two lines. The name stays empty when the episode is not known,
// exactly as the whole line reads.
export function itemParts(item: DayItem): { code: string; name: string } {
	if (!item.episode) return { code: t('mediaservers.month.day.episodeUnknown'), name: '' };
	return { code: t('mediaservers.month.day.episode', { season: item.season, episode: item.episode }), name: item.episode_name };
}

export function itemName(item: DayItem): string {
	return item.episode_name;
}

// The count words of a movie: 'Movie', with 'Watched 2 times' when it was seen more than once.
export function movieWords(title: DayTitle): string[] {
	const words = [t('mediaservers.month.day.movie')];
	if (title.plays > 1) words.push(t('mediaservers.month.day.times', { n: title.plays }));
	return words;
}

// The count words of a show: '3 episodes'.
export function showWords(title: DayTitle): string {
	return tn('mediaservers.month.episodeCount', title.plays);
}

// The quiet notes of the foot, in the order the day gives them.
export function noteWords(exactDays: boolean, historyEnabled: boolean): string[] {
	const words: string[] = [];
	if (!exactDays) words.push(t('mediaservers.month.day.approx'));
	if (!historyEnabled) words.push(t('mediaservers.month.historyOff'));
	words.push(t('mediaservers.month.day.noDate'));
	return words;
}

// The one way onward: Watched history, at the month of the shown day.
export function historyHref(date: string | null): string | null {
	return date ? to(`/settings/watched-history?month=${date.slice(0, 7)}`) : null;
}
