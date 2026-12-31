// Computes the props of the profile menu from the app's stores, the same data
// the present ProfileShortcuts and ProfileManage read. Every variant gets this
// same shape, so the page swaps one for another without a change.
// The places getter comes from getProfilePlaces() at the caller's init, because
// getContext only works there.
import { t } from '#lib/core/i18n/i18n.svelte.ts';
import { session } from '#lib/core/session.svelte.ts';
import { to } from '#lib/core/paths.ts';
import { goto } from '$app/navigation';
import { alertsPanel, toasts } from '#lib/core/toasts.svelte.ts';
import { inbox } from '#lib/core/inbox.svelte.ts';
import { decisions } from '#lib/downloads/index.ts';
import { dotReasons, settingsNow } from '#lib/alerts/index.ts';
import { theme, setTheme, type ThemeChoice } from '#lib/accounts/index.ts';
import { pagesNow } from '#lib/ui/plugin-pages.svelte.ts';
import { offPartName, partsNow } from '#lib/mediafiles/index.ts';
import type { IconName } from '#lib/ui/Icon.svelte';
import type { ProfilePlaces } from '#lib/profile/profile-manage.ts';
import type { ProfileMenuProps, ReasonLine, ShortcutLink } from '#lib/variants/profile-menu/types.ts';

// The icon of each place, by its path. The places context carries no icon, so
// the map here names the same icon the sidebar row uses.
const ICONS: Record<string, IconName> = {
	'/': 'home',
	'/explore': 'compass',
	'/popular': 'sparkle',
	'/library?kind=movie': 'film',
	'/library?kind=show': 'tv',
	'/library?kind=artist': 'music',
	'/library/stats': 'gauge',
	'/downloads': 'download',
	'/downloads/history': 'clock',
	'/activity/playback': 'play',
	'/watch': 'watch',
	'/lists': 'list',
	'/calendar': 'calendar',
	'/requests': 'requests',
	'/health': 'shield',
	'/add-ons': 'grid',
	'/settings': 'settings'
};

const iconFor = (href: string): IconName | undefined => {
	const path = href.split('?')[0];
	if (path === '/library') return 'library';
	return ICONS[href] ?? ICONS[path];
};

export function computeProfileMenu(places: ProfilePlaces | undefined): ProfileMenuProps {
	const rawSections = places?.() ?? [];

	const manager = session.can('manage_library') || session.can('approve') || session.can('settings');
	const settingsItems = session.can('settings') ? (settingsNow.answer?.items ?? []) : [];
	const rawReasons = dotReasons({ settings: settingsItems, decisions: decisions.count, waiting: inbox.waiting, unseen: toasts.unseen(), manager });

	const reasons: ReasonLine[] = rawReasons.map((r) => ({
		key: r.key,
		tone: r.tone,
		title: r.title,
		body: r.body,
		href: r.href
	}));

	// The four places that left the phone tab bar.
	const exploreOn = !offPartName(partsNow.answer, '/explore');
	const mayAsk = session.can('wishlist') && !offPartName(partsNow.answer, '/requests');
	const count = session.can('approve') ? inbox.waiting : inbox.unread;

	const shortcuts: ShortcutLink[] = [];
	if (exploreOn) shortcuts.push({ href: to('/explore'), label: t('frame.nav.explore'), icon: 'compass' });
	shortcuts.push({ href: to('/library'), label: t('frame.nav.library'), icon: 'library' });
	shortcuts.push({ href: to('/search'), label: t('frame.layout.search'), icon: 'search' });
	if (mayAsk) shortcuts.push({ href: to('/requests'), label: t('frame.nav.requests'), icon: 'requests', count: count > 0 ? count : undefined });

	// The sections of the map, without the Profile row itself. A badge of zero
	// draws no note, so a quiet row stays quiet.
	const sections = rawSections
		.map((s) => ({
			id: s.id,
			label: s.label,
			items: s.items
				.filter((i) => i.href !== '/profile')
				.map((i) => ({
					href: to(i.href),
					label: i.label,
					icon: iconFor(i.href),
					badge: i.badge && i.badge > 0 ? i.badge : undefined,
					badgeLabel: i.badge && i.badge > 0 ? i.badgeLabel : undefined
				}))
		}))
		.filter((s) => s.items.length > 0);

	// Library and Search have no row in the menu sections.
	const extra = [
		{ href: to('/library'), label: t('frame.nav.library'), icon: 'library' as const },
		{ href: to('/search'), label: t('frame.layout.search'), icon: 'search' as const }
	];

	const youLinks = [
		{ href: to('/account'), label: t('frame.layout.accountName', { name: session.s.name }), icon: 'user' as const },
		...(session.can('manage_library') ? [{ href: to('/health?tab=support'), label: t('frame.layout.support'), icon: 'shield' as const }] : [])
	];

	const sharedPages = session.s.role !== 'owner' ? pagesNow.list.filter((p) => !p.pinned) : [];
	const pluginPages = sharedPages.map((p) => ({
		href: to(`/add-ons/${encodeURIComponent(p.plugin)}/${encodeURIComponent(p.id)}`),
		label: p.title,
		icon: 'plug' as const
	}));

	const themeOptions = [
		{ value: 'light', label: t('frame.layout.light') },
		{ value: 'dark', label: t('frame.layout.dark') },
		{ value: 'system', label: t('frame.layout.system') }
	];

	async function switchAccount() {
		try {
			await session.logout();
		} catch {
			toasts.push(t('frame.layout.signOutFail'), 'fail');
		}
		void goto(to('/login'));
	}

	async function signOut() {
		try {
			await session.logout();
			toasts.push(t('frame.layout.signedOut'), 'ok');
		} catch {
			toasts.push(t('frame.layout.signOutFail'), 'fail');
		}
	}

	return {
		shortcuts,
		shortcutsLabel: t('frame.tabs.quick'),
		title: t('profile.manage.title'),
		sections,
		extra,
		extraLabel: t('frame.nav.library'),
		reasons,
		alertsLabel: t('frame.layout.alerts'),
		youLabel: t('frame.layout.you'),
		youLinks,
		pluginPagesLabel: t('frame.layout.pluginPages'),
		pluginPages,
		appearanceLabel: t('frame.layout.appearance'),
		themeOptions,
		themeValue: theme.choice,
		switchLabel: t('frame.layout.switch'),
		signOutLabel: t('frame.layout.signOut'),
		onAlerts: () => (alertsPanel.open = true),
		onTheme: (v) => setTheme(v as ThemeChoice),
		onSwitch: () => void switchAccount(),
		onSignOut: () => void signOut(),
		onReason: (href) => {
			if (href) void goto(href);
			else alertsPanel.open = true;
		}
	};
}
