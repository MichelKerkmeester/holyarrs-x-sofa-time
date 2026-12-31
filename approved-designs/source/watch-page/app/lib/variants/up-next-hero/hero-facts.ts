// The facts every form of the Up next hero shows, computed once here so all
// five variants agree on the words, the counts and the states.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { leftAfterNext, nextKind, progressPercent, rawEpisode, stateKey, watchCode, type UpNextShow } from '#lib/mediafiles/watch-view.ts';
import type { PlayTarget } from '#lib/mediafiles/plays.ts';

export function heroFacts(show: UpNextShow) {
	const code = watchCode(show);
	const left = leftAfterNext(show);
	const count = t('watch.hero.progress', { watched: show.watched, total: show.total });
	const percent = progressPercent(show.watched, show.total);
	const kind = nextKind(show.next.state);
	const server =
		kind === 'on_server'
			? t('watch.hero.onServer', { code })
			: kind === 'missing'
				? t('watch.hero.notOnServer', { code })
				: t('watch.hero.getting', { code, state: t(stateKey(show.next.state)) });
	const target: PlayTarget = { kind: 'show', tmdb_id: show.tmdb_id, ref: show.ref };
	const raw = rawEpisode(show.next);
	const label = show.again ? t('watch.again') : t('watch.hero.label');
	return { code, left, count, percent, kind, server, target, raw, label };
}
