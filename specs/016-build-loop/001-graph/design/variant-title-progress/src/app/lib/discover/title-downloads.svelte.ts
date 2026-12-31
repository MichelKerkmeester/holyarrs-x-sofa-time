// One read of the active downloads of this title, giving the percentage per
// season. A failed read keeps the last answer.
import { api } from '#lib/core/api.ts';

type Row = { title_id?: number; active?: boolean; progress?: number; episodes?: { season?: number }[] };

export function createTitleDownloads() {
	let rows = $state<Row[]>([]);

	async function refresh(titleId: number | undefined) {
		if (!titleId) {
			rows = [];
			return;
		}
		try {
			const r = await api.get<{ downloads?: Row[] }>('/downloads/view?limit=100&rest=0');
			rows = (r.downloads ?? []).filter((d) => d.title_id === titleId && d.active);
		} catch {
			// Keep the last answer.
		}
	}

	function seasonPercent(n: number): number | null {
		const mine = rows.filter((d) => (d.episodes ?? []).some((e) => e.season === n));
		if (!mine.length) return null;
		return Math.round((mine.reduce((m, d) => m + (d.progress ?? 0), 0) / mine.length) * 100);
	}

	function titlePercent(): number | null {
		if (!rows.length) return null;
		return Math.round((rows.reduce((n, d) => n + (d.progress ?? 0), 0) / rows.length) * 100);
	}

	return { refresh, seasonPercent, titlePercent };
}
