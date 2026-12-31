// One props type for all five person-actions variants, so any variant replaces
// any other without a change in the page. The word and glyph of each follow
// state come from here, so all five agree. A declined person draws the same
// word and glyph as a waiting one, dimmed: the decline is never told.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import type { IconName } from '#lib/ui/Icon.svelte';

export type FollowState = 'none' | 'pending' | 'approved' | 'declined';

export interface Person {
	user_id: number;
	display_name: string;
	handle: string;
	avatar_url: string | null;
	bio?: string;
}

export interface PersonActionsProps {
	person: Person;
	state: FollowState;
	/** The person is blocked: one way back shows, nothing else. */
	blocked?: boolean;
	/** False for a viewer who may not act, such as a Kid: no control draws. */
	canAct?: boolean;
	/** A save is running: the control shows its spinner. */
	busy?: boolean;
	/** Where the page puts the component: a list row or the profile header. */
	place?: 'row' | 'header';
	/** A variant with an inline panel starts with it open, for the pictures. */
	expanded?: boolean;
	onfollow?: () => void;
	onwithdraw?: () => void;
	onunfollow?: () => void;
	onblock?: () => void;
	onreport?: () => void;
	onunblock?: () => void;
}

export function personName(p: Person): string {
	return p.display_name || p.handle;
}

export function stateWord(state: FollowState): string {
	if (state === 'none') return t('profiles.follow.follow');
	if (state === 'approved') return t('profiles.follow.following');
	return t('profiles.follow.requested');
}

export function stateIcon(state: FollowState): IconName {
	if (state === 'none') return 'plus';
	if (state === 'approved') return 'check';
	return 'waiting';
}
