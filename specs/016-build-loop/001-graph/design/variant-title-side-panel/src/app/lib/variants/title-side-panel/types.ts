// One props type for all five forms of the title side panel. The page passes
// the same facts to every variant, so any variant replaces any other with no
// change in the page. Empty sections stay out with their headings.

export interface PanelPerson {
	/** The person's name, as the credits give it. */
	name: string;
	/** The character for cast, the job for crew. */
	role: string;
	/** A photo address when the answer has one. */
	image?: string | null;
	/** The person's page, when the answer has an id. */
	href?: string;
}

export interface PanelLink {
	name: string;
	href: string;
}

export interface TitleSidePanelProps {
	/** Where the panel sits: the desktop side column, or one of the two phone places. */
	part: 'side' | 'phone-top' | 'phone-links';
	/** Plain service names, never logos. */
	streaming?: { id: number; name: string }[];
	cast?: PanelPerson[];
	crew?: PanelPerson[];
	links?: PanelLink[];
	/** Opens the full cast list. Only the desktop side carries it. */
	onseeall?: () => void;
}
