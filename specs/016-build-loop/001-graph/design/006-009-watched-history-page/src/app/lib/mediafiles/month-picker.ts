// The floor and ceiling of a play day and the month arithmetic of the picker.
// All days are local YYYY-MM-DD strings and all months YYYY-MM, Gregorian.
export const EARLIEST_PLAY_DAY = '1900-01-01';

// Date-only values pin to UTC, so a day reads the same in every zone.
export function todayDay(now = new Date()): string {
	return now.toISOString().slice(0, 10);
}

export function monthOf(day: string): string {
	return day.slice(0, 7);
}

export function yearOf(month: string): number {
	return Number(month.slice(0, 4));
}

export function daysInMonth(month: string): number {
	const [y, m] = month.split('-').map(Number);
	return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

// Every year from the newest down to the floor, newest first.
export function yearChoices(min: string, max: string): number[] {
	const years: number[] = [];
	for (let y = yearOf(monthOf(max)); y >= yearOf(monthOf(min)); y--) years.push(y);
	return years;
}

// A month can be shown when it holds at least one allowed day.
export function monthAllowed(month: string, min: string, max: string): boolean {
	return month >= monthOf(min) && month <= monthOf(max);
}

// The month of a year to show, clamped into the allowed range.
export function nearestMonth(year: number, month: string, min: string, max: string): string {
	const wanted = `${year}-${month.slice(5, 7)}`;
	if (wanted < monthOf(min)) return monthOf(min);
	if (wanted > monthOf(max)) return monthOf(max);
	return wanted;
}

// The day a grid focuses when no day is chosen, clamped into month and range.
export function clampDay(month: string, day: string, min: string, max: string): string {
	const d = Math.min(Math.max(Number(day.slice(8, 10)) || 1, 1), daysInMonth(month));
	const picked = `${month}-${String(d).padStart(2, '0')}`;
	if (picked < min) return min;
	if (picked > max) return max;
	return picked;
}

// Month arithmetic for the previous and next buttons.
export function shiftMonth(month: string, delta: number): string {
	const [y, m] = month.split('-').map(Number);
	return new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 7);
}
