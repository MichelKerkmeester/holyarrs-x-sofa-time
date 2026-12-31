import { t } from '#lib/core/i18n/i18n.svelte.ts';

export type FeedPerson = {
	handle: string;
	display_name: string;
	avatar_url: string;
};

export type FeedEntryProps = {
	id: string;
	person: FeedPerson;
	kind: 'movie' | 'show';
	tmdb_id: string;
	name: string;
	poster_path: string;
	watched_day: string;
	episodes: { season: number; episode: number }[];
	episode_count: number;
};

export function personName(p: FeedPerson): string {
	return p.display_name || p.handle;
}

// The action line: "Night Owl watched", "Night Owl watched S2 E1", "Night Owl watched 3 episodes".
export function rowWord(i: FeedEntryProps): string {
	const name = personName(i.person);
	if (i.kind === 'movie' || i.episodes.length === 0) return t('profiles.following.watched', { name });
	if (i.episodes.length === 1) {
		const e = i.episodes[0];
		return t('profiles.following.watchedEpisode', { name, s: e.season, e: e.episode });
	}
	return t('profiles.following.watchedEpisodes', { name, n: i.episodes.length });
}
