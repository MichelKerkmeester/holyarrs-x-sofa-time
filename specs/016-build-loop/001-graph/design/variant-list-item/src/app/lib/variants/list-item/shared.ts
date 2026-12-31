// What every form says about a title, so the five never disagree.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { date } from '#lib/core/format.ts';
import { itemLine, type ListItem } from '#lib/requests/personal-lists.ts';

export const lineOf = (item: ListItem): string =>
	item.watched && item.last_watched_at ? t('requests.personalLists.watchedDate', { date: date(item.last_watched_at) }) : itemLine(item, t);

/** The seen share of a show that is not finished, from 0 to 100. */
export const progressOf = (item: ListItem): number | null =>
	item.kind === 'show' && !item.watched && item.aired_episodes > 0 ? (item.seen_episodes / item.aired_episodes) * 100 : null;
