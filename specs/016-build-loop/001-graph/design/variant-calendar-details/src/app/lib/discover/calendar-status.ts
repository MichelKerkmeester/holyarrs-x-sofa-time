// The visible status of a calendar date and the actions a person may take on it.
// Pure helpers: no component, no API call. CalStatus.svelte draws what these say.
import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
import { session } from '#lib/core/session.svelte.ts';
import { percent } from '#lib/downloads/downloaders.ts';
import { isMovie, itemDot, type ItemDot } from './calendar.ts';
import type { CalGroup } from './calendar-groups.ts';
import type { CalendarEntry } from '#lib/core/types.ts';

/** The status words of one date or one group, from the itemDot values the page already holds. */
export type StatusKey = ItemDot | 'searching' | 'notInLibrary';

/** A manager who is not a Kid may Download and Keep; nobody else sees a button that would fail. */
export function canManageCalendar(): boolean {
	return session.can('manage_library') && !session.kid;
}

/** A followed show outside the Library: an episode with no real title_id and a TMDB id. */
export function isWaitingShow(e: Pick<CalendarEntry, 'kind' | 'title_id' | 'tmdb'>): boolean {
	return e.kind === 'episode' && !e.title_id && !!e.tmdb;
}

/** The one link a waiting show offers: Add for a manager, Ask for a person who may ask, else no link. A manager who may also ask gets Add, as the title page does. */
export function waitingAction(canManage: boolean, canAsk: boolean): 'add' | 'ask' | null {
	if (canManage) return 'add';
	return canAsk ? 'ask' : null;
}

const onTheWay = new Set(['chosen', 'downloading', 'importing', 'held']);

/** The five release gate fields a movie date carries when the server sends them. No reason sentence ever arrives. */
export interface GateFields {
	release_gate?: string;
	gate_delay_days?: number;
	gate_driver?: string;
	gate_opens_at?: string;
	gate_open?: boolean;
}

/** A kept movie past its date whose gate has not opened yet: the delay keeps the search closed, so it still reads as upcoming. */
function closedGate(e: CalendarEntry & GateFields): boolean {
	return isMovie(e) && e.keep_up_to_date !== false && e.gate_open === false && !!e.gate_opens_at;
}

/** The gate sentence of a movie date, from its driver, its delay and the row it stands on. Null when no gate word applies, so the phase 2 words stand. */
export function gateWord(e: CalendarEntry & GateFields): string | null {
	if (!isMovie(e)) return null;
	const driver = e.gate_driver ?? '';
	const delay = e.gate_delay_days ?? 0;
	const homeRow = e.kind === 'digital' || e.kind === 'physical';
	if (driver === 'announced') return t('discover.calendar.gateAnnounced');
	if (driver === 'none') return t('discover.calendar.gateNone');
	if (driver === 'cinema') return delay > 0 ? tn('discover.calendar.gateCinemaDelay', delay) : t('discover.calendar.gateCinema');
	if (driver === 'cinema_plus_90') return delay > 0 ? tn('discover.calendar.gateCinemaPlus90Delay', 90 + delay) : t('discover.calendar.gateCinemaPlus90');
	if (driver === 'digital' || driver === 'physical') {
		if (delay > 0) return tn('discover.calendar.gateHomeDelay', delay);
		// The home release row reads the phase 2 words; any other row names the home release.
		if (homeRow) return t('discover.calendarStatus.downloadsWhenReleased');
		return t(driver === 'digital' ? 'discover.calendar.gateDigital' : 'discover.calendar.gatePhysical');
	}
	return null;
}

/** The status of one date: a getting date with nothing on its way yet reads Searching, not Downloading. */
export function entryStatus(e: CalendarEntry, today: string): StatusKey {
	if (isWaitingShow(e)) return 'notInLibrary';
	const dot = itemDot(e, today);
	// A kept movie past its date with a closed gate still reads as upcoming, so its row shows the gate words.
	if (dot === 'missing' && closedGate(e)) return 'upcoming';
	if (dot === 'getting') {
		const states = [e.state, ...(e.versions?.map((v) => v.state) ?? [])].filter((x): x is string => !!x);
		if (!states.some((x) => onTheWay.has(x))) return 'searching';
	}
	return dot;
}

// The most pressing state of a group wins, so the words never contradict the buttons.
const pressing: StatusKey[] = ['problem', 'missing', 'notkept', 'getting', 'searching', 'upcoming', 'have'];

/** The one status a row or tile shows for all its dates. */
export function statusKey(g: CalGroup, today: string): StatusKey {
	if (g.entries.some((e) => isWaitingShow(e))) return 'notInLibrary';
	const found = new Set(g.entries.map((e) => entryStatus(e, today)));
	return pressing.find((k) => found.has(k)) ?? 'have';
}

/** The words of a status. A phone tile keeps the short Will download for an upcoming date. */
export function statusWord(key: StatusKey, g: CalGroup, phone = false): string {
	const e = g.lead;
	const movie = e.kind === 'cinema' || e.kind === 'digital' || e.kind === 'physical';
	switch (key) {
		case 'have':
			return t('discover.calendarStatus.inLibrary');
		case 'getting':
			return t('discover.calendarStatus.downloading');
		case 'searching':
			return t('discover.calendarStatus.searching');
		case 'problem':
			return t('discover.calendarStatus.needsAttention');
		case 'missing':
			return t('discover.calendarStatus.missing');
		case 'notkept':
			return t('discover.calendarStatus.notKept');
		case 'notInLibrary':
			return t('discover.calendarStatus.notInLibrary');
		case 'upcoming':
			if (phone) return t('discover.calendarStatus.willDownload');
			// A movie date with a known gate driver reads its gate sentence; the full sentence also stands in accessible names.
			const gate = gateWord(g.lead);
			if (gate) return gate;
			return movie || e.kind === 'album' ? t('discover.calendarStatus.downloadsWhenReleased') : t('discover.calendarStatus.downloadsWhenAirs');
	}
}

