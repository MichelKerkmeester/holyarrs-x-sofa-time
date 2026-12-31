// One props type for all five forms of the sheet that adds a movie, so any form can
// replace any other without a change in the page that uses it. The forms change the
// layout only: the words come from the message files, the facts arrive here.
export type GateOption = { value: string; label: string; help: string };

export type AddMovieSheetProps = {
	/** Which half of the component shows: the sheet after a one-tap add, or the full form. */
	half: 'added' | 'form';
	/** The film's name. */
	name: string;
	/** The film's poster address; the forms that show art draw it, the others ignore it. */
	poster?: string;
	/** False draws only the body region, without the header and the footer, for the small state pictures. */
	chrome?: boolean;

	/** The chosen Pick rules, as its name. The added half calls it Quality, the form Pick rules. */
	rules: string;
	/** The Pick rules to choose from, as names. */
	rulesOptions: string[];
	/** The chosen release gate value. The added half calls it Start looking, the form Release gate. */
	gate: string;
	/** The release gates to choose from, each with its word and its help line. */
	gateOptions: GateOption[];

	/** The film has no file and no download, so Undo shows (the added half). */
	canUndo?: boolean;
	/** The saved defaults do not search at once, so the hint shows (the added half). */
	notSearching?: boolean;
	/** A change of Quality or Start looking is being saved (the added half). */
	saving?: boolean;
	/** Undo is running (the added half). */
	undoBusy?: boolean;

	/** The chosen Library folder, as its label with its path (the form). */
	folder?: string;
	/** The Library folders to choose from, as labels with their paths (the form). */
	folderOptions?: string[];
	/** The storage group line under the folder, when one applies (the form). */
	placeNote?: string;
	/** The tags on the film (the form). */
	tags?: string[];
	/** Keep up to date (the form). */
	keep?: boolean;
	/** Search when added (the form). */
	search?: boolean;
	/** Also keep a second Version (the form). */
	more?: boolean;
	/** Follow to the calendar (the form). */
	follow?: boolean;
	/** The second Version's own name, Pick rules and folder, when it is on (the form). */
	moreName?: string;
	moreRules?: string;
	moreFolder?: string;
	/** The folder choices of the second Version, when they differ from the main ones (the form). */
	moreFolderOptions?: string[];
	/** The second Version's folder is the main copy's own, so the same-folder line shows (the form). */
	moreSameFolder?: boolean;

	/** The defaults still load: the body shows placeholder shapes. */
	loading?: boolean;
	/** The saved defaults arrived late, so the usual choices are picked. */
	late?: boolean;
	/** The Library folders did not load: the body says so and offers to try again. */
	foldersFailed?: boolean;
	/** Hands-off mode is on: no Library folder is needed. */
	handsOff?: boolean;
	/** No Library folder for movies exists yet. */
	noFolders?: boolean;
	/** The add failed: the server's reason. */
	error?: string;
	/** The add is running. */
	busy?: boolean;
	/** The form cannot be sent yet: the defaults still load, the folders failed or no folder exists. */
	blocked?: boolean;

	/** A Pick rules choice changed; the index names the option in rulesOptions. */
	onrules?: (index: number) => void;
	/** A release gate choice changed; the value names the gate. */
	ongate?: (value: string) => void;
	/** Undo takes the film back (the added half). */
	onundo?: () => void;
	/** The sheet closes. */
	onclose?: () => void;
	/** A Library folder choice changed; the index names the option in folderOptions. */
	onfolder?: (index: number) => void;
	/** The tags changed (the form). */
	ontags?: (tags: string[]) => void;
	onkeep?: (on: boolean) => void;
	onsearch?: (on: boolean) => void;
	onmore?: (on: boolean) => void;
	onfollow?: (on: boolean) => void;
	/** A field of the second Version changed: its name, Pick rules or folder (the form). */
	onversion?: (field: 'name' | 'rules' | 'folder', value: string) => void;
	/** Cancel closes the form without adding (the form). */
	oncancel?: () => void;
	/** Add for later adds the film with nothing kept up to date and no search (the form). */
	onlater?: () => void;
	/** Add to Library adds the film with the chosen fields (the form). */
	onadd?: () => void;
	/** Try again loads the folders and Pick rules again. */
	onretry?: () => void;
};
