import type { ListCardProps } from './types.ts';

export function artwork({ display, posters = [] }: ListCardProps) {
	const lead = display?.poster || display?.backdrop || '';
	return [...new Set([lead, ...posters].filter(Boolean))];
}

export function progress({ list }: ListCardProps) {
	if (list.kind === 'watchlist' && list.owner_id > 0) return null;
	const total = list.total ?? list.items_count;
	return total ? Math.min(100, Math.max(0, ((list.watched ?? 0) / total) * 100)) : 0;
}
