// One props type for all five forms of people-message, so any variant replaces
// any other without a change in the page. The words of every row come from
// rowWords below, so all five agree on what a message says and where its one
// action goes.
import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
import { to } from '#lib/core/paths.ts';

export type MessageKind = 'follow_request' | 'follow_accepted' | 'recommended';
export type SwitchKey = 'follow_requests' | 'follow_accepted' | 'recommendations';
export type Level = 'private' | 'server' | 'public';

export type PeopleMessage = {
	id: number;
	kind: MessageKind;
	from: { handle: string; display_name: string; avatar_url: string | null };
	title: { kind: string; tmdb_id: string; name: string; poster_path: string | null } | null;
	created_at: string;
	read_at: string | null;
};

export type PeopleMessageProps = {
	/** Which face of the component this is: a row in the bell, or the switch card. */
	face: 'row' | 'card';
	// The row face.
	message?: PeopleMessage;
	/** Unread: the row carries its dot until the bell is opened. */
	fresh?: boolean;
	ondismiss?: () => void;
	/** After a tap on the row's one action, so the panel can close. */
	onnavigate?: () => void;
	// The card face.
	level?: Level;
	values?: Record<SwitchKey, boolean>;
	loading?: boolean;
	loadError?: boolean;
	/** The row whose save is running; the others hold. */
	saving?: SwitchKey | '';
	/** A Kid, or people switched off: no card draws at all. */
	hidden?: boolean;
	onretry?: () => void;
	ontoggle?: (key: SwitchKey, on: boolean) => void;
};

export function who(m: PeopleMessage): string {
	return m.from.display_name || m.from.handle || t('profiles.messages.someone');
}

export type RowWords = { text: string; body: string; label: string; href: string; tone: 'ok' | 'info' };

// The words of each kind, with the one button and where it goes. An accepted
// request is good news; the other two kinds stay neutral.
export function rowWords(m: PeopleMessage): RowWords {
	const name = who(m);
	if (m.kind === 'follow_request') {
		return { text: t('profiles.messages.wantsFollow', { name }), body: t('profiles.messages.answerUnder'), label: t('profiles.messages.followersButton'), href: to('/settings/profile-visibility/requests'), tone: 'info' };
	}
	if (m.kind === 'follow_accepted') {
		return { text: t('profiles.messages.acceptedYour', { name }), body: t('profiles.messages.nowSee'), label: t('profiles.messages.open'), href: to(`/profiles/${m.from.handle}`), tone: 'ok' };
	}
	const title = m.title?.name ?? '';
	return {
		text: title ? t('profiles.messages.recommends', { name, title }) : t('profiles.messages.recommendsTitle', { name }),
		body: t('profiles.messages.underRecommended'),
		label: t('profiles.messages.open'),
		href: m.title?.tmdb_id ? to(`/title/${m.title.kind}/${m.title.tmdb_id}`) : to('/profiles/following'),
		tone: 'info'
	};
}

// The clock shows the same form on phone and desktop, with AM or PM, so the
// order of the rows reads the same on both.
export function clock(iso: string): string {
	return new Date(iso).toLocaleTimeString(appLocale(), { hour: 'numeric', minute: '2-digit' });
}

// The three switch rows of the card, with the private line on the first.
export function switchRows(level: Level | undefined): { key: SwitchKey; label: string; tip: string; privateNote: boolean }[] {
	return [
		{ key: 'follow_requests', label: t('profiles.messages.followRequests'), tip: t('profiles.messages.followRequestsDesc'), privateNote: level === 'private' },
		{ key: 'follow_accepted', label: t('profiles.messages.accepted'), tip: t('profiles.messages.acceptedDesc'), privateNote: false },
		{ key: 'recommendations', label: t('profiles.messages.recommendations'), tip: t('profiles.messages.recommendationsDesc'), privateNote: false }
	];
}

export const privateLine = () => t('profiles.messages.privateNote');
export const cardNote = () => t('profiles.messages.note');
export const cardTitle = () => t('profiles.messages.title');
