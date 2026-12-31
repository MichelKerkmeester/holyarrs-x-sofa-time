// One props type for the five profile-totals variants and the present block,
// so any variant replaces any other without a change in the page. The page
// derives the empty state from the totals and passes it in, so all six agree
// on when the block says why there is nothing to count.
import type { IconName } from '#lib/ui/Icon.svelte';
import type { ProfileTotals } from '#lib/profile/profile-totals.ts';

export interface TotalsEmptyState {
	icon: IconName;
	title: string;
	text: string;
}

export interface ProfileTotalsProps {
	totals: ProfileTotals | null;
	failed?: boolean;
	onretry?: () => void;
	empty?: TotalsEmptyState | null;
}
