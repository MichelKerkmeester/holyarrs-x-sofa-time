// The current download of the signed-in person, refreshed while the page is visible.
import { api } from '#lib/core/api.ts';
import { onSignedOut } from '#lib/core/session.svelte.ts';
import type { DownloadRow } from '#lib/core/types.ts';

// The phases that count as moving now, the same set as the Downloads Now list.
const nowPhases: ReadonlySet<string> = new Set(['waiting', 'downloading', 'stalled', 'paused', 'waiting_to_import', 'importing']);

export const profileDownload = $state<{ row: DownloadRow | null; loaded: boolean }>({ row: null, loaded: false });

// The first row that is still moving; a done or failed row never shows.
export function currentDownload(rows: DownloadRow[]): DownloadRow | null {
	return rows.find((r) => nowPhases.has(r.phase)) ?? null;
}

export async function refreshProfileDownload(): Promise<void> {
	try {
		const r = await api.get<{ downloads: DownloadRow[] }>('/downloads/view?limit=100&rest=0');
		profileDownload.row = currentDownload(r.downloads ?? []);
		profileDownload.loaded = true;
	} catch {
		// A failed read keeps the last row; the card stays as it was.
	}
}

export function resetProfileDownload(): void {
	profileDownload.row = null;
	profileDownload.loaded = false;
}

onSignedOut(resetProfileDownload);
