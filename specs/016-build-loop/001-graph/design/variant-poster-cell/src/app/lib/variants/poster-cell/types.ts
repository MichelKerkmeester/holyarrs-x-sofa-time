// One props type for all five poster-cell variants, so any variant replaces
// any other without a change in the page. The facts helper computes every
// fact a cell shows from the show and the rights, so all five agree.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { to } from '#lib/core/paths.ts';
import type { PlayEpisode, PlayTarget } from '#lib/mediafiles/plays.ts';
import { leftAfterNext, nextKind, progressPercent, rawEpisode, stateKey, watchCode, type UpNextShow } from '#lib/mediafiles/watch-view.ts';

export interface PosterCellProps {
	show: UpNextShow;
	canDownload?: boolean;
	ondownload?: (show: UpNextShow) => void;
	pending?: boolean;
	ontick?: (show: UpNextShow, episodes: PlayEpisode[]) => void;
	ondrop?: (show: UpNextShow) => void;
	dropping?: boolean;
}

export interface CellFacts {
	href: string;
	code: string;
	left: number;
	count: string;
	percent: number;
	missing: boolean;
	download: boolean;
	word: string;
	aria: string;
	target: PlayTarget;
	raw: { season: number; episode: number };
	again: boolean;
}

export function cellFacts(show: UpNextShow, canDownload: boolean): CellFacts {
	const code = watchCode(show);
	const left = leftAfterNext(show);
	const count = t('watch.progress', { watched: show.watched, total: show.total });
	const missing = nextKind(show.next.state) === 'missing';
	const download = missing && canDownload;
	// A missing kept episode without the right to download reads as kept.
	const word = download ? '' : missing && show.next.keep_up_to_date && !canDownload ? t('watch.state.kept') : t(stateKey(show.next.state));
	return {
		href: to(`/library/${show.title_id}`),
		code,
		left,
		count,
		percent: progressPercent(show.watched, show.total),
		missing,
		download,
		word,
		aria: left > 0 ? t('watch.cardAria', { name: show.name, code, n: left }) : t('watch.cardAriaLast', { name: show.name, code }),
		target: { kind: 'show', tmdb_id: show.tmdb_id, ref: show.ref },
		raw: rawEpisode(show.next),
		again: !!show.again
	};
}
