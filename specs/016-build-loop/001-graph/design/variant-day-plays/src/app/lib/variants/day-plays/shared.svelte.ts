// The state of one day sheet, shared by every form: the load, the fixed specimen
// of the part page, the expanded episodes and the stale check against the tile.
import { dayState, loadDay } from '#lib/mediaservers/month.svelte.ts';
import type { DayPlaysProps } from './types.ts';

export function useDay(p: DayPlaysProps) {
	let expanded = $state<Record<string, boolean>>({});
	let staleFor = $state<string | null>(null);

	// A day with plays loads them; an empty day shows its line without a request.
	// A fixed specimen (the part page) makes no request at all.
	$effect(() => {
		if (p.specimen) return;
		if (p.date && p.plays > 0) void loadDay(p.date, p.tz);
	});
	$effect(() => {
		p.date;
		expanded = {};
		staleFor = null;
	});
	// The day answer disagrees with the tile: the month changed under us, so reload it.
	$effect(() => {
		const a = dayState.answer;
		if (!p.specimen && p.date && a && a.date === p.date && a.total !== p.plays && staleFor !== p.date) {
			staleFor = p.date;
			p.onstale();
		}
	});

	const answer = $derived(
		p.specimen ? (p.specimen.answer ?? null) : dayState.answer && dayState.answer.date === p.date ? dayState.answer : null
	);
	const loading = $derived(
		p.specimen ? p.specimen.state === 'loading' : !!p.date && p.plays > 0 && dayState.loading && dayState.date === p.date
	);
	const failed = $derived(
		p.specimen ? p.specimen.state === 'failed' : !!p.date && p.plays > 0 && dayState.error && dayState.date === p.date
	);
	const total = $derived(answer?.total ?? p.plays);

	function retry() {
		if (!p.specimen && p.date) void loadDay(p.date, p.tz);
	}

	return {
		get answer() {
			return answer;
		},
		get loading() {
			return loading;
		},
		get failed() {
			return failed;
		},
		get total() {
			return total;
		},
		get expanded() {
			return expanded;
		},
		toggle(key: string) {
			expanded[key] = !expanded[key];
		},
		retry
	};
}

// The key that marks one title's expanded state.
export function titleKey(title: { tmdb_id: string; title: string }): string {
	return title.tmdb_id + title.title;
}
