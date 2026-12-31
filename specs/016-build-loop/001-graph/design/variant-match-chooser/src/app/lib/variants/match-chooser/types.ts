// One props type for every match-chooser variant, so any variant replaces any
// other without a change in the page. The host keeps the present read, pick and
// save logic and hands every fact down here; the variants change the drawing only.
import type { ImportMatch } from '#lib/historyimport/historyimport.ts';

export interface MatchChooserProps {
	// The open titles of the run, null while the first read is under way.
	matches: ImportMatch[] | null;
	// A failed read, with its message. gone says the run is not there any more.
	loadError: string;
	gone: boolean;
	// The picks, match id to candidate tmdb id. A title with no entry is left for later.
	picks: Record<number, string>;
	// Saving locks the choices. saveError says the last save stopped halfway and the unsaved picks are kept.
	saving: boolean;
	saveError: boolean;
	onpick: (matchId: number, tmdbId: string) => void;
	onsave: () => void;
	onback: () => void;
	onretry: () => void;
}
