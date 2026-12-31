// The level and the badges of one person: types, the read and the order of the blocks.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { api } from '#lib/core/api.ts';

export interface Badge {
	id: string;
	family: string;
	goal: number;
	current: number;
	earned: boolean;
	// Phase 013: the day the badge was reached, empty when unknown.
	reached_on?: string;
}

export interface LevelAnswer {
	// Phase 013: false when the person turned levels and badges off. Then nothing else stands.
	enabled?: boolean;
	// Phase 013: the day this level was reached, empty when unknown.
	reached_on?: string;
	level: number;
	next: number;
	points: number;
	percent: number;
	rank: string;
	earned: number;
	total: number;
	partial: boolean;
	badges: Badge[];
}

// The news of one check: new badges with their dates, a new level, or one summary.
export interface LevelNews {
	summary: boolean;
	badges?: { id: string; reached_on: string }[];
	level?: number | null;
	count?: number;
}

// The sign of a rank: an existing icon name, never a new icon.
const signs: Record<string, string> = {
	opening: 'play',
	curious: 'eye',
	regular: 'coffee',
	wanderer: 'compass',
	marathoner: 'clock',
	nightOwl: 'moon',
	projectionist: 'film',
	archivist: 'library',
	lighthouse: 'sun',
	constellation: 'star'
};

export function rankSign(rank: string): string {
	return signs[rank] ?? 'star';
}

export function rankName(rank: string): string {
	return t(`profile.level.rank.${rank}`);
}

export function badgeTitle(b: Badge): string {
	return t(`profile.level.badge.${b.family}.${b.goal}`);
}

// The line under an earned badge: the goal in words, with a One form for the first.
export function badgeLine(b: Badge): string {
	const base = `profile.level.line.${b.family}`;
	if (b.goal === 1) return t(`${base}.one`);
	return t(base, { goal: b.goal.toLocaleString() });
}

// The families in the order the Earned block keeps.
const familyOrder = ['episodes', 'movies', 'again', 'finished', 'scores', 'lists', 'hours', 'favourites', 'started', 'months'];

const ratio = (b: Badge) => (b.goal > 0 ? b.current / b.goal : 0);

// Almost there: unearned badges at half or more, closest first, at most three.
// With none that close, First up holds the three closest instead.
export function nearBadges(badges: Badge[]): { head: 'almost' | 'first'; badges: Badge[] } {
	const open = badges.filter((b) => !b.earned);
	const close = open.filter((b) => ratio(b) >= 0.5).sort((a, b) => ratio(b) - ratio(a));
	if (close.length > 0) return { head: 'almost', badges: close.slice(0, 3) };
	const closest = [...open].sort((a, b) => ratio(b) - ratio(a) || a.goal - b.goal);
	return { head: 'first', badges: closest.slice(0, 3) };
}

// Earned: the highest badge of each family in family order, then the rest in
// the same order, highest first.
export function earnedBadges(badges: Badge[]): Badge[] {
	const earned = badges.filter((b) => b.earned);
	const first: Badge[] = [];
	const rest: Badge[] = [];
	for (const family of familyOrder) {
		const ofFamily = earned.filter((b) => b.family === family).sort((a, b) => b.goal - a.goal);
		if (ofFamily.length > 0) first.push(ofFamily[0]);
		rest.push(...ofFamily.slice(1));
	}
	const known = new Set(familyOrder);
	rest.push(...earned.filter((b) => !known.has(b.family)).sort((a, b) => b.goal - a.goal));
	return [...first, ...rest];
}

// The families of the All badges block, in the order of the badge table.
export function familiesOf(badges: Badge[]): { family: string; badges: Badge[] }[] {
	const order = ['episodes', 'movies', 'started', 'finished', 'again', 'scores', 'lists', 'favourites', 'hours', 'months'];
	const seen = new Set<string>();
	const out: { family: string; badges: Badge[] }[] = [];
	for (const family of order) {
		const ofFamily = badges.filter((b) => b.family === family);
		if (ofFamily.length === 0) continue;
		seen.add(family);
		out.push({ family, badges: ofFamily });
	}
	for (const b of badges) {
		if (seen.has(b.family)) continue;
		seen.add(b.family);
		out.push({ family: b.family, badges: badges.filter((x) => x.family === b.family) });
	}
	return out;
}

export async function loadLevel(): Promise<LevelAnswer> {
	return api.get<LevelAnswer>('/my/level');
}

// Phase 013: the check that tells new badges and levels once.
export async function checkLevelNews(): Promise<{ news: LevelNews | null }> {
	return api.post<{ news: LevelNews | null }>('/my/level/check');
}

export async function loadLevelSettings(): Promise<{ enabled: boolean }> {
	return api.get<{ enabled: boolean }>('/my/level/settings');
}

export async function saveLevelSettings(enabled: boolean): Promise<{ enabled: boolean }> {
	return api.put<{ enabled: boolean }>('/my/level/settings', { enabled });
}
