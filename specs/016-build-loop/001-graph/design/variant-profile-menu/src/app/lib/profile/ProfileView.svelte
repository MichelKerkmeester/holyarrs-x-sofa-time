<script lang="ts">
	// The signed-in person's own profile: name, picture, role, totals, the current download and the empty states.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { profile } from '#lib/accounts/index.ts';
	import { personName } from '#lib/core/plain.ts';
	import { to } from '#lib/core/paths.ts';
	import { alertsPanel, toasts } from '#lib/core/toasts.svelte.ts';
	import { copyText } from '#lib/ui/clipboard.ts';
	import { pollVisible } from '#lib/core/loader.ts';
	import { api } from '#lib/core/api.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import { onMount } from 'svelte';
	import { loadProfileTotals, totalTimeWords, type ProfileTotals } from './profile-totals.ts';
	import { profileDownload, refreshProfileDownload } from './profile-download.svelte.ts';
	import { loadLevel, type LevelAnswer } from './profile-level.ts';
	import ProfileFavourites from './ProfileFavourites.svelte';
	import ProfileShows from './ProfileShows.svelte';
	import ProfileLevelCard from './ProfileLevelCard.svelte';
	import ProfileShortcuts from './ProfileShortcuts.svelte';
	import ProfileManage from './ProfileManage.svelte';
	import ProfileCover from './ProfileCover.svelte';
	import { loadMyProfileSettings, type ProfileSettings } from './profile-settings.ts';
	import Button from '#lib/ui/Button.svelte';
	import { page } from '$app/state';
	import { computeProfileMenu } from '#lib/variants/profile-menu/profile-menu-data.ts';
	import { getProfilePlaces } from './profile-manage.ts';
	import VariantA from '#lib/variants/profile-menu/A.svelte';
	import VariantB from '#lib/variants/profile-menu/B.svelte';
	import VariantC from '#lib/variants/profile-menu/C.svelte';
	import VariantD from '#lib/variants/profile-menu/D.svelte';
	import VariantE from '#lib/variants/profile-menu/E.svelte';

	// ?variant=A to E puts a variant of the profile menu in its real place.
	// No param or now keeps the present components.
	const variant = $derived(page.url.searchParams.get('variant') ?? '');
	const places = getProfilePlaces();
	const menuProps = $derived(computeProfileMenu(places));
	const variants: Record<string, typeof VariantA> = { A: VariantA, B: VariantB, C: VariantC, D: VariantD, E: VariantE };
	const MenuVariant = $derived(variants[variant] ?? null);

	let totals = $state<ProfileTotals | null>(null);
	let totalsFailed = $state(false);
	let still = $state<{ total: number; complete: boolean } | null>(null);
	let level = $state<LevelAnswer | null>(null);
	let levelFailed = $state(false);
	// Phase 013: the switch off answers only enabled false. No card and no skeleton.
	let levelOff = $state(false);
	let settings = $state<ProfileSettings | null>(null);
	let scrolled = $state(false);
	let headEl = $state<HTMLElement>();

	const shownName = $derived(profile.displayName.trim() || personName(session.s.name, t('frame.layout.you')));
	const roleWord = $derived(
		({ owner: t('profile.role.owner'), admin: t('profile.role.admin'), member: t('profile.role.member') })[session.s.role] ?? t('profile.role.member')
	);
	const settingsHref = $derived(session.can('settings') || session.can('users') ? to('/settings') : to('/account'));
	// Phase 008: on a phone the gear opens Edit profile; from 768 px up an Edit profile button stands beside it.
	const editHref = to('/profile/edit');
	// Phase 008: the cover behind the header, drawn as small as possible. Without one the header is as before.
	const coverUrl = $derived(settings?.cover_url ?? null);

	async function loadSettings() {
		try {
			settings = await loadMyProfileSettings();
		} catch {
			settings = null;
		}
	}

	// Phase 009: the share button, drawn as small as possible. It shares the address of the own profile page.
	async function share() {
		const url = location.origin + to(`/profile/${session.s.id}`);
		if (navigator.share) {
			try {
				await navigator.share({ url });
			} catch (e) {
				// Closing the share sheet says nothing.
				if ((e as Error).name !== 'AbortError') throw e;
			}
			return;
		}
		if (await copyText(url)) toasts.push(t('profile.other.linkCopied'), 'ok');
		else toasts.push(url);
	}

	// The season a download card names: every entry in one season above 0.
	const downloadSeason = $derived.by(() => {
		const row = profileDownload.row;
		if (!row?.episodes?.length) return 0;
		const first = row.episodes[0].season;
		if (first <= 0) return 0;
		return row.episodes.every((e) => e.season === first) ? first : 0;
	});

	async function loadTotals() {
		totalsFailed = false;
		try {
			totals = await loadProfileTotals();
		} catch {
			totalsFailed = true;
		}
	}

	async function loadStill() {
		try {
			const r = await api.get<{ total: number; complete: boolean }>('/my/ratings/still?limit=1');
			still = { total: r.total, complete: r.complete };
		} catch {
			still = null;
		}
	}

	async function loadLevelCard() {
		levelFailed = false;
		try {
			level = await loadLevel();
			levelOff = level.enabled === false;
		} catch {
			levelFailed = true;
		}
	}

	onMount(() => {
		void loadTotals();
		void loadStill();
		void loadLevelCard();
		void loadSettings();
		void refreshProfileDownload();
		const stop = pollVisible(refreshProfileDownload, 5000);
		// The phone top bar shows once the name scrolls out of view.
		const io = new IntersectionObserver(([e]) => (scrolled = !e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
		if (headEl) io.observe(headEl);
		return () => {
			stop();
			io.disconnect();
		};
	});

	// Empty state: totals above zero win; else watch history off, else no linked account, else nothing watched.
	const empty = $derived.by(() => {
		if (!totals) return null;
		if (totals.episodes > 0 || totals.movies > 0) return null;
		if (!totals.enabled) return { title: t('profile.empty.offTitle'), text: t('profile.empty.offText'), icon: 'cloudOff' as const };
		if (!totals.linked) return { title: t('profile.empty.linkTitle'), text: t('profile.empty.linkText'), icon: 'people' as const };
		return { title: t('profile.empty.noneTitle'), text: t('profile.empty.noneText'), icon: 'eye' as const };
	});
</script>

<div class="profile-view">
	<!-- Phone top bar once the name scrolls out of view. -->
	{#if scrolled}
		<div class="topbar">
			<IconButton icon="bell" label={t('profile.button.alerts')} onclick={() => (alertsPanel.open = true)} />
			<span class="topbar-name">{shownName}</span>
			{#if !session.kid}
				<IconButton icon="share" label={t('profile.other.share')} onclick={share} />
			{/if}
			<IconButton icon="settings" label={t('profile.button.settings')} href={editHref} />
		</div>
	{/if}

	<header class="head" class:has-cover={!!coverUrl} bind:this={headEl}>
		{#if coverUrl}
			<ProfileCover url={coverUrl} />
		{/if}
		<div class="head-bar">
			<IconButton icon="bell" label={t('profile.button.alerts')} size="lg" variant="tinted" onclick={() => (alertsPanel.open = true)} />
			<span class="head-bar-end">
				{#if !session.kid}
					<IconButton icon="share" label={t('profile.other.share')} size="lg" variant="tinted" onclick={share} />
				{/if}
				<IconButton icon="settings" label={t('profile.button.settings')} size="lg" variant="tinted" href={editHref} />
			</span>
		</div>
		<div class="who">
			<span class="ring"><Avatar name={shownName} src={session.s.avatar} size={96} /></span>
			{#if profile.loaded}
				<h1>{shownName}</h1>
			{:else}
				<Skeleton shape="line" width="180px" height="28px" />
			{/if}
			<p class="role"><Icon name="shield" size={16} />{roleWord}</p>
		</div>
		<div class="head-actions">
			<Button size="sm" variant="secondary" icon="pencil" href={editHref}>{t('profile.edit.button')}</Button>
			{#if !session.kid}
				<IconButton icon="share" label={t('profile.other.share')} size="lg" variant="tinted" onclick={share} />
			{/if}
			<IconButton icon="bell" label={t('profile.button.alerts')} size="lg" variant="tinted" onclick={() => (alertsPanel.open = true)} />
			<IconButton icon="settings" label={t('profile.button.settings')} size="lg" variant="tinted" href={settingsHref} />
		</div>
	</header>

	<!-- Phase 011: the four places that left the phone tab bar, right under the header. -->
	{#if !MenuVariant}
		<ProfileShortcuts />
	{/if}

	<div class="cards">
		{#if level && !levelOff}
			<ProfileLevelCard {level} href={to('/profile/badges')} />
		{:else if !levelFailed && !levelOff}
			<div class="card" aria-hidden="true"><Skeleton shape="block" height="76px" /></div>
		{/if}
		<section class="card totals" aria-label={t('profile.totals.title')}>
			<h2>{t('profile.totals.title')}</h2>
			{#if totals}
				<ul class="tiles">
					<li><b>{totals.episodes.toLocaleString()}</b><span>{t('profile.stats.episodes')}</span></li>
					<li><b>{totals.movies.toLocaleString()}</b><span>{t('profile.stats.movies')}</span></li>
					<li><b>{totalTimeWords(totals.minutes)}</b><span>{t('profile.stats.time')} <em>{t('profile.stats.estimate')}</em></span></li>
				</ul>
			{:else if totalsFailed}
				<LoadError hasData={false} message={t('profile.loadFailed')} onretry={loadTotals} />
			{:else}
				<ul class="tiles" aria-hidden="true">
					<li><Skeleton shape="line" width="64px" height="24px" /><Skeleton shape="line" width="48px" /></li>
					<li><Skeleton shape="line" width="64px" height="24px" /><Skeleton shape="line" width="48px" /></li>
					<li><Skeleton shape="line" width="80px" height="24px" /><Skeleton shape="line" width="64px" /></li>
				</ul>
			{/if}
		</section>

		{#if profileDownload.loaded || profileDownload.row}
			<a class="card download" href={to('/downloads')}>
				{#if profileDownload.row}
					{@const row = profileDownload.row}
					<span class="dl-text">
						<span class="dl-title">{t('profile.download.title')}</span>
						<span class="dl-name">{row.title}{downloadSeason ? ` · ${t('profile.download.season', { season: downloadSeason })}` : ''}</span>
						<ProgressBar value={Math.round((row.progress ?? 0) * 100)} label={row.title} size="sm" showValue />
					</span>
					<Icon name="chevronRight" size={18} />
				{:else}
					<span class="dl-text"><span class="dl-title">{t('profile.download.none')}</span></span>
					<Icon name="chevronRight" size={18} />
				{/if}
			</a>
		{:else}
			<div class="card download" aria-hidden="true"><Skeleton shape="block" height="72px" /></div>
		{/if}
	</div>

	{#if empty}
		<EmptyState icon={empty.icon} title={empty.title} text={empty.text} />
	{/if}

	{#if still}
		<a class="still" href={to('/profile/ratings')}>
			<span>{t('profile.still.link')}</span>
			{#if still.complete}<b>{t('profile.still.count', { count: still.total })}</b>{/if}
			<Icon name="chevronRight" size={16} />
		</a>
	{/if}

	<!-- On a wide screen the shows stand in a right column beside the shelves. -->
	<div class="columns">
		<div class="shelves">
			<ProfileFavourites variant="shelf" kind="show" />
			<ProfileFavourites variant="shelf" kind="movie" />
		</div>
		<ProfileShows />
	</div>

	<p class="note">{t('profile.note.private')}</p>

	<!-- Phase 011: every entry of the old phone More sheet, below the profile sections. Phone width only. -->
	{#if MenuVariant}
		<div class="phone-only"><MenuVariant {...menuProps} /></div>
	{:else}
		<ProfileManage />
	{/if}
</div>

<style>
	.profile-view { display: flex; flex-direction: column; gap: var(--s-4); max-width: 1100px; padding-bottom: var(--s-8); }
	/* A variant of the profile menu shows on phones only, like the parts it replaces. */
	.phone-only { display: none; }
	@media (max-width: 767px) {
		.phone-only { display: block; }
	}
	/* Full bleed like the shelf rows, so scrolled content never peeks beside the bar. */
	.topbar { position: sticky; top: 0; z-index: 20; display: flex; align-items: center; gap: var(--s-2); margin-inline: calc(var(--gutter) * -1); padding: var(--s-2) var(--gutter); background: var(--bg); }
	.topbar-name { flex: 1; text-align: center; font: var(--t-subhead); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.head { position: relative; display: flex; flex-direction: column; gap: var(--s-3); }
	/* Phase 008: with a cover the header is a rounded card. The art stays strong and
	   the name stands white on the dark fade of the cover. */
	.head.has-cover { border-radius: var(--r-panel); overflow: hidden; padding: var(--s-4); gap: var(--s-4); }
	.head-bar, .who, .head-actions { position: relative; z-index: 1; }
	.head.has-cover .who h1, .head.has-cover .role { color: #fff; }
	.head-bar-end { display: flex; gap: var(--s-2); }
	.head-bar { display: flex; justify-content: space-between; }
	.who { display: flex; flex-direction: column; align-items: center; gap: var(--s-2); text-align: center; }
	.ring { display: grid; place-items: center; padding: 3px; border-radius: 50%; background: var(--accent); }
	.who h1 { font: var(--t-title1); letter-spacing: var(--t-title1-track); }
	.role { display: flex; align-items: center; gap: 6px; color: var(--text-muted); font: var(--t-callout); }
	.head-actions { display: none; }
	.cards { display: flex; flex-direction: column; gap: var(--s-3); }
	.cards > :global(a.level-card) { flex: 1; min-width: 0; }
	.card { border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); padding: var(--s-4); }
	/* The global .card + .card rule of app.css adds a top margin, which would drop the second card below the first in the row. */
	.cards .card { margin-top: 0; }
	.totals h2 { font: var(--t-headline); font-size: 17px; margin-bottom: var(--s-3); }
	.tiles { display: flex; gap: var(--s-4); list-style: none; padding: 0; margin: 0; }
	.tiles li { flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: center; text-align: center; }
	.tiles b { font: var(--t-title2); font-variant-numeric: tabular-nums; white-space: nowrap; }
	@media (max-width: 767px) {
		.tiles b { font-size: var(--text-xl); }
	}
	.tiles span { color: var(--text-muted); font: var(--t-footnote); }
	.tiles em { font-style: normal; opacity: 0.7; }
	.download { display: flex; align-items: center; gap: var(--s-3); color: var(--text); text-decoration: none; }
	.dl-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
	.dl-title { color: var(--text-muted); font: var(--t-footnote); }
	.dl-name { font: var(--t-subhead); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.still { display: flex; align-items: center; gap: var(--s-2); padding: var(--s-3) var(--s-4); border-radius: var(--r-btn); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); color: var(--text); text-decoration: none; font: var(--t-callout); }
	.still b { margin-left: auto; font-variant-numeric: tabular-nums; }
	.columns { display: flex; flex-direction: column; gap: var(--s-4); }
	.shelves { display: flex; flex-direction: column; gap: var(--s-4); min-width: 0; }
	.note { color: var(--text-muted); font: var(--t-footnote); text-align: center; max-width: 46ch; margin: 0 auto; }

	@media (min-width: 1024px) {
		.columns { flex-direction: row; align-items: flex-start; }
		.shelves { flex: 1; }
		/* When the section draws nothing, no column stands open beside the shelves. */
		.columns > :global(.shows) { width: 380px; flex: none; }
		/* In the column the shelf row stops at the column edge. Its full-bleed
		   margin would slide under the shows card beside it. */
		.shelves :global(.ui-shelf .row) { margin-inline: 0; padding-inline: 0; scroll-padding-inline: 0; }
	}

	@media (min-width: 768px) {
		.topbar { display: none; }
		.head { flex-direction: row; align-items: center; gap: var(--s-4); }
		/* With a cover the header is a wide banner, its content on the dark fade at the bottom. */
		.head.has-cover { min-height: 220px; align-items: flex-end; padding: var(--s-5); }
		.head-bar { display: none; }
		.who { flex-direction: row; text-align: start; flex: 1; }
		.head-actions { display: flex; gap: var(--s-2); }
		/* One row of equal height: the level card, the totals and the download. */
		.cards { flex-direction: row; align-items: stretch; }
		.card { flex: 1; }
		.note { text-align: start; margin: 0; }
	}
</style>
