import type { ListAnswer } from '#lib/requests/personal-lists.ts';

// The cover behind the head: the chosen backdrop, else the first item with a
// wide picture, else a poster, else none. Same chain in every variant.
export function coverOf(list: ListAnswer): { src: string; kind: 'wide' | 'poster' } | null {
	if (list.cover_backdrop) return { src: list.cover_backdrop, kind: 'wide' };
	const wide = list.items.find((i) => i.backdrop);
	if (wide?.backdrop) return { src: wide.backdrop, kind: 'wide' };
	const poster = list.items.find((i) => i.poster);
	if (poster?.poster) return { src: poster.poster, kind: 'poster' };
	return null;
}

// The share of the list the viewer has watched, as a percentage for the bar.
export function pctOf(watched: number, total: number): number {
	return total > 0 ? (watched / total) * 100 : 0;
}
