// The dropped titles of a person: the client calls for the drop, the bring
// back and the list behind the Dropped section.
import { api } from '#lib/core/api.ts';

export interface DropTarget {
	kind: 'movie' | 'show';
	tmdb_id?: string;
	ref?: string;
}

export interface DroppedTitle {
	kind: 'movie' | 'show';
	tmdb_id: string;
	ref: string;
	title_id: number | null;
	name: string;
	year?: number;
	poster?: string | null;
	dropped_at: string;
	import_run_id?: number;
}

// The key of a drop in the routes: a TMDB id wins, else the encoded ref.
export function dropKey(t: DropTarget): string {
	return t.tmdb_id ? t.tmdb_id : encodeURIComponent(t.ref ?? '');
}

// The dropped titles, newest first.
export async function loadDropped(): Promise<DroppedTitle[]> {
	const r = await api.get<{ titles: DroppedTitle[] }>('/my/dropped');
	return r?.titles ?? [];
}

// Drop a title. The optional body carries the old time and run, which the Undo
// of a bring back sends back.
export async function dropTitle(t: DropTarget, undo?: { dropped_at: string; import_run_id?: number }): Promise<void> {
	await api.put(`/my/dropped/${t.kind}/${dropKey(t)}`, undo);
}

// Bring a title back: the drop row goes away.
export async function bringBack(t: DropTarget): Promise<void> {
	await api.del(`/my/dropped/${t.kind}/${dropKey(t)}`);
}
