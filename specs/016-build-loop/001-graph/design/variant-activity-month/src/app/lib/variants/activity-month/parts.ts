// What the five forms of the month grid share: the weekday heads, the spoken
// label of a day (the same words as the present grid) and the arrow-key move.
import { t, pluralKey, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
import { moveDay, dayLabel, type GridCell } from '#lib/mediaservers/month.svelte.ts';

// Monday first heads, short weekday names in the app's language.
export function weekdayHeads(): string[] {
	const monday = Date.UTC(2026, 10, 30);
	return Array.from({ length: 7 }, (_, i) =>
		new Intl.DateTimeFormat(appLocale(), { weekday: 'short', timeZone: 'UTC' }).format(new Date(monday + i * 86400000))
	);
}

// A short day line for a list row: 'Sat 19' in the app's language.
export function shortDayLabel(date: string): string {
	return new Intl.DateTimeFormat(appLocale(), { weekday: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
}

// The spoken label of a day, word for word as the present grid speaks it.
export function cellLabel(cell: GridCell, today: Date): string {
	const date = dayLabel(cell.date);
	const base = cell.ahead
		? t('mediaservers.month.dayAhead', { date })
		: cell.plays > 0
			? t(pluralKey('mediaservers.month.dayPlays', cell.plays), { date, n: cell.plays })
			: t('mediaservers.month.dayEmpty', { date });
	return cell.today ? `${t('mediaservers.month.today')}, ${base}` : base;
}

// Where the arrow keys move from a day. A move past the month edge asks the
// page for the next month instead, like the present grid does.
export function nextFocus(
	cell: GridCell,
	key: string,
	month: string,
	today: Date
): { date: string } | { monthDelta: number } | null {
	if (cell.ahead) return null;
	const rtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';
	const next = moveDay(cell.date, key, rtl, today);
	if (!next) return null;
	if (next.slice(0, 7) !== month) return { monthDelta: next.slice(0, 7) < month ? -1 : 1 };
	return { date: next };
}

// Focus the day button of a date inside a root element, after the move drew it.
export function focusDate(root: HTMLElement | null, date: string): void {
	queueMicrotask(() => {
		root?.querySelector<HTMLButtonElement>(`[data-date="${date}"]`)?.focus();
	});
}
