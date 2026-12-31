// The words, menus and captions the five forms share, so every variant says the same thing.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import type { MenuItem } from '#lib/ui/Menu.svelte';
import type { StatusKind } from '#lib/ui/StatusPill.svelte';
import { movieCaption, showCaption, type DisplayResolver, type ListItem, type ShelfSort } from '#lib/requests/personal-lists.ts';

// A shelf draws at most this many titles; the counts and View all cover the rest.
export const DRAWN = 20;

export function sortWord(s: ShelfSort): string {
	if (s === 'watched') return t('requests.personalLists.sortLastWatched');
	if (s === 'release') return t('requests.personalLists.sortReleaseDate');
	if (s === 'list') return t('requests.personalLists.sortListOrder');
	return t('requests.personalLists.sortName');
}

export function sortMenuItems(current: ShelfSort, first: ShelfSort, pick: (s: ShelfSort) => void): MenuItem[] {
	return ([first, 'list', 'name'] as ShelfSort[]).map((s) => ({ label: sortWord(s), checked: s === current, onselect: () => pick(s) }));
}

export const nameOf = (resolver: DisplayResolver, it: ListItem): string => resolver.get(it)?.name ?? '';

export const captionOf = (it: ListItem, phone: boolean): string => (it.kind === 'show' ? showCaption(it, phone) : movieCaption(it));

export const progressOf = (it: ListItem): number | undefined =>
	it.kind === 'show' && it.seen_episodes > 0 && it.aired_episodes > 0 ? Math.round((it.seen_episodes / it.aired_episodes) * 100) : undefined;

export const sendWord = (kid: boolean, n: number): string => (kid ? t('requests.personalLists.requestCount', { n }) : t('requests.personalLists.downloadCount', { n }));

export const sendIcon = (kid: boolean): 'download' | undefined => (kid ? undefined : 'download');

// The pill a poster carries when its state needs a word. On server needs no mark.
export function statusOf(it: ListItem): { kind: StatusKind; label: string } | null {
	if (it.server_state === 'not_out_yet') return { kind: 'coming_soon', label: t('requests.personalLists.notOutYet') };
	if (it.server_state === 'not_on_server') return { kind: 'missing', label: t('requests.personalLists.notOnServer') };
	return null;
}
