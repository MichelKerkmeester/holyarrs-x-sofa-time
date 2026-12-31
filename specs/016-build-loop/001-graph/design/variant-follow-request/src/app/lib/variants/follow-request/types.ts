// One props type for every form of the follow request, so any variant can
// replace any other without a change in the page.
export type RequestPerson = {
	user_id: number;
	display_name: string;
	handle: string;
	avatar_url: string | null;
	followed_by: string;
	titles_in_common: number;
};

export type FollowRequestProps = {
	person: RequestPerson;
	/** An answer for this person is in flight: Accept shows busy, Decline is held. */
	busy?: boolean;
	/** The request turned out to be gone before the answer. */
	gone?: boolean;
	onaccept: (person: RequestPerson) => void;
	ondecline: (person: RequestPerson) => void;
};
