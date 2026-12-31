// The month of plays of the signed-in person, and the day view a press on a day opens.
import { api } from '#lib/core/api.ts';
import { appLocale } from '#lib/core/i18n/i18n.svelte.ts';

export type MonthDay = { date: string; plays: number; episodes: number; movies: number; watch_ms: number; estimated: boolean };
export type MonthTotals = { plays: number; episodes: number; movies: number; watch_ms: number; estimated: boolean };
export type MonthTopShow = { kind: string; tmdb_id: string; ref: string; title_id: number; title: string; plays: number; poster: string; backdrop: string };
export type MonthSummary = {
	episodes: number;
	movies: number;
	watch_ms: number;
	about_hours: number;
	top_show: MonthTopShow | null;
	busiest_day: { date: string; plays: number } | null;
	top_genre: string;
};
export type MonthAnswer = {
	month: string;
	timezone: string;
	history_enabled: boolean;
	exact_days: boolean;
	source: 'plays' | 'stored';
	days: MonthDay[];
	totals: MonthTotals;
	summary: MonthSummary | null;
};
export type DayItem = { season: number; episode: number; episode_name: string; watched_at: string };
export type DayTitle = { kind: string; tmdb_id: string; ref: string; title_id: number; title: string; poster: string; plays: number; items: DayItem[]; more_items: number };
export type DayAnswer = { date: string; timezone: string; history_enabled: boolean; exact_days: boolean; total: number; titles: DayTitle[]; more_titles: number };

export function browserTimeZone(): string {
	return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}

// 'YYYY-MM' of a date, read in UTC so month math never drifts with the zone.
export function monthKey(d: Date): string {
	return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function currentMonth(today = new Date()): string {
	return monthKey(today);
}

export function shiftMonth(month: string, delta: number): string {
	const [y, m] = month.split('-').map(Number);
	const d = new Date(Date.UTC(y, m - 1 + delta, 1));
	return monthKey(d);
}

// 'December 2026' in the app's language, read in UTC so the label never moves a month.
export function monthLabel(month: string): string {
	const [y, m] = month.split('-').map(Number);
	return new Intl.DateTimeFormat(appLocale(), { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1)));
}

