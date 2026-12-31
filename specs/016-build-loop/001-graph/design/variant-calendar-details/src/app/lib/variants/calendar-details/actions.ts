// The words and the safe actions of the calendar details, computed once here so
// all five forms say and offer exactly the same thing. The rules are the ones of
// the present CalStatus and CalWindow: Download and Keep only for a manager on a
// missing or not kept date, Search now only in the sheet for a manager with a
// searchable date, one Add or Ask link for a waiting show, and no action that
// would fail for a member or a Kid.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { api, message } from '#lib/core/api.ts';
import { toasts } from '#lib/core/toasts.svelte.ts';
import { session } from '#lib/core/session.svelte.ts';
import { to } from '#lib/core/paths.ts';
import { episodeWords } from '#lib/core/episodes.ts';
import type { CalendarEntry } from '#lib/core/types.ts';
import { canSearch, entryHref, searchBody } from '#lib/discover/calendar.ts';
import { entryTitle, type CalGroup } from '#lib/discover/calendar-groups.ts';
import { calendarProgress } from '#lib/discover/calendar-progress.svelte.ts';
import {
	actionEntries,
	canManageCalendar,
	downloadLabel,
	isWaitingShow,
	keepEntries,
	statusIcon,
	statusKey,
	statusLine,
	statusWord,
	waitingAction,
	type StatusKey
} from '#lib/discover/calendar-status.ts';

export type LineActionId = 'download' | 'keep' | 'add' | 'ask';

export interface LineAction {
	id: LineActionId;
	/** The visible label on a wide row. */
	label: string;
	/** The visible label on a phone. */
	short: string;
	/** The accessible name, which always names the date. */
	aria: string;
	icon: 'download' | 'refresh' | 'plus' | 'wish';
	href?: string;
	/** The one main action of the line, when there is one. */
	main: boolean;
}

export interface LineModel {
	key: StatusKey;
	/** The full status sentence. */
	words: string;
	/** The short word a phone tile keeps. */
	short: string;
	icon: ReturnType<typeof statusIcon>;
	actions: LineAction[];
}

/** The line face: the status words and the safe actions of a row, tile or agenda card. */
export function lineModel(g: CalGroup, today: string, place: 'row' | 'card' | 'agenda', named: boolean, allowKeep: boolean): LineModel {
	const key = statusKey(g, today);
	const manage = canManageCalendar();
	const actions: LineAction[] = [];
	const download = manage && actionEntries(g, today).length > 0;
	// Keep up to date is a quiet desktop row action: never on a tile, and on the agenda only on today's card.
	const keep = manage && allowKeep && keepEntries(g, today).length > 0 && (place === 'row' || place === 'agenda');
	const waiting = g.entries.some((e) => isWaitingShow(e));
	const link = waiting ? waitingAction(manage, session.can('ask')) : null;
	const downloadAction: LineAction = {
		id: 'download',
		label: named ? downloadLabel(g, today, true) : t('discover.calendarStatus.download'),
		short: t('discover.calendarStatus.download'),
		aria: downloadLabel(g, today, true),
		icon: 'download',
		main: true
	};
	const keepAction: LineAction = {
		id: 'keep',
		label: t('discover.calendarStatus.keepUpToDate'),
		short: t('discover.calendarStatus.keepUpToDate'),
		aria: t('discover.calendarStatus.keepNamed', { name: g.lead.name }),
		icon: 'refresh',
		main: false
	};
	// The order of the present line: the agenda offers Download first, a row Keep first.
	if (place === 'agenda') {
		if (download) actions.push(downloadAction);
		if (keep) actions.push(keepAction);
	} else {
		if (keep) actions.push(keepAction);
		if (download) actions.push(downloadAction);
	}
	if (link) {
		actions.push({
			id: link,
			label: t(link === 'add' ? 'discover.calendarStatus.add' : 'discover.calendarStatus.ask'),
			short: t(link === 'add' ? 'discover.calendarStatus.add' : 'discover.calendarStatus.ask'),
			aria: t(link === 'add' ? 'discover.calendarStatus.addNamed' : 'discover.calendarStatus.askNamed', { name: g.lead.name }),
			icon: link === 'add' ? 'plus' : 'wish',
			href: to(entryHref(g.lead)),
			main: false
		});
	}
	return { key, words: statusLine(g, today, calendarProgress.rows), short: statusWord(key, g, true), icon: statusIcon(key), actions };
}

export type SheetActionId = 'search' | 'goto' | 'add' | 'ask' | 'close';

export interface SheetAction {
	id: SheetActionId;
	label: string;
	aria?: string;
	icon?: 'search' | 'arrowUpRight' | 'plus' | 'wish' | 'x';
	href?: string;
	/** The one filled action of the sheet, when there is one. */
	main: boolean;
}

export interface SheetModel {
	key: StatusKey;
	/** The full status sentence, the headline of the answer. */
	words: string;
	icon: ReturnType<typeof statusIcon>;
	title: string;
	page: string;
	waiting: boolean;
	actions: SheetAction[];
}

