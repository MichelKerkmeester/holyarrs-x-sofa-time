<script lang="ts">
	import { getContext } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { PhoneProfile } from '#lib/profile/index.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { api } from '#lib/core/api.ts';
	import { pollVisible } from '#lib/core/loader.ts';
	import type { DownloadRow } from '#lib/core/types.ts';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { session } from '#lib/core/session.svelte.ts';
	import { serverWords } from '#lib/core/i18n/server-words.ts';
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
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
	const phone = new MediaQuery('(max-width: 767px)');
	let mounted = $state<'server' | 'account'>();
	function openServer() {
		mounted = 'server';
		serverOpen = true;
	}
	function openAccount() {
		mounted = 'account';
		accountOpen = true;
	}
	let serverOpen = $state(false);
	let accountOpen = $state(false);
	const manage = $derived(session.can('manage_library') || session.can('approve') || session.can('settings') || session.can('users'));
	let current = $state<DownloadRow>();
	$effect(() => {
		current = undefined;
		if (!phone.current || !session.can('manage_library') || !rows.some(i => i.href === '/downloads')) return;
		const abort = new AbortController();
		async function refresh() {
			try {
				const result = await api.get<{ downloads: DownloadRow[] }>('/downloads/view?limit=100&rest=0', abort.signal);
				if (!abort.signal.aborted) current = result.downloads.find(r => ['waiting', 'downloading', 'stalled', 'paused', 'waiting_to_import', 'importing'].includes(r.phase));
			} catch {
				if (!abort.signal.aborted) current = undefined;
			}
		}
		void refresh();
		const stop = pollVisible(refresh, 30000);
		return () => { abort.abort(); stop(); };
	});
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
	const canManage = $derived(manage && (data.tabReasons.length > 0 || groups.some(g => g.items.some(i => i.href !== '/popular'))));
</script>

<svelte:head><title>{t('frame.nav.profile')} · HolyArrs</title></svelte:head>