/** The icon of a status: a tick, the download arrow, the alert sign, a clock, a hollow ring, a circling arrow. */
export function statusIcon(key: StatusKey): 'check' | 'download' | 'alert' | 'clock' | 'ring' | 'refresh' | '' {
	switch (key) {
		case 'have':
			return 'check';
		case 'getting':
		case 'searching':
			return 'download';
		case 'problem':
			return 'alert';
		case 'missing':
			return 'clock';
		case 'notkept':
			return 'ring';
		case 'upcoming':
			return 'refresh';
		default:
			return '';
	}
}

/** The short episode code of a group: S3 E1, several S3 E1–E3, across seasons S3 E8–S4 E1. */
export function shortCode(g: CalGroup): string {
	const eps = [...g.entries].filter((e) => e.kind === 'episode').sort((a, b) => (a.season ?? 0) - (b.season ?? 0) || (a.episode ?? 0) - (b.episode ?? 0));
	if (!eps.length) return '';
	const first = eps[0];
	const last = eps[eps.length - 1];
	const one = `S${first.season ?? 0} E${first.episode ?? 0}`;
	if (eps.length === 1 || last === first) return one;
	return last.season === first.season ? `${one}–E${last.episode ?? 0}` : `${one}–S${last.season ?? 0} E${last.episode ?? 0}`;
}

/** The second line of a row or tile: the short code, then the episode name and air time when known. */
export function secondLine(g: CalGroup, time: string): string {
	const e = g.lead;
	if (e.kind === 'episode') {
		const code = shortCode(g);
		const name = g.entries.length === 1 ? (e.episode_name ?? '') : '';
		// The air time keeps its number and AM or PM on one line: a space that does not break.
		return [code, name, time.replace(/\s/g, '\u00A0')].filter(Boolean).join(' · ');
	}
	if (e.kind === 'album') return [e.album ?? '', e.name].filter(Boolean).join(' · ');
	return e.kind === 'cinema' ? t('discover.calendarCaptions.inCinemas') : t('discover.calendar.homeRelease');
}

/** The dates of a group a manager may Download: a real title_id, missing or not kept, never a waiting show. */
export function actionEntries(g: CalGroup, today: string): CalendarEntry[] {
	if (!canManageCalendar()) return [];
	return g.entries.filter((e) => !!e.title_id && !isWaitingShow(e) && (itemDot(e, today) === 'missing' || itemDot(e, today) === 'notkept'));
}

/** The dates of a group a manager may Keep up to date: a real title_id and not kept. */
export function keepEntries(g: CalGroup, today: string): CalendarEntry[] {
	if (!canManageCalendar()) return [];
	return g.entries.filter((e) => !!e.title_id && !isWaitingShow(e) && itemDot(e, today) === 'notkept');
}

/** The label of the Download button: a List row names the episode, a tile and a phone card read Download. The accessible name always names the date. */
export function downloadLabel(g: CalGroup, today: string, named: boolean): string {
	const eps = actionEntries(g, today);
	const code = shortCode(g);
	if (g.lead.kind === 'episode' && code) {
		if (!named) return t('discover.calendarStatus.download');
		return eps.length > 1 ? t('discover.calendarStatus.downloadEpisodes', { n: eps.length }) : t('discover.calendarStatus.downloadEpisode', { episode: code });
	}
	return named ? t('discover.calendarStatus.downloadNamed', { name: g.lead.name }) : t('discover.calendarStatus.download');
}

/** One download row of GET /api/v1/downloads/view, as the percentage reads it. */
export interface DownloadRow {
	title_id?: number;
	active?: boolean;
	progress?: number;
	episodes?: { season?: number; episode?: number }[];
	album?: string;
}

/** The running download of a date, when one is listed: its progress from 0 to 1, else null. */
export function downloadProgress(e: CalendarEntry, rows: DownloadRow[]): number | null {
	for (const r of rows) {
		if (!r.active || r.title_id !== e.title_id) continue;
		if (e.kind === 'episode') {
			if (r.episodes?.some((x) => x.season === e.season && x.episode === e.episode)) return r.progress ?? null;
			continue;
		}
		if (e.kind === 'album') {
			if (r.album && r.album === (e.album ?? e.name)) return r.progress ?? null;
			continue;
		}
		return r.progress ?? null;
	}
	return null;
}

/** The full status line of a group, with the percentage of a running download when one is listed. */
export function statusLine(g: CalGroup, today: string, rows: DownloadRow[]): string {
	const key = statusKey(g, today);
	if (key === 'getting') {
		const p = g.entries.map((e) => downloadProgress(e, rows)).find((x) => x !== null);
		if (p !== null && p !== undefined) return t('discover.calendarStatus.downloadingPercent', { percent: percent(p) });
	}
	return statusWord(key, g, false);
}

/** The words of one date, for the details sheet's per-episode lines. */
export function entryWord(e: CalendarEntry, today: string): string {
	return statusWord(entryStatus(e, today), { key: '', day: '', lead: e, entries: [e] });
}
