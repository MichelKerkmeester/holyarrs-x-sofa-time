// The words of a day and of an entry, shared by every variant. The facts and
// the words stay the same in all five forms; only the arrangement changes.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import type { HistoryEntryView } from '#lib/mediafiles/plays.ts';

// The heading of a day: "Today, Dec 28" or "Sunday, Dec 27".
export function dayHeading(day: string, today: string, locale: string): string {
	const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));
	if (day === today) return t('mediafiles.history.today', { date });
	const weekday = new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${day}T00:00:00Z`));
	return t('mediafiles.history.dayOther', { weekday, date });
}

// The counts of a day: "2 episodes, 1 movie".
export function dayCounts(entries: HistoryEntryView[]): string {
	const episodes = entries.filter((e) => e.kind === 'show').length;
	const movies = entries.length - episodes;
	return [
		episodes ? t(episodes === 1 ? 'mediafiles.history.episodesOne' : 'mediafiles.history.episodesOther', { n: episodes }) : '',
		movies ? t(movies === 1 ? 'mediafiles.history.moviesOne' : 'mediafiles.history.moviesOther', { n: movies }) : ''
	]
		.filter(Boolean)
		.join(', ');
}

// The parts of the heading a rail form shows one under the other.
export function dayParts(day: string, today: string, locale: string): { weekday: string; day: string; month: string } {
	const d = new Date(`${day}T00:00:00Z`);
	return {
		weekday: day === today ? t('mediafiles.variant.todayWord') : new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone: 'UTC' }).format(d),
		day: new Intl.DateTimeFormat(locale, { day: 'numeric', timeZone: 'UTC' }).format(d),
		month: new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' }).format(d)
	};
}

// The key of an entry in the list.
export function entryKey(e: HistoryEntryView): string {
	return String(e.id ?? `${e.kind}:${e.tmdb_id}:${e.season}:${e.episode}:${e.watched_at}`);
}

// The link of an entry: the Library title, or the title page outside it.
export function entryHref(e: HistoryEntryView): string {
	return e.title_id > 0 ? `/library/${e.title_id}` : `/title/${e.kind}/${e.tmdb_id || e.ref}`;
}

// The code of an entry: the episode numbers or the word Movie.
export function entryCode(e: HistoryEntryView): string {
	return e.kind === 'movie' ? t('mediafiles.history.movie') : t('mediafiles.history.episode', { season: e.display_season, episode: e.display_episode });
}

// The source word of an entry: Marked by you, From Plex and the others.
export function entrySource(e: HistoryEntryView): string {
	return t(`mediafiles.history.source.${e.source}`);
}