/** The sheet face: the same status words, and the actions the present window offers. */
export function sheetModel(g: CalGroup, today: string): SheetModel {
	const e = g.lead;
	const key = statusKey(g, today);
	const canManage = session.can('manage_library') && !session.kid;
	const wanted = g.entries.filter((x) => canSearch(x, today));
	const waiting = g.entries.some((x) => isWaitingShow(x));
	// A waiting show has no Library slot: the sheet offers one link to its show page and no search.
	const link = waiting ? waitingAction(canManage, session.can('ask')) : null;
	const page = to(entryHref(e));
	const actions: SheetAction[] = [];
	if (link) {
		actions.push({
			id: link,
			label: t(link === 'add' ? 'discover.calendarStatus.add' : 'discover.calendarStatus.ask'),
			aria: t(link === 'add' ? 'discover.calendarStatus.addNamed' : 'discover.calendarStatus.askNamed', { name: entryTitle(e) }),
			icon: link === 'add' ? 'plus' : 'wish',
			href: page,
			main: true
		});
	} else {
		if (canManage && wanted.length) actions.push({ id: 'search', label: t('discover.calWindow.searchNow'), icon: 'search', main: false });
		actions.push({
			id: 'goto',
			label: t(e.kind === 'album' ? 'discover.calWindow.goToAlbum' : e.kind === 'episode' ? 'discover.calWindow.goToShow' : 'discover.calWindow.goToMovie'),
			icon: 'arrowUpRight',
			href: page,
			main: true
		});
	}
	actions.push({ id: 'close', label: t('discover.calWindow.close'), icon: 'x', main: false });
	return { key, words: statusLine(g, today, calendarProgress.rows), icon: statusIcon(key), title: entryTitle(e), page, waiting, actions };
}

/** The episodes a sheet search asked for, under the show's name: one with its name, several as a span. */
function searchedWords(g: CalGroup, today: string): string | undefined {
	const eps = g.entries.filter((x) => canSearch(x, today) && x.kind === 'episode' && x.episode != null);
	if (!eps.length) return undefined;
	const first = eps[0];
	if (eps.length === 1) return episodeWords(first.season, first.episode!, first.episode_name);
	const last = eps[eps.length - 1];
	return `${episodeWords(first.season, first.episode!)} – ${episodeWords(last.season, last.episode!)}`;
}

/** Download from a row or tile: a search for each date of the group a manager may download. */
export async function runDownload(g: CalGroup, today: string): Promise<void> {
	try {
		let jobs = 0;
		for (const e of actionEntries(g, today)) jobs += (await api.post<{ job_ids?: number[] }>(`/titles/${e.title_id}/search`, searchBody(e))).job_ids?.length ?? 0;
		if (jobs) toasts.push(t('discover.calWindow.searchingFor', { name: g.lead.name }), 'info');
		else toasts.push(t('discover.calWindow.nothingToSearch'), 'ok');
	} catch (err) {
		toasts.push(t('discover.calWindow.couldntSearch'), 'fail', { body: message(err) });
	}
}

/** Keep up to date from a row: the episode, album or title route by kind, then the show when no version is kept. */
export async function runKeep(g: CalGroup, today: string, onchanged?: () => void): Promise<void> {
	const keeps = keepEntries(g, today);
	try {
		for (const e of keeps) {
			if (e.kind === 'episode' && e.item_id) await api.put(`/episodes/${e.item_id}`, { keep_up_to_date: true });
			else if (e.kind === 'album' && e.part_id) await api.put(`/albums/${e.part_id}`, { keep_up_to_date: true });
			else if (e.title_id) await api.put(`/titles/${e.title_id}`, { keep_up_to_date: true });
		}
		// After episode calls, turn the show on too when no version of it is kept.
		const first = keeps[0];
		if (first?.kind === 'episode' && first.title_id) {
			const title = await api.get<{ versions?: { keep_up_to_date?: boolean }[] }>(`/titles/${first.title_id}`);
			if (!title.versions?.some((v) => v.keep_up_to_date)) await api.put(`/titles/${first.title_id}`, { keep_up_to_date: true });
		}
		toasts.push(t('discover.calendarStatus.keptUpToDate', { name: g.lead.name }), 'ok');
		onchanged?.();
	} catch (err) {
		toasts.push(t('discover.calendarStatus.couldntKeep', { name: g.lead.name }), 'fail', { body: message(err) });
		onchanged?.();
	}
}

/** Search now from the sheet: a search for each date of the group that is not yet in the Library. */
export async function runSearch(g: CalGroup, today: string): Promise<void> {
	const e = g.lead;
	const title = entryTitle(e);
	try {
		let jobs = 0;
		for (const x of g.entries.filter((y) => canSearch(y, today))) jobs += (await api.post<{ job_ids: number[] }>(`/titles/${x.title_id}/search`, searchBody(x))).job_ids.length;
		if (jobs)
			toasts.push(t('discover.calWindow.searchingFor', { name: title }), 'info', {
				body: searchedWords(g, today),
				href: e.kind === 'episode' && e.season != null ? `${entryHref(e)}?season=${e.season}` : entryHref(e)
			});
		else toasts.push(t('discover.calWindow.nothingToSearch'), 'ok');
	} catch (err) {
		toasts.push(t('discover.calWindow.couldntSearch'), 'fail', { body: message(err) });
	}
}
