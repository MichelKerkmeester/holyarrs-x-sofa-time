// The level and badges read of /profile and /profile/badges (phases 010 and 013).
import { api } from '#lib/core/api.ts';
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import type { IconName } from '#lib/ui/Icon.svelte';

export interface LevelBadge {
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
	level: number;
	next: number;
	points: number;
	percent: number;
	rank: string;
	earned: number;
	total: number;
	partial: boolean;
	badges?: LevelBadge[];
}

export async function loadMyLevel(): Promise<LevelAnswer> {
	return api.get<LevelAnswer>('/my/level');
}

// The sign of a rank: the existing icon the phase 010 table names.
const signs: Record<string, IconName> = {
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

export function rankSign(rank: string): IconName {
	return signs[rank] ?? 'star';
}

export function rankName(rank: string): string {
	return t(`profile.level.rank.${rank}`);
}
