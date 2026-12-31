// Facts and words every form of the panel shares, in one place so the five
// never disagree about a count or a state.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import type { ProgressSeason, TitleProgressProps } from './types.ts';

export type SeasonState = 'full' | 'downloading' | 'empty';

// Aired episodes of a season that are on the server. The answer carries the
// count; a season without it counts no more aired episodes than it has.
export const inLib = (s: ProgressSeason) => s.aired_in_library ?? Math.min(s.in_library ?? 0, s.aired ?? 0);

// Full when every aired episode of the season is on the server, the wait
// colour while it downloads, else empty.
export function seasonState(s: ProgressSeason): SeasonState {
	if ((s.downloading ?? 0) > 0) return 'downloading';
	if ((s.aired ?? 0) > 0 && inLib(s) >= (s.aired ?? 0)) return 'full';
	return 'empty';
}

export const regularSeasons = (server: NonNullable<TitleProgressProps['server']>) => server.seasons.filter((s) => s.number > 0);

const stateWord = (state: SeasonState) =>
	state === 'full'
		? t('discover.serverProgress.segFull')
		: state === 'downloading'
			? t('discover.serverProgress.segDownloading')
			: t('discover.serverProgress.segEmpty');

// The hidden line names the seasons for screen readers, labels included.
export function seasonsHeard(server: NonNullable<TitleProgressProps['server']>): string {
	const list = regularSeasons(server)
		.map((s) => `${t('discover.serverProgress.seasonLabel', { n: s.number })} ${stateWord(seasonState(s))}`)
		.join(', ');
	return t('discover.serverProgress.seasonsHeard', { list });
}

// The watched fraction as a percentage, guarded against a zero count.
export const watchedPct = (watched: NonNullable<TitleProgressProps['watched']>) =>
	watched.aired > 0 ? (watched.seen / watched.aired) * 100 : 0;
