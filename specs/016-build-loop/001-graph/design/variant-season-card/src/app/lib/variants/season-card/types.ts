// One props type for all five forms of the season card. The page passes the
// same season facts and the same body to every variant; the variant decides
// how to arrange them. Any variant replaces any other without a page change.
import type { Snippet } from 'svelte';

export interface SeasonFacts {
	aired?: number;
	in_library?: number;
	downloading?: number;
	failed?: number;
	not_out_yet?: number;
}

export interface EpisodeItem {
	key: string | number;
	number: string;
	name: string;
	/** The air day, as the API gives it. */
	when?: string;
	watched?: boolean;
}

export interface SeasonCardProps {
	season: {
		number: number;
		label: string;
		episodes: number;
		year?: number;
		art?: string | null;
		first?: string | null;
		last?: string | null;
		facts?: SeasonFacts | null;
	};
	open?: boolean;
	manage?: boolean;
	canMark?: boolean;
	canSave?: boolean;
	titleId?: number;
	busy?: boolean;
	watched?: number;
	nextUp?: number | null;
	percent?: number | null;
	/** The part page's own episode rows, read by its body snippet. */
	episodes?: EpisodeItem[];
	ontoggle: (n: number) => void;
	ondownload: (n: number) => void;
	oncheck?: (n: number) => void;
	onsave?: (n: number) => void;
	onmark?: (n: number) => void;
	ontick?: (key: string | number) => void;
	/** The opened season's body, rendered where the variant puts it. */
	children?: Snippet;
}
