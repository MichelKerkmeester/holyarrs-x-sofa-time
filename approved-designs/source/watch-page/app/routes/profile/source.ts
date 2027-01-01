import type { DotReason } from '#lib/alerts/index.ts';
import type { NavSection } from '../(frame)/nav.ts';

export const profileKey = Symbol('profile');
export type ProfileSource = () => {
	shownName: string;
	roleWord: string;
	sections: NavSection[];
	tabReasons: DotReason[];
	unseenAlerts: number;
	link: (href: string) => string;
	pages: { href: string; label: string }[];
	showAlerts: () => void;
	switchAccount: () => void;
	signOut: () => void;
	lists: boolean;
};
