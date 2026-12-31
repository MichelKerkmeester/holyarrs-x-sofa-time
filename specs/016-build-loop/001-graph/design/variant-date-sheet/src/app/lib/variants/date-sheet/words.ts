// The day in words, in the app's language, for the answer lines of the sheet.
// Date-only values pin to UTC, so a day reads the same in every zone.
export interface Words {
	/** Sunday 27 December 2026 */
	full: (day: string) => string;
	/** 27 Dec 2026 */
	short: (day: string) => string;
	/** 27 Dec */
	tiny: (day: string) => string;
	/** December 2026 */
	month: (month: string) => string;
}

export function words(locale: string | undefined): Words {
	const at = (day: string) => new Date(`${day}T00:00:00Z`);
	return {
		full: (day) =>
			new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(at(day)),
		short: (day) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(at(day)),
		tiny: (day) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(at(day)),
		month: (month) =>
			new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${month}-01T00:00:00Z`))
	};
}
