// The icon of each badge family, for the variants that give every family its own
// mark. Every name exists in the icon list; the mark is decoration, the words carry
// the meaning.
export const familyIcon: Record<string, string> = {
	episodes: 'play',
	movies: 'film',
	started: 'compass',
	finished: 'check',
	again: 'replay',
	scores: 'star',
	lists: 'list',
	favourites: 'heart',
	hours: 'clock',
	months: 'calendar'
};

export function iconOf(family: string): string {
	return familyIcon[family] ?? 'star';
}
