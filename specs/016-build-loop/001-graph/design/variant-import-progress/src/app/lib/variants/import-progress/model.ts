// The shared model of the run view: the same rows, words and counts the present component
// shows, computed once so every variant tells the same facts. Forms differ, facts do not.
import { t, tn, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
import { chosenParts, processed, runPercent, type ImportRun, type ImportRunPart } from '#lib/historyimport/historyimport.ts';

export type RowState = 'done' | 'running' | 'failed' | 'waiting' | 'notReached';

export interface PartRow {
	id: string;
	label: string;
	line: string;
	error: string;
	state: RowState;
	now: boolean;
	/** This row's own read share, 0 to 100. */
	percent: number;
}

export interface RunModel {
	title: string;
	titleShort: string;
	percent: number;
	percentWord: string;
	ended: boolean;
	/** Queued or running: the leave line and Stop show, and the run can still move. */
	active: boolean;
	rows: PartRow[];
	/** The part the eye should follow: running first, else the first still waiting. */
	focus: PartRow | null;
	leave: string;
	lostNote: string;
	stop: string;
	now: string;
}

const num = (n: number) => n.toLocaleString(appLocale());

export function runModel(run: ImportRun): RunModel {
	const parts = chosenParts(run);
	const ended = run.state === 'done' || run.state === 'failed' || run.state === 'undone';
	const byPart = new Map(parts.map((p) => [p.part, p]));

	// The row names, as the present component draws them. Chosen favourites and dropped shows get their own row.
	const rowLabel: Record<string, string> = {
		movies: t('historyimport.rowMovies'),
		episodes: t('historyimport.rowEpisodes'),
		ratings: t('historyimport.rowRatings'),
		favourites: t('historyimport.partFavourites'),
		dropped: t('historyimport.partDropped')
	};

	const stateOf = (p: ImportRunPart): RowState =>
		p.state === 'done' ? 'done' : p.state === 'running' ? 'running' : p.state === 'failed' ? 'failed' : ended ? 'notReached' : 'waiting';

	const lineOf = (p: ImportRunPart): string => {
		const done = processed(p);
		if (p.state === 'done') return t('historyimport.read', { n: num(done) });
		if (p.state === 'running' || p.state === 'failed') return t('historyimport.readOf', { n: num(done), total: num(p.total) });
		return ended ? t('historyimport.notReached') : t('historyimport.toGo', { n: num(p.total) });
	};

	const share = (read: number, total: number, done: boolean) => (total ? Math.round((read / total) * 100) : done ? 100 : 0);

	const rows: PartRow[] = parts
		.filter((p) => p.part !== 'lists' && p.part !== 'watchlist')
		.map((p) => ({
			id: p.part,
			label: rowLabel[p.part],
			line: lineOf(p),
			error: p.error,
			state: stateOf(p),
			now: p.state === 'running',
			percent: share(processed(p), p.total, p.state === 'done')
		}));

	// Lists and Watchlist share one row, as the concept draws it.
	const lists = byPart.get('lists');
	const watchlist = byPart.get('watchlist');
	if (lists || watchlist) {
		const present = [lists, watchlist].filter((p): p is ImportRunPart => !!p);
		const failed = present.find((p) => p.state === 'failed');
		const running = present.find((p) => p.state === 'running');
		const words = present.map((p) => (p.part === 'lists' ? tn('historyimport.listsWord', p.total) : tn('historyimport.titlesWord', p.total))).join(` ${t('historyimport.and')} `);
		let line: string;
		if (failed) line = t('historyimport.readOf', { n: num(processed(failed)), total: num(failed.total) });
		else if (running) line = t('historyimport.readOf', { n: num(processed(running)), total: num(running.total) });
		else if (present.every((p) => p.state === 'done')) line = t('historyimport.listsTitlesRead', { words });
		else if (ended) line = t('historyimport.notReached');
		else line = t('historyimport.listsTitlesToGo', { words });
		const state: RowState = failed ? 'failed' : running ? 'running' : present.every((p) => p.state === 'done') ? 'done' : ended ? 'notReached' : 'waiting';
		rows.push({
			id: 'lists',
			label: t('historyimport.rowListsWatchlist'),
			line,
			error: lists?.error || watchlist?.error || '',
			state,
			now: !!running,
			percent: share(present.reduce((n, p) => n + processed(p), 0), present.reduce((n, p) => n + p.total, 0), state === 'done')
		});
	}

	const percent = runPercent(run);
	return {
		title: t('historyimport.runTitle'),
		titleShort: t('historyimport.runTitleShort'),
		percent,
		percentWord: t('historyimport.percent', { n: percent }),
		ended,
		active: run.state === 'queued' || run.state === 'running',
		rows,
		focus: rows.find((r) => r.state === 'running') ?? rows.find((r) => r.state === 'waiting') ?? null,
		leave: t('historyimport.leaveLine'),
		lostNote: t('historyimport.retryNote'),
		stop: t('historyimport.run.stop'),
		now: t('historyimport.now')
	};
}
