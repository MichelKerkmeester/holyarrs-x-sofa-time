// One props type for all five level-and-badges variants, so any variant replaces
// any other without a change in the page. The facts helpers compute every fact a
// variant shows from the level answer, so all five agree on words, counts, dates
// and the fixed order of the near, earned and family blocks.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { date } from '#lib/core/format.ts';
import {
	badgeLine,
	badgeTitle,
	earnedBadges,
	familiesOf,
	nearBadges,
	rankName,
	rankSign,
	type Badge,
	type LevelAnswer
} from '#lib/profile/profile-level.ts';

export interface LevelBadgesProps {
	// Where the component stands: the card on the profile, or the head of the badges page.
	place: 'card' | 'page';
	// The answer of GET /api/v1/my/level. Null while the page place loads.
	level: LevelAnswer | null;
	// Page place: the read failed.
	failed?: boolean;
	// Page place: run the read again.
	onretry?: () => void;
	// Card place: the address of the badges page. The whole card links there.
	href?: string;
	// Page place: the all-60 view starts open, so a picture can show it.
	allOpen?: boolean;
	// Page place: draw only the all-60 button and its opened view, so a picture
	// can show that state alone without the whole page above it.
	openOnly?: boolean;
}

export interface BadgeFacts {
	id: string;
	family: string;
	title: string;
	// The goal in words, shown on earned badges.
	line: string;
	// The count in words, shown on open badges.
	count: string;
	percent: number;
	earned: boolean;
	// The day in words, or Date unknown.
	reached: string;
}

export interface FamilyFacts {
	family: string;
	name: string;
	badges: BadgeFacts[];
}

export interface LevelFacts {
	sign: string;
	rank: string;
	number: string;
	title: string;
	top: boolean;
	percent: number;
	words: string;
	reached: string;
	count: string;
	earnedHeading: string;
	partial: boolean;
	noneEarned: boolean;
	nearHead: string;
	near: BadgeFacts[];
	earned: BadgeFacts[];
	families: FamilyFacts[];
}

export function badgeFacts(b: Badge): BadgeFacts {
	return {
		id: b.id,
		family: b.family,
		title: badgeTitle(b),
		line: badgeLine(b),
		count: t('profile.level.progress', { current: b.current.toLocaleString(), goal: b.goal.toLocaleString() }),
		percent: b.goal > 0 ? Math.round((b.current / b.goal) * 100) : 0,
		earned: b.earned,
		reached: b.reached_on ? t('profile.level.reached', { date: date(b.reached_on) }) : t('profile.level.noDate')
	};
}

export function levelFacts(level: LevelAnswer, place: 'card' | 'page'): LevelFacts {
	// The off answer carries only enabled false, so every read here stays defensive.
	const badges = level.badges ?? [];
	const name = rankName(level.rank);
	const top = (level.level ?? 0) >= 50;
	const near = nearBadges(badges);
	return {
		sign: rankSign(level.rank),
		rank: name,
		number: t('profile.level.number', { n: level.level }),
		title: place === 'card' ? t('profile.level.short', { n: level.level, name }) : t('profile.level.long', { n: level.level, name }),
		top,
		percent: level.percent ?? 0,
		words: top ? t('profile.level.top') : t('profile.level.toNext', { percent: level.percent, next: level.next }),
		reached: level.reached_on ? t('profile.level.reached', { date: date(level.reached_on) }) : t('profile.level.noDate'),
		// A partial answer hides the of 60 and never counts a missing source as zero.
		count: level.partial ? String(level.earned) : t('profile.level.count', { earned: level.earned }),
		earnedHeading: level.partial ? t('profile.level.earnedPlain') : t('profile.level.earned', { n: level.earned }),
		partial: level.partial ?? false,
		noneEarned: (level.earned ?? 0) === 0,
		nearHead: t(near.head === 'almost' ? 'profile.level.almost' : 'profile.level.first'),
		near: near.badges.map(badgeFacts),
		earned: earnedBadges(badges).map(badgeFacts),
		families: familiesOf(badges).map((f) => ({
			family: f.family,
			name: t(`profile.level.family.${f.family}`),
			badges: f.badges.map(badgeFacts)
		}))
	};
}

// The words of one row in the all-60 view: the goal line for an earned badge,
// the count for an open one, as the present page draws them.
export function allRowWords(b: BadgeFacts): string {
	return b.earned ? b.line : b.count;
}
