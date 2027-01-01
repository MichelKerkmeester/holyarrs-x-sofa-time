// What every form of the filter gets: the groups with their choices, and the ways to change them.
export type FilterKey = 'server' | 'genre' | 'list';
export type FilterOption = { value: string; word: string; /** Shows left when this one is picked. */ many: number; on: boolean; /** Picking it would leave nothing. */ empty: boolean };
export type FilterGroup = { key: FilterKey; name: string; options: FilterOption[]; /** The word of the choice that is on, or an empty text. */ chosen: string };
export type FilterForm = {
	groups: FilterGroup[];
	/** How many choices are on. */
	count: number;
	/** Shows left now, and all shows. */
	left: number;
	total: number;
	/** The name of the button for a screen reader. */
	label: string;
	/** Picks a choice, or takes it off when it is on. One choice per group. */
	pick: (key: FilterKey, value: string) => void;
	off: (key: FilterKey) => void;
	clear: () => void;
	/** Call it when the choices open, so the page reads the lists only then. */
	onopen: () => void;
};
