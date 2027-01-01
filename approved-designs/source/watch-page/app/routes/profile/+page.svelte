<script lang="ts">
	import { getContext } from 'svelte';
	import { page } from '$app/state';
	import { session } from '#lib/core/session.svelte.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { theme, setTheme, type ThemeChoice } from '#lib/accounts/index.ts';
	import { DotList } from '#lib/alerts/index.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import { profileKey, type ProfileSource } from './source.ts';
	import type { NavItem } from '../(frame)/nav.ts';

	const source = getContext<ProfileSource>(profileKey);
	const data = $derived(source());
	const tools = $derived(page.url.searchParams.get('profile') === '2');
	const rows = $derived(data.sections.flatMap(section => section.items));
	const settings = $derived(rows.find(i => i.href === '/settings'));
	const options = $derived<{ value: ThemeChoice; label: string }[]>([
		{ value: 'light', label: t('frame.layout.light') },
		{ value: 'dark', label: t('frame.layout.dark') },
		{ value: 'system', label: t('frame.layout.system') }
	]);
	const groups = $derived.by(() => {
		const activity = rows.filter(i => ['/downloads', '/requests', '/downloads/history', '/activity/playback'].includes(i.href));
		const system = rows.filter(i => ['/health', '/add-ons', '/library/stats'].includes(i.href));
		if (system.some(i => i.href === '/health')) {
			system.push({ label: t('frame.layout.support'), href: '/health?tab=support', icon: 'heart', need: null });
		}
		const plugins = rows.filter(i => i.href.startsWith('/add-ons/'));
		for (const p of data.pages) plugins.push({ ...p, icon: 'grid', need: null });
		return [
			{ title: t('frame.nav.activity'), items: activity },
			{ title: t('frame.nav.system'), items: system },
			{ title: t('frame.layout.pluginPages'), items: plugins },
			{ title: t('frame.phone.places'), items: rows.filter(i => i.href === '/popular') }
		].filter(g => g.items.length);
	});
</script>

<svelte:head><title>{t('frame.nav.profile')} · HolyArrs</title></svelte:head>

{#snippet row(item: NavItem)}
	<a class="row" href={data.link(item.href)}>
		<Icon name={item.icon} size={21} />
		<span>{item.label}</span>
		{#if item.badge}<b aria-label={item.badgeLabel}>{item.badge}</b>{/if}
		{#if item.dot}<span class="warning"><Icon name="alert" size={18} /><span class="sr-only">{t('frame.sidebar.needsAttention')}</span></span>{/if}
		<Icon name="chevronRight" size={16} />
	</a>
{/snippet}

{#snippet personal()}
	<div class="block personal">
		{#if data.lists}
			{@render row({ href: '/lists', label: t('requests.personalLists.title'), icon: 'list', need: null })}
		{/if}
		<button class="row" type="button" onclick={data.showAlerts}>
			<Icon name="bell" size={21} /><span>{t('frame.layout.alerts')}</span>
			{#if data.unseenAlerts}<b>{data.unseenAlerts}</b>{/if}
			<Icon name="chevronRight" size={16} />
		</button>
	</div>
{/snippet}

<div class="profile" class:tools>
	<a class="identity" href={to('/account')}>
		<Avatar name={data.shownName} src={session.s.avatar} size={tools ? 48 : 76} />
		<div>
			<h1>{data.shownName}</h1>
			<p>{data.roleWord} · {t('frame.layout.account')}</p>
			{#if session.s.name && session.s.name !== data.shownName}<p dir="auto">{session.s.name}</p>{/if}
		</div>
		<Icon name="chevronRight" size={18} />
	</a>
	{#if !tools}{@render personal()}{/if}
	{#if data.tabReasons.length}
		<DotList reasons={data.tabReasons} link={data.link} card onalerts={data.showAlerts} />
	{/if}
	{#if settings}<div class="block settings">{@render row(settings)}</div>{/if}
	{#each groups as group}
		<section>
			<h2>{group.title}</h2>
			<div class="block" class:tiles={tools && group.items.length > 1}>
				{#each group.items as item (item.href)}{@render row(item)}{/each}
			</div>
		</section>
	{/each}
	{#if tools}{@render personal()}{/if}
	<section>
		<h2>{t('frame.layout.appearance')}</h2>
		<SegmentedControl wrap label={t('frame.layout.appearance')} {options} value={theme.choice} onchange={setTheme} />
	</section>
	<div class="actions">
		<Button icon="user" full onclick={data.switchAccount}>{t('frame.layout.switch')}</Button>
		<Button variant="plain" icon="signout" full onclick={data.signOut}>{t('frame.layout.signOut')}</Button>
	</div>
</div>

<style>
	.profile { display: grid; gap: 1.125rem; max-width: 38rem; margin-inline: auto; overflow-wrap: anywhere; }
	a, button { color: var(--text); text-decoration: none; }
	.identity { position: relative; display: flex; flex-direction: column; align-items: center; gap: .75rem; text-align: center; padding: .5rem 1.5rem; }
	.identity :global(.icon:last-child) { position: absolute; inset-inline-end: .5rem; top: 50%; }
	.identity :global(.ui-avatar) { background: var(--surface-3); color: var(--text); box-shadow: 0 0 0 1px var(--line); }
	h1 { font: var(--t-title1); }
	p { margin-block-start: .25rem; font: var(--t-callout); color: var(--text-muted); }
	h2 { font: var(--t-title3); margin-block-end: .625rem; }
	.block { background: var(--surface-1); border-radius: var(--r-card); box-shadow: 0 0 0 1px var(--line); }
	.row { display: flex; align-items: center; gap: .75rem; width: 100%; min-height: 3.25rem; padding: .75rem 1rem; text-align: start; font: var(--t-headline); }
	.row > span:first-of-type { flex: 1; min-width: 0; }
	.row + .row { border-block-start: 1px solid var(--line); }
	.settings { background: var(--surface-3); }
	.settings .row { min-height: 3.75rem; font: var(--t-title3); }
	.warning { display: flex; color: var(--wait-text); }
	b { padding: .125rem .5rem; background: var(--text); color: var(--bg); font: var(--t-subhead); border-radius: var(--r-pill); }
	.tools .identity { flex-direction: row; text-align: start; padding-inline-start: 0; }
	.tools h1 { font: var(--t-title2); }
	.tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .5rem; background: none; box-shadow: none; }
	.tiles .row { flex-wrap: wrap; border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-1); }
	.tiles .row > span:first-of-type { order: 2; flex-basis: 100%; }
	.tiles .row > :global(.icon:last-child) { display: none; }
	.actions { display: grid; gap: .5rem; }
	.profile :global(.ui-seg) { width: 100%; }
	.profile :global(.ui-seg button), .profile :global(.ui-dotlist .row), .actions :global(.ui-btn) { min-height: 2.75rem; }
	.profile :global(.ui-seg button span), .actions :global(.ui-btn) { white-space: normal; overflow-wrap: anywhere; }
</style>
