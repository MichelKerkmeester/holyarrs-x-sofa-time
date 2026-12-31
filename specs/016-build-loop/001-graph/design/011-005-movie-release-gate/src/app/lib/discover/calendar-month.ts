// The Month view's own math: the next 3 weeks, the count of what downloads by itself and what waits,
// the agenda beside the grid, the weeks of the grid and the marks of a day cell. It calls no API.
import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
import { addDays, byDay, entryDay, monthRange, ymd } from './calendar.ts';
import { entryTitle, groupDates, type CalGroup } from './calendar-groups.ts';
import { shortCode, statusKey, statusWord, type StatusKey } from './calendar-status.ts';
import type { CalendarEntry } from '#lib/core/types.ts';

/** The count window: today through 20 days ahead, whatever month is shown. */
export function nextThreeWeeks(entries: CalendarEntry[], today: string): CalendarEntry[] {
	const to = ymd(addDays(new Date(today + 'T00:00:00'), 20));
	return entries.filter((e) => {
		const d = entryDay(e);
		return d >= today && d <= to;
	});
}

export interface MonthCounts {
	byItself: number;
	waits: number;
	getting: number;
	problem: number;
}

/** The count of the next 3 weeks, row by row: one title on one day counts once, as the agenda lists it. */
export function calendarCounts(entries: CalendarEntry[], today: string): MonthCounts {
	const out: MonthCounts = { byItself: 0, waits: 0, getting: 0, problem: 0 };
	for (const day of byDay(nextThreeWeeks(entries, today))) {
		for (const g of groupDates(day.items)) {
			const k = statusKey(g, today);
			if (k === 'upcoming') out.byItself++;
			else if (k === 'missing' || k === 'notkept') out.waits++;
			else if (k === 'getting' || k === 'searching') out.getting++;
			else if (k === 'problem') out.problem++;
		}
	}
	return out;
}

/** The agenda beside the grid: the same days and order the List shows, for the next 3 weeks. */
export function monthAgenda(entries: CalendarEntry[], today: string): { day: string; items: CalendarEntry[] }[] {
	return byDay(nextThreeWeeks(entries, today));
}

export interface MonthDay {
	day: string;
	date: number;
	inMonth: boolean;
	today: boolean;
	past: boolean;
	groups: CalGroup[];
}

/** The weeks of the grid: whole weeks from the month's first Monday, at least `min` weeks, each day with its groups in List order. */
export function monthWeeks(year: number, month: number, entries: CalendarEntry[], today: string, min: number): MonthDay[][] {
	const { start, weeks: natural } = monthRange(year, month);
	const weeks = Math.max(natural, min);
	// Group the entries by day once for the whole grid.
	const byDayMap = new Map<string, CalendarEntry[]>();
	for (const e of entries) {
		const k = entryDay(e);
		const list = byDayMap.get(k);
		if (list) list.push(e);
		else byDayMap.set(k, [e]);
	}
	const out: MonthDay[][] = [];
	for (let w = 0; w < weeks; w++) {
		const row: MonthDay[] = [];
		for (let i = 0; i < 7; i++) {
			const d = addDays(start, w * 7 + i);
			const k = ymd(d);
			const items = byDayMap.get(k) ?? [];
			row.push({
				day: k,
				date: d.getDate(),
				inMonth: d.getMonth() === month,
				today: k === today,
				past: k < today,
				groups: groupDates(byDay(items)[0]?.items ?? [])
			});
		}
		out.push(row);
	}
	return out;
}

/** The first and last day the Month view must have loaded: the grid's weeks and the count window. */
export function monthNeeds(year: number, month: number, min: number, today: string): { from: string; to: string } {
	const { start, weeks: natural } = monthRange(year, month);
	const weeks = Math.max(natural, min);
	const gridFrom = ymd(start);
	const gridTo = ymd(addDays(start, weeks * 7));
	const winTo = ymd(addDays(new Date(today + 'T00:00:00'), 21));
	return { from: gridFrom < today ? gridFrom : today, to: gridTo > winTo ? gridTo : winTo };
}

// The most pressing status wins the cell's one icon, in the same order the List presses them.
const cellOrder: StatusKey[] = ['problem', 'missing', 'notkept', 'getting', 'searching', 'upcoming', 'have'];

/** The one mark of a day cell: the most pressing status of its groups. A waiting show has none. */
export function cellMark(groups: CalGroup[], today: string): StatusKey | null {
	const keys = new Set(groups.map((g) => statusKey(g, today)));
	return cellOrder.find((k) => keys.has(k)) ?? null;
}

/** The poster of a day cell: the first group's, in List order. */
export function cellPoster(groups: CalGroup[]): string | null {
	const e = groups[0]?.lead;
	return e ? (e.poster ?? e.backdrop ?? e.still ?? null) : null;
}

/** The short second line of a grid chip: the episode code, or the movie or album word. */
export function cellLine(g: CalGroup): string {
	const e = g.lead;
	if (e.kind === 'episode') return shortCode(g);
	if (e.kind === 'album') return e.album ?? e.name;
	return e.kind === 'cinema' ? t('discover.calendarCaptions.inCinemas') : t('discover.calendarCaptions.atHome');
}

/** The full name of a grid button: the full date, the title, the episode code and the status words. */
export function cellName(day: string, g: CalGroup, today: string): string {
	const date = new Date(day + 'T00:00:00').toLocaleDateString(appLocale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
	const words = statusWord(statusKey(g, today), g, false);
	return [date, entryTitle(g.lead), cellLine(g), words].filter(Boolean).join(', ');
}
