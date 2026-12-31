// One props type for all five forms of the profile menu. The page computes the
// data once and passes it to any variant, so a variant swaps without a page change.
import type { IconName } from '#lib/ui/Icon.svelte';

export interface MenuLink {
	href: string;
	label: string;
	icon?: IconName;
	badge?: number;
	badgeLabel?: string;
}

export interface MenuSection {
	id: string;
	label: string | null;
	items: MenuLink[];
}

export interface ShortcutLink {
	href: string;
	label: string;
	icon: IconName;
	count?: number;
}

export interface ReasonLine {
	key: string;
	tone: 'fail' | 'warn' | 'info';
	title: string;
	body?: string;
	href?: string;
}

export interface ThemeOption {
	value: string;
	label: string;
}

export interface ProfileMenuProps {
	// The four places that left the tab bar, right under the header.
	shortcuts: ShortcutLink[];
	shortcutsLabel: string;
	// The map of everything else, lower down.
	title: string;
	sections: MenuSection[];
	extra: MenuLink[];
	extraLabel: string;
	reasons: ReasonLine[];
	alertsLabel: string;
	// The account zone.
	youLabel: string;
	youLinks: MenuLink[];
	pluginPagesLabel: string;
	pluginPages: MenuLink[];
	appearanceLabel: string;
	themeOptions: ThemeOption[];
	themeValue: string;
	switchLabel: string;
	signOutLabel: string;
	// What a tap does.
	onAlerts: () => void;
	onTheme: (value: string) => void;
	onSwitch: () => void;
	onSignOut: () => void;
	onReason: (href?: string) => void;
}
