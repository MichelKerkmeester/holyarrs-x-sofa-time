// One props type that all five show card variants share.
// Any variant can replace any other without a change in the page.
// The word strings come pre-computed so every variant shows the same facts.
export interface ShowCardProps {
	/** The show name. */
	name: string;
	/** The poster picture address, or null. */
	poster: string | null;
	/** The wide backdrop picture address, or null. */
	backdrop: string | null;
	/** The link address, or null when there is no page. */
	href: string | null;
	/** The group of the show. */
	group: 'in_progress' | 'waiting' | 'finished' | 'dropped';
	/** Episodes watched. */
	watched: number;
	/** Episodes aired in total. */
	total: number;
	/** The progress percentage, or null when there is no count. */
	progress: number | null;
	/** The next episode words, already in the app language. */
	nextText: string;
	/** The server state words, already in the app language. */
	serverText: string;
	/** Whether the show is on the server. */
	serverOn: boolean;
	/** Whether the person may download. */
	mayDownload: boolean;
	/** The download link address, or null when the download opens a sheet. */
	downloadHref: string | null;
	/** Called when the download action is pressed. */
	onDownload: () => void;
}
