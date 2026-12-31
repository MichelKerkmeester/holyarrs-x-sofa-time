// One props type for all five forms of the phone action bar and for the
// present bar, so any form can replace any other without a change in the page.
import type { Snippet } from 'svelte';

// The face a secondary control draws in. The page renders the same control
// in every face, so one press is one action in all of them.
export type BarFace = 'icon' | 'label' | 'row';

export interface PhoneActionBarProps {
	/** The selector of the labelled hero action row the bar watches. */
	anchor?: string;
	/** The title the bar belongs to; a change resets the scroll state. */
	titleKey: string;
	/** The accessible name of the bar. */
	label: string;
	/** The title's poster, for the forms that carry its art. */
	poster?: string | null;
	/** Forces the secondary controls in or out. Undefined follows the scroll. */
	past?: boolean;
	/** Draws the bar inside a box instead of fixed at the bottom edge. */
	inline?: boolean;
	/** The word of the overflow button, for the forms that fold controls away. */
	moreLabel?: string;
	/** The hero row's first action, whatever it is and whatever state it is in. */
	main: Snippet;
	/** The watched control, in the face the form asks for. */
	watched?: Snippet<[face?: BarFace]>;
	/** The lists control, in the face the form asks for. */
	lists?: Snippet<[face?: BarFace]>;
	/** The favourite control, in the face the form asks for. */
	favourite?: Snippet<[face?: BarFace]>;
}
