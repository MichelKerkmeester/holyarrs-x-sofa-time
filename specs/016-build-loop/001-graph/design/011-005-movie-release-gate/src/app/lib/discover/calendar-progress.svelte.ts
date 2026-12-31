// The download rows the percentage of a getting date comes from.
// One store serves rows, tiles and the sheet, so no part reads on its own.
import { api } from '#lib/core/api.ts';
import type { DownloadRow } from './calendar-status.ts';

class CalendarProgress {
	rows = $state<DownloadRow[]>([]);
	private asking = false;

	/** Reads the running downloads once; an error keeps the last rows. */
	async load(): Promise<void> {
		if (this.asking) return;
		this.asking = true;
		try {
			const r = await api.get<{ downloads?: DownloadRow[] }>('/downloads/view?limit=100&rest=0');
			this.rows = r.downloads ?? [];
		} catch {
			// Keep the last rows; the words fall back to Downloading without a number.
		} finally {
			this.asking = false;
		}
	}
}

export const calendarProgress = new CalendarProgress();
