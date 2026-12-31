import type { DownloadRow } from '#lib/core/types.ts';

// A show of the page the panel stands on. A download row carries no artwork,
// so the poster comes from here and may be missing.
export interface PanelShow {
	title_id: number;
	poster?: string | null;
}

// One props type for all five variants, so any variant replaces any other
// without a change in the page. The panel home stands beside the Watch list
// on a wide screen and under it on a phone. The pill home sits under a
// favourite card on Profile whose title the server does not have.
export type DownloadingPanelProps =
	| {
			home: 'panel';
			rows: DownloadRow[];
			shows: PanelShow[];
		}
	| {
			home: 'pill';
			/** The title's name, for the button's aria label. */
			name: string;
			/** A manager adds, a member who may ask asks. The page's onopen knows which. */
			act: 'add' | 'ask';
			/** Opens the add or ask sheet. The pill shows busy until it settles. */
			onopen: () => void | Promise<void>;
			/** Forces the busy form, for pictures and tests. */
			busy?: boolean;
		};