{#snippet row(item: NavItem)}
	<a class="row" href={data.link(item.href)}>
		<Icon name={item.icon} size={21} />
		<span>{item.label}
			{#if phone.current && item.href === '/downloads' && current}
				<small>{current.title || current.name}</small>
				<ProgressBar value={(current.progress ?? 0) * 100} label={item.label} tone="neutral" size="sm" showValue />
			{/if}
		</span>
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

{#snippet account()}
	{#if phone.current}
		<div class="block">{@render row({ href: '/account', label: t('frame.layout.account'), icon: 'user', need: null })}</div>
	{/if}
	<section class="appearance">
		<h2>{t('frame.layout.appearance')}</h2>
		<SegmentedControl wrap label={t('frame.layout.appearance')} {options} value={theme.choice} onchange={setTheme} />
	</section>
	<div class="actions">
		<Button icon="user" full onclick={() => { accountOpen = false; data.switchAccount(); }}>{t('frame.layout.switch')}</Button>
		<Button variant="plain" icon="signout" full onclick={() => { accountOpen = false; data.signOut(); }}>{t('frame.layout.signOut')}</Button>
	</div>
{/snippet}

{#snippet groupRows(items: NavItem[])}
	<div class="block">
		{#each items as item (item.href)}{@render row(item)}{/each}
	</div>
{/snippet}

{#snippet server()}
	{#if manage}
		<div class="profile">
			{#if data.tabReasons.length}
				<DotList reasons={data.tabReasons} link={data.link} card onalerts={() => { serverOpen = false; data.showAlerts(); }} />
			{/if}
			{#each groups as group}
				{@const items = group.items.filter(i => i.href !== '/popular')}
				{#if items.length}
					<section><h2>{group.title}</h2>{@render groupRows(items)}</section>
				{/if}
			{/each}
		</div>
	{/if}
{/snippet}

{#snippet links(ratings: number)}
	{@const more = rows.filter(i => i.href === '/popular' || (!manage && i.href === '/requests' && session.can('ask')))}
	{@const count = data.tabReasons.length}
	<div class="block links">
		{#if ratings > 0}
			<a class="row" href={to('/profile/ratings')}>
				<Icon name="star" size={21} /><span>{t('profile.still.link')}</span>
				<small>{ratings}</small><Icon name="chevronRight" size={16} />
			</a>
		{/if}
		{#each more as item (item.href)}{@render row(item)}{/each}
		{#if canManage}
			<button class="row" type="button" data-profile="server" onclick={openServer}>
				<Icon name="shield" size={21} />
				<span>{t('profile.phone.server')}{#if count}<i></i><span class="sr-only">{t('frame.sidebar.needsAttention')}</span>{/if}</span>
				{#if count}
					<small class="attention">
						{tn('alerts.dot.count', count)}
						<span>{serverWords(data.tabReasons[0].title)}</span>
					</small>
				{/if}
				<Icon name="chevronRight" size={16} />
			</button>
		{/if}
		<button class="row" type="button" data-profile="account" onclick={openAccount}>
			<Icon name="user" size={21} /><span>{t('frame.layout.account')}</span><Icon name="chevronRight" size={16} />
		</button>
	</div>
{/snippet}

{#if phone.current}
	{#key session.s.id}
		<PhoneProfile {data} {links} {canManage} download={current} settings={settings && data.link(settings.href)}
			{openAccount} {openServer} />
	{/key}
	{#if mounted === 'account'}
		<Sheet bind:open={accountOpen} title={t('frame.layout.account')} placement="bottom" onclose={() => mounted = undefined}>
			<div class="profile">{@render account()}</div>
		</Sheet>
	{:else if mounted === 'server' && canManage}
		<Sheet bind:open={serverOpen} title={t('profile.phone.server')} placement="bottom" onclose={() => mounted = undefined}>
			{@render server()}
		</Sheet>
	{/if}
{:else}
<div class="profile">
	<a class="identity" href={to('/account')}>
		<Avatar name={data.shownName} src={session.s.avatar} size={76} />
		<div>
			<h1>{data.shownName}</h1>
			<p>{data.roleWord} · {t('frame.layout.account')}</p>
			{#if session.s.name && session.s.name !== data.shownName}<p dir="auto">{session.s.name}</p>{/if}
		</div>
		<Icon name="chevronRight" size={18} />
	</a>
	{@render personal()}
	{#if data.tabReasons.length}
		<DotList reasons={data.tabReasons} link={data.link} card onalerts={data.showAlerts} />
	{/if}
	{#if settings}<div class="block settings">{@render row(settings)}</div>{/if}
	{#each groups as group}
		<section>
			<h2>{group.title}</h2>
			<div class="block">
				{#each group.items as item (item.href)}{@render row(item)}{/each}
			</div>
		</section>
	{/each}
	{@render account()}
</div>
{/if}

<style>
	.profile { display: grid; gap: 1.125rem; max-width: 38rem; margin-inline: auto; overflow-wrap: anywhere; }
	a, button { color: var(--text); text-decoration: none; }
	.identity { position: relative; display: flex; flex-direction: column; align-items: center; gap: .75rem; text-align: center; padding: .5rem 1.5rem; }
	.identity :global(.icon:last-child) { position: absolute; inset-inline-end: .5rem; top: 50%; translate: 0 -50%; }
	.identity :global(.ui-avatar) { background: var(--surface-3); color: var(--text); box-shadow: 0 0 0 1px var(--line); }
	h1 { font: var(--t-title1); }
	p { margin-block-start: .25rem; font: var(--t-callout); color: var(--text-muted); }
	h2 { font: var(--t-title3); margin-block-end: .625rem; }
	.block { background: var(--surface-1); border-radius: var(--r-card); box-shadow: 0 0 0 1px var(--line); }
	.row { display: flex; align-items: center; gap: .75rem; width: 100%; min-height: 3.25rem; padding: .75rem 1rem; text-align: start; font: var(--t-headline); }
	.row > span:first-of-type { flex: 1; min-width: 0; }
	.links .row { min-height: 3.5rem; padding-block: .625rem; }
	.links .row > small { max-width: 53%; margin: 0; text-align: end; }
	.attention span { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font: var(--t-footnote); }
	.links i { display: inline-block; margin-inline-start: .5rem; border-radius: 50%; width: .5rem; height: .5rem; background: var(--wait-text); vertical-align: middle; }
	.row + .row { border-block-start: 1px solid var(--line); }
	.settings { background: var(--surface-3); }
	.settings .row { min-height: 3.75rem; font: var(--t-title3); }
	.warning { display: flex; color: var(--wait-text); }
	b { padding: .125rem .5rem; background: var(--text); color: var(--bg); font: var(--t-subhead); border-radius: var(--r-pill); }
	.row small { display: block; font: var(--t-subhead); color: var(--text-muted); margin-block: .375rem; }
	.actions { display: grid; gap: .5rem; }
	.appearance :global(.ui-seg) { width: 100%; }
	.appearance :global(.ui-seg button), .profile :global(.ui-dotlist .row), .actions :global(.ui-btn) { min-height: 2.75rem; }
	.appearance :global(.ui-seg button span), .actions :global(.ui-btn) { white-space: normal; overflow-wrap: anywhere; }
	@media (max-width: 47.9375rem) { .actions :global(.ui-btn) { gap: .5rem; } }
</style>
