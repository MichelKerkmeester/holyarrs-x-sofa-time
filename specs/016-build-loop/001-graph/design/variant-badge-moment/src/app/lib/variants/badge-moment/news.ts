// The words and facts of the news, derived once so every form tells the same
// thing: the same titles, names, counts, dates and rank, only the arrangement
// changes between forms. The rules are the present message's own.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { date } from '#lib/core/format.ts';
import { rankName, rankSign } from '#lib/profile/profile-level.ts';
import type { BadgeMomentNews } from './types.ts';

export interface MomentBadge {
	name: string;
	reached: string;
	joined: string;
}

export interface MomentFacts {
	title: string;
	/** The icon name of the sign: the rank sign for a level, a star otherwise. */
	sign: string;
	/** The one summary line, when the news is a summary. */
	summary: string | null;
	badges: MomentBadge[];
	/** The rank name, when the news tells a level. */
	rank: string | null;
}

// The rank of a level number, from the phase 010 table, as the present message keeps it.
function rankOf(n: number): string {
	if (n <= 2) return 'opening';
	if (n <= 5) return 'curious';
	if (n <= 8) return 'regular';
	if (n <= 11) return 'wanderer';
	if (n <= 14) return 'marathoner';
	if (n <= 18) return 'nightOwl';
	if (n <= 23) return 'projectionist';
	if (n <= 29) return 'archivist';
	if (n <= 39) return 'lighthouse';
	return 'constellation';
}

export function factsOf(news: BadgeMomentNews): MomentFacts {
	const badges = (news.badges ?? []).map((b) => {
		const name = t(`profile.level.badge.${b.id}`);
		const reached = b.reached_on ? t('profile.level.reached', { date: date(b.reached_on) }) : t('profile.level.noDate');
		return { name, reached, joined: `${name} · ${reached}` };
	});
	const level = news.level ?? null;
	const title = news.summary
		? t('profile.news.summaryTitle')
		: level
			? t('profile.news.levelTitle', { n: level })
			: badges.length > 1
				? t('profile.news.newBadges', { count: badges.length })
				: t('profile.news.badgeTitle');
	const count = news.count ?? 0;
	const summary = news.summary ? (count === 1 ? t('profile.news.summaryOne', { n: level ?? 0 }) : t('profile.news.summary', { count, n: level ?? 0 })) : null;
	return {
		title,
		// A level news shows its rank sign, anything else a star. A summary keeps the star.
		sign: !news.summary && level ? rankSign(rankOf(level)) : 'star',
		summary,
		badges,
		// A summary keeps one line only; a level news carries its rank name.
		rank: !news.summary && level ? rankName(rankOf(level)) : null
	};
}
