// The grouping, the byline and the count every form shares, so all five say
// the same thing about the same rows.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { to } from '#lib/core/paths.ts';
import type { RecGroup, RecPerson, RecRow } from './types.ts';

// Rows of one title join into one group, newest sender first.
export function group(rows: RecRow[]): RecGroup[] {
	const map = new Map<string, RecGroup>();
	for (const r of rows) {
		const key = `${r.kind}:${r.tmdb_id}:${r.ref}`;
		let g = map.get(key);
		if (!g) {
			g = { key, kind: r.kind, tmdb_id: r.tmdb_id, name: r.name, poster_path: r.poster_path, from: [], unseen: false };
			map.set(key, g);
		}
		if (!g.from.some((p) => p.handle === r.from.handle)) g.from.push({ handle: r.from.handle, display_name: r.from.display_name, avatar_url: r.from.avatar_url });
		if (!r.seen_at) g.unseen = true;
	}
	return [...map.values()];
}

export function personName(p: { handle: string; display_name: string }) {
	return p.display_name || p.handle;
}

// "By {name}", "By {a} and {b}" or "By {a} and {n} others", never a repeated title.
export function byline(g: RecGroup): string {
	const names = g.from.map(personName);
	if (names.length === 1) return t('profiles.recommend.by', { name: names[0] });
	if (names.length === 2) return t('profiles.recommend.byTwo', { a: names[0], b: names[1] });
	return t('profiles.recommend.byOthers', { a: names[0], n: names.length - 1 });
}

// The count of loaded titles, with a + while more pages exist.
export function countWord(groups: RecGroup[], nextCursor: string): string {
	return nextCursor ? t('profiles.recommend.countMore', { n: groups.length }) : t('profiles.recommend.count', { n: groups.length });
}

export function titleHref(g: RecGroup): string {
	return to(`/title/${g.kind}/${g.tmdb_id}`);
}

export type { RecPerson };
