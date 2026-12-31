// What the five forms of the Wrapped page share: the art address and the facts
// that are present. A missing fact leaves its tile or page out, as the present
// card does.
import { sized } from '#lib/core/tmdb-image.ts';
import type { MonthSummary } from '#lib/mediaservers/month.svelte.ts';

// The backdrop of the most watched show through the app's own picture route.
export function backdropOf(summary: MonthSummary): string {
	const top = summary.top_show;
	return top?.backdrop ? sized(top.backdrop, 'backdrop') : '';
}

// The facts present, in the order the present card pages them.
export function factPages(summary: MonthSummary): string[] {
	const list = ['overview'];
	if (summary.top_show) list.push('most');
	if (summary.busiest_day) list.push('busiest');
	if (summary.top_genre) list.push('genre');
	if (summary.watch_ms > 0) list.push('time');
	return list;
}
