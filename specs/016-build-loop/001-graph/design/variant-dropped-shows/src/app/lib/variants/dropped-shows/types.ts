// One props type for all five variants, so any variant replaces any other
// without a change in the page. A variant answers the whole dropped state:
// the Drop show control on a row or card, and the Dropped place at the end
// of the Up next page.
import type { DroppedTitle } from '#lib/mediafiles/dropped.ts';

export type DroppedShowsProps =
	| {
			home: 'drop';
			/** The show's name, for the control's label. */
			name: string;
			/** The show's poster, for a control that shows the show. */
			poster?: string | null;
			/** True while this show's drop save runs; the control waits. */
			dropping?: boolean;
			ondrop: () => void;
		}
	| {
			home: 'section';
			count: number;
			open: boolean;
			titles?: DroppedTitle[];
			loading?: boolean;
			failed?: boolean;
			/** Draw the open form inline instead of over the page, for the part page. */
			inline?: boolean;
			/** Draw the open form without its window chrome, for the part page's smaller states. */
			fragment?: boolean;
			ontoggle: () => void;
			onretry?: () => void;
			onback: (title: DroppedTitle) => void;
		};