// A short date for a day cell label: 'Saturday 19 December'.
export function dayLabel(date: string): string {
	return new Intl.DateTimeFormat(appLocale(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
}

// The full date a day sheet titles itself with: 'Saturday 19 December 2026'.
export function fullDateLabel(date: string): string {
	return new Intl.DateTimeFormat(appLocale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
}

// 'Sun 22 Nov', the busiest day line of a Wrapped card.
export function busiestDayLabel(date: string): string {
	return new Intl.DateTimeFormat(appLocale(), { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
}

// The local calendar date of today as 'YYYY-MM-DD', so "today" follows the person, not UTC.
export function todayKey(today = new Date()): string {
	return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}

export type GridCell = { date: string; day: number; inMonth: boolean; plays: number; level: number; today: boolean; ahead: boolean };

// 0 none, 1 one play, 2 two plays, 3 three or more.
export function intensityLevel(plays: number): number {
	return plays <= 0 ? 0 : plays === 1 ? 1 : plays === 2 ? 2 : 3;
}

// The weeks of a month, Monday first, whole weeks only. Days outside the month stay empty cells.
export function monthGrid(month: string, days: MonthDay[], today = new Date()): GridCell[] {
	const [y, m] = month.split('-').map(Number);
	const first = new Date(Date.UTC(y, m - 1, 1));
	const offset = (first.getUTCDay() + 6) % 7;
	const dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
	const weeks = Math.ceil((offset + dim) / 7);
	const byDate = new Map(days.map((d) => [d.date, d.plays]));
	const tk = todayKey(today);
	const cells: GridCell[] = [];
	for (let i = 0; i < weeks * 7; i++) {
		const d = new Date(Date.UTC(y, m - 1, 1 - offset + i));
		const date = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
		const inMonth = d.getUTCMonth() === m - 1;
		const plays = inMonth ? (byDate.get(date) ?? 0) : 0;
		cells.push({ date, day: d.getUTCDate(), inMonth, plays, level: intensityLevel(plays), today: date === tk, ahead: date > tk });
	}
	return cells;
}

// Where the arrow keys move from a day. Never past the current month.
export function moveDay(date: string, key: string, rtl: boolean, today = new Date()): string | null {
	const back = rtl ? 'ArrowRight' : 'ArrowLeft';
	const forth = rtl ? 'ArrowLeft' : 'ArrowRight';
	let delta = 0;
	if (key === back) delta = -1;
	else if (key === forth) delta = 1;
	else if (key === 'ArrowUp') delta = -7;
	else if (key === 'ArrowDown') delta = 7;
	else if (key === 'PageUp') return clampMonth(shiftMonth(date.slice(0, 7), -1), date, today);
	else if (key === 'PageDown') return clampMonth(shiftMonth(date.slice(0, 7), 1), date, today);
	else if (key === 'Home' || key === 'End') {
		const d = new Date(`${date}T12:00:00Z`);
		const wd = (d.getUTCDay() + 6) % 7;
		delta = key === 'Home' ? -wd : 6 - wd;
	} else return null;
	const d = new Date(new Date(`${date}T12:00:00Z`).getTime() + delta * 86400000);
	const next = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
	return next.slice(0, 7) > currentMonth(today) ? null : next;
}

function clampMonth(month: string, date: string, today: Date): string | null {
	if (month > currentMonth(today)) return null;
	const dim = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();
	const day = Math.min(Number(date.slice(8, 10)), dim);
	return `${month}-${String(day).padStart(2, '0')}`;
}

export const monthState = $state<{ month: string; answer: MonthAnswer | null; loading: boolean; error: boolean }>({
	month: '',
	answer: null,
	loading: false,
	error: false,
});

let monthRequest = 0;

export async function loadMonth(month: string, tz: string): Promise<void> {
	const id = ++monthRequest;
	monthState.month = month;
	monthState.loading = true;
	monthState.error = false;
	try {
		const answer = await api.get<MonthAnswer>(`/my/month?month=${month}&tz=${encodeURIComponent(tz)}`);
		if (id !== monthRequest) return;
		monthState.answer = answer;
	} catch {
		if (id !== monthRequest) return;
		monthState.answer = null;
		monthState.error = true;
	} finally {
		if (id === monthRequest) monthState.loading = false;
	}
}

export const dayState = $state<{ date: string | null; answer: DayAnswer | null; loading: boolean; error: boolean }>({
	date: null,
	answer: null,
	loading: false,
	error: false,
});

let dayRequest = 0;

export async function loadDay(date: string, tz: string): Promise<void> {
	const id = ++dayRequest;
	dayState.date = date;
	dayState.loading = true;
	dayState.error = false;
	dayState.answer = null;
	try {
		const answer = await api.get<DayAnswer>(`/my/month/day?date=${date}&tz=${encodeURIComponent(tz)}`);
		if (id !== dayRequest) return;
		dayState.answer = answer;
	} catch {
		if (id !== dayRequest) return;
		dayState.error = true;
	} finally {
		if (id === dayRequest) dayState.loading = false;
	}
}

export function resetMonth(): void {
	monthRequest += 1;
	dayRequest += 1;
	monthState.month = '';
	monthState.answer = null;
	monthState.loading = false;
	monthState.error = false;
	dayState.date = null;
	dayState.answer = null;
	dayState.loading = false;
	dayState.error = false;
}

// A month has a Wrapped when it ended and holds plays, or stored totals after an erase.
export function wrappedHasData(answer: MonthAnswer, today = new Date()): boolean {
	return answer.month < currentMonth(today) && (answer.days.length > 0 || answer.source === 'stored');
}
