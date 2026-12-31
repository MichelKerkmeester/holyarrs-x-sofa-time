// One props type for all five forms of the title action row. The page passes
// the same flat list of actions to every variant; the variant decides how to
// arrange them. The first item with primary set is the lead action.

export interface ActionItem {
	/** Stable id, used as the key and to tell items apart in a variant. */
	id: string;
	/** Icon name from the app icon set. */
	icon: string;
	/** The visible word of the action. */
	label: string;
	/** A shorter word for tight spaces, when the label is long. */
	caption?: string;
	/** The action is on, like a filled heart. */
	on?: boolean;
	/** The one main action of the row. At most one item sets this. */
	primary?: boolean;
	/** Work is running; the variant shows a busy state. */
	busy?: boolean;
	/** The action cannot be pressed now. */
	disabled?: boolean;
	/** The variant may hide this item behind an overflow. */
	overflow?: boolean;
	onclick: () => void;
}

export interface TitleActionsProps {
	/** Every action of the row, lead first. */
	items: ActionItem[];
	/** The word of the overflow trigger, for variants that fold actions away. */
	moreLabel: string;
	/** The row sits on a phone, where touch targets grow. */
	phone?: boolean;
}
