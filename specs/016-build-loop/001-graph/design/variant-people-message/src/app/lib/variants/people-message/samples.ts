// The sample data of the variant-part page: the three kinds of message with a
// long name, no display name and a long title, so every variant is stressed the
// same way. The words of the long name and title stand in profiles.json.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import type { PeopleMessage } from './types.ts';

// The demo server's picture proxy, which answers without a sign-in.
export const IMG = 'http://127.0.0.1:23799/images/w500';

export function partRows(read: boolean): PeopleMessage[] {
	const readAt = read ? '2026-12-28T12:00:00Z' : null;
	return [
		{
			id: 1,
			kind: 'follow_request',
			from: { handle: 'alexm', display_name: t('profiles.variants.longName'), avatar_url: null },
			title: null,
			created_at: '2026-12-28T09:30:00Z',
			read_at: readAt
		},
		{
			id: 2,
			kind: 'follow_accepted',
			from: { handle: '', display_name: '', avatar_url: null },
			title: null,
			created_at: '2026-12-27T10:00:00Z',
			read_at: readAt
		},
		{
			id: 3,
			kind: 'recommended',
			from: { handle: 'ada', display_name: 'Ada', avatar_url: null },
			title: { kind: 'movie', tmdb_id: '900007', name: t('profiles.variants.longTitle'), poster_path: `${IMG}/m545611-p.jpg` },
			created_at: '2026-12-27T18:00:00Z',
			read_at: readAt
		}
	];
}
