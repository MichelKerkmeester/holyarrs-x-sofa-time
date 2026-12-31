// The accessible name of the tile, the same words the present tile uses: the score and its season
// when there is a row, the offer to rate when there is none.
import { t } from '#lib/core/i18n/i18n.svelte.ts';

export function tileLabel(score: number | undefined, season: number): string {
	if (score === undefined) return t('requests.rating.yourScore');
	return season > 0 ? t('requests.rating.outOfTenSeason', { n: season, score }) : t('requests.rating.outOfTen', { score });
}
