// The facts every form of the Up next row shows, computed once here so all
// five variants agree on the words, the counts and the states.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { leftAfterNext, nextKind, progressPercent, rawEpisode, stateKey, watchCode, type UpNextShow } from '#lib/mediafiles/watch-view.ts';
import type { PlayTarget } from '#lib/mediafiles/plays.ts';

export function rowFacts(show: UpNextShow, canDownload: boolean) {
	const code = watchCode(show);
	const left = leftAfterNext(show);
	const count = t('watch.progress', { watched: show.watched, total: show.total });
	const percent = progressPercent(show.watched, show.total);
	const missing = nextKind(show.next.state) === 'missing';
	const download = missing && canDownload;
	// A missing kept episode without the right to download reads as kept.
	const word = download ? '' : missing && show.next.keep_up_to_date && !canDownload ? t('watch.state.kept') : t(stateKey(show.next.state));
	const target: PlayTarget = { kind: 'show', tmdb_id: show.tmdb_id, ref: show.ref };
	const raw = rawEpisode(show.next);
	return { code, left, count, percent, missing, download, word, target, raw };
}
