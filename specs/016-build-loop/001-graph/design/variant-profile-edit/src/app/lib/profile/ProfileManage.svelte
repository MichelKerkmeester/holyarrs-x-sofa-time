<script lang="ts">
	// The phone Manage block of /profile (phase 011): every entry of the old More sheet,
	// the account actions and the Appearance control. Phone width only.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { goto } from '$app/navigation';
	import { alertsPanel, toasts } from '#lib/core/toasts.svelte.ts';
	import { inbox } from '#lib/core/inbox.svelte.ts';
	import { decisions } from '#lib/downloads/index.ts';
	import { dotReasons, DotList, settingsNow } from '#lib/alerts/index.ts';
	import { theme, setTheme, type ThemeChoice } from '#lib/accounts/index.ts';
	import { pagesNow } from '#lib/ui/plugin-pages.svelte.ts';
	import type { PluginPageEntry } from '#lib/ui/plugin-cards.ts';
	import SettingsCard from '#lib/ui/SettingsCard.svelte';
	import SettingsLinks from '#lib/ui/SettingsLinks.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { getProfilePlaces } from './profile-manage.ts';

	const places = getProfilePlaces();
	const sections = $derived(places?.() ?? []);

	// The same list that lit the dot on the old Manage tab.
	const manager = $derived(session.can('manage_library') || session.can('approve') || session.can('settings'));
	const settingsItems = $derived(session.can('settings') ? (settingsNow.answer?.items ?? []) : []);
	const reasons = $derived(dotReasons({ settings: settingsItems, decisions: decisions.count, waiting: inbox.waiting, unseen: toasts.unseen(), manager }));

	// Library and Search have no row in the menu sections.
	const extra = $derived([
		{ href: '/library', label: t('frame.nav.library') },
		{ href: '/search', label: t('frame.layout.search') }
	]);

	const youLinks = $derived([
		{ href: '/account', label: t('frame.layout.accountName', { name: session.s.name }) },
		...(session.can('manage_library') ? [{ href: '/health?tab=support', label: t('frame.layout.support') }] : [])
	]);
	// Non-pinned plugin pages stand here for a person who is not the owner.
	const sharedPages = $derived(session.s.role !== 'owner' ? pagesNow.list.filter((p) => !p.pinned) : []);
	const pageHref = (p: PluginPageEntry) => `/add-ons/${encodeURIComponent(p.plugin)}/${encodeURIComponent(p.id)}`;

	const themeOptions = $derived<{ value: ThemeChoice; label: string }[]>([
		{ value: 'light', label: t('frame.layout.light') },
		{ value: 'dark', label: t('frame.layout.dark') },
		{ value: 'system', label: t('frame.layout.system') }
	]);
	let themeChoice = $state<ThemeChoice>(theme.choice);
	$effect(() => {
		themeChoice = theme.choice;
	});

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
</script>

<div class="profile-manage">
	<SettingsCard title={t('profile.manage.title')}>
		{#if reasons.length}
			<DotList {reasons} link={to} card onalerts={() => (alertsPanel.open = true)} />
		{/if}
		{#each sections as s (s.id)}
			{@const items = s.items.filter((i) => i.href !== '/profile')}
			{#if items.length}
				<section class="grp">
					{#if s.label}<h2>{s.label}</h2>{/if}
					<SettingsLinks links={items.map((i) => ({ href: i.href, label: i.label, note: i.badge ? i.badgeLabel : undefined }))} label={s.label ?? t('profile.manage.title')} />
				</section>
			{/if}
		{/each}
		<section class="grp">
			<SettingsLinks links={extra} label={t('frame.nav.library')} />
		</section>
		<Button variant="plain" full icon="bell" onclick={() => (alertsPanel.open = true)}>{t('frame.layout.alerts')}</Button>
		<section class="grp">
			<h2>{t('frame.layout.you')}</h2>
			<SettingsLinks links={youLinks} label={t('frame.layout.you')} />
			{#if sharedPages.length}
				<h2>{t('frame.layout.pluginPages')}</h2>
				<SettingsLinks links={sharedPages.map((p) => ({ href: pageHref(p), label: p.title }))} label={t('frame.layout.pluginPages')} />
			{/if}
			<div class="appearance">
				<span class="lbl">{t('frame.layout.appearance')}</span>
				<SegmentedControl label={t('frame.layout.appearance')} options={themeOptions} bind:value={themeChoice} onchange={(v) => setTheme(v)} />
			</div>
			<Button icon="user" full onclick={() => void switchAccount()}>{t('frame.layout.switch')}</Button>
			<Button variant="destructive" icon="signout" full onclick={() => void signOut()}>{t('frame.layout.signOut')}</Button>
		</section>
	</SettingsCard>
</div>

<style>
	/* Phone only: from 768 px up the sidebar and the account menu carry these entries. */
	.profile-manage { display: none; }
	@media (max-width: 767px) {
		.profile-manage { display: block; }
	}
	.grp { display: flex; flex-direction: column; gap: var(--s-2); }
	.grp h2 { padding: 0 4px; color: var(--text-muted); font: 600 12px/1.3 var(--font-ui); }
	.grp :global(.settings-links) { margin-top: 0; }
	.appearance { display: flex; flex-direction: column; gap: var(--s-2); padding: var(--s-1) 4px; }
	.lbl { color: var(--text-muted); font: 600 12px/1.3 var(--font-ui); }
	.appearance :global(.ui-seg) { width: 100%; }
</style>
