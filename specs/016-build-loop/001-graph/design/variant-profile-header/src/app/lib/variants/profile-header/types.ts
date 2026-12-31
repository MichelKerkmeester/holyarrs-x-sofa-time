// One props type that all five profile header variants share.
// Any variant can replace any other without a change in the page.
export interface ProfileHeaderProps {
	/** The display name of the person. */
	name: string;
	/** The role on this server. */
	role: 'owner' | 'admin' | 'member';
	/** The avatar picture address, or null for the placeholder. */
	avatarUrl: string | null;
	/** The cover picture address, or null when there is none. */
	coverUrl: string | null;
	/** The address of the edit profile page. */
	editHref: string;
	/** The address of the settings page. */
	settingsHref: string;
	/** A Kid has no share action. */
	isKid: boolean;
	/** Opens the share sheet or copies the link. */
	onshare: () => void;
	/** Opens the alerts panel. */
	onalerts: () => void;
}
