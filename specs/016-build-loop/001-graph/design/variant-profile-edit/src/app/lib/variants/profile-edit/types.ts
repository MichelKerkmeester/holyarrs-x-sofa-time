// One props type for all five forms of Edit profile, so any variant can replace
// another without a change in the page. It covers what the page passes today
// (the onstate report its Save button reads and the optional actions), the form
// id the header Save submits, and the catalog states drawn on the variant page.
import type { Snippet } from 'svelte';

// What the header Save button reads: off until something differs, busy while saving.
export interface SaveReport {
	dirty: boolean;
	saving: boolean;
	disabled: boolean;
}

// The states the catalog page draws under the form, one per label. The real
// page never passes these; they only stand in for a state a person can reach.
export type DemoState = 'long-name' | 'refused-name' | 'kid' | 'saving' | 'failed' | 'crop';

export interface ProfileEditProps {
	onstate?: (s: SaveReport) => void;
	actions?: Snippet;
	/** The id of the form the header Save submits. Generated when not passed. */
	formId?: string;
	/** Catalog only: draw one state of the form instead of the loaded one. */
	demo?: DemoState;
}

// Demo data for the catalog states, the same in every variant and picture.
// A long name that still saves, and one the server refuses (over 64 characters).
export const DEMO_LONG_NAME = 'Maya Alexandra Catherine van der Berg-Smith';
export const DEMO_REFUSED_NAME = 'Maya Alexandra Catherine van der Berg-Smith Washington the Third Jr';
