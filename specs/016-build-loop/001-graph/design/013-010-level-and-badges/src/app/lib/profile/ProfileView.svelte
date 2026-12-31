<script lang="ts">
	// The signed-in person's own profile: name, picture, role, totals, the current download and the empty states.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { session } from '#lib/core/session.svelte.ts';
	import { profile } from '#lib/accounts/index.ts';
	import { personName } from '#lib/core/plain.ts';
	import { to } from '#lib/core/paths.ts';
	import { alertsPanel, toasts } from '#lib/core/toasts.svelte.ts';
	import { pollVisible } from '#lib/core/loader.ts';
	import { api } from '#lib/core/api.ts';
	import { copyText } from '#lib/ui/clipboard.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import { onMount } from 'svelte';
	import { loadProfileTotals, totalTimeWords, type ProfileTotals } from './profile-totals.ts';
	import { profileDownload, refreshProfileDownload } from './profile-download.svelte.ts';
	import { loadProfileSettings } from './profile-settings.ts';
	import { loadLevel, type LevelAnswer } from './profile-level.ts';
	import ProfileLevelCard from './ProfileLevelCard.svelte';
	import ProfileFavourites from './ProfileFavourites.svelte';
	import ProfileShows from './ProfileShows.svelte';

	let totals = $state<ProfileTotals | null>(null);
	let totalsFailed = $state(false);
	let still = $state<{ total: number; complete: boolean } | null>(null);
	let coverUrl = $state<string | null>(null);
	let scrolled = $state(false);
	let headEl = $state<HTMLElement>();
	// The level card reads on its own and never holds back the page.
	let level = $state<LevelAnswer | null>(null);
	let levelTried = $state(false);

	const shownName = $derived(profile.displayName.trim() || personName(session.s.name, t('frame.layout.you')));
	const roleWord = $derived(
		({ owner: t('profile.role.owner'), admin: t('profile.role.admin'), member: t('profile.role.member') })[session.s.role] ?? t('profile.role.member')
	);
	const settingsHref = $derived(session.can('settings') || session.can('users') ? to('/settings') : to('/account'));
	// On a phone the gear opens Edit profile; Settings stays reachable through Manage.
	const gearHref = $derived(to('/profile/edit'));
	const kid = $derived(session.kid);

	// Share the address of the own profile page, else copy it and say so.
	async function share() {
		const url = `${location.origin}${to(`/profile/${session.s.id}`)}`;
		if (navigator.share) {
			try {
				await navigator.share({ url });
			} catch {
				// A closed share sheet says nothing.
			}
			return;
		}
		if (await copyText(url)) toasts.push(t('profile.other.linkCopied'), 'ok');
		else toasts.push(url, 'info');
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

	async function loadCover() {
		try {
			const s = await loadProfileSettings();
			coverUrl = s.cover_url;
		} catch {
			coverUrl = null;
		}
	}

	// A failed level read draws no card on this page.
	async function loadLevelCard() {
		try {
			level = await loadLevel();
		} catch {
			level = null;
		} finally {
			levelTried = true;
		}
	}

	onMount(() => {
		void loadTotals();
		void loadStill();
		void loadCover();
		void loadLevelCard();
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
			{#if !kid}<IconButton icon="share" label={t('profile.other.share')} onclick={share} />{/if}
			<IconButton icon="settings" label={t('profile.edit.title')} href={gearHref} />
		</div>
	{/if}

	<header class="head" class:has-cover={!!coverUrl} bind:this={headEl}>
		{#if coverUrl}
			<div class="cover" aria-hidden="true"><img src={coverUrl} alt="" decoding="async" /><div class="scrim"></div></div>
		{/if}
		<div class="head-bar">
			<IconButton icon="bell" label={t('profile.button.alerts')} size="lg" variant="tinted" onclick={() => (alertsPanel.open = true)} />
			<span class="head-bar-end">
				{#if !kid}<IconButton icon="share" label={t('profile.other.share')} size="lg" variant="tinted" onclick={share} />{/if}
				<IconButton icon="settings" label={t('profile.edit.title')} size="lg" variant="tinted" href={gearHref} />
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
			<Button variant="secondary" icon="pencil" href={to('/profile/edit')}>{t('profile.edit.button')}</Button>
			{#if !kid}<IconButton icon="share" label={t('profile.other.share')} size="lg" variant="tinted" onclick={share} />{/if}
			<IconButton icon="bell" label={t('profile.button.alerts')} size="lg" variant="tinted" onclick={() => (alertsPanel.open = true)} />
			<IconButton icon="settings" label={t('profile.button.settings')} size="lg" variant="tinted" href={settingsHref} />
		</div>
	</header>

	<div class="cards">
		{#if level}
			<ProfileLevelCard {level} href={to('/profile/badges')} />
		{:else if !levelTried}
			<div class="card level-skeleton" aria-hidden="true">
				<Skeleton shape="line" width="180px" height="22px" />
				<Skeleton shape="block" height="6px" />
				<Skeleton shape="line" width="140px" />
			</div>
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
</div>

<style>
	.profile-view { display: flex; flex-direction: column; gap: var(--s-4); max-width: 1100px; padding-bottom: var(--s-8); }
	/* Full bleed like the shelf rows, so scrolled content never peeks beside the bar. */
	.topbar { position: sticky; top: 0; z-index: 20; display: flex; align-items: center; gap: var(--s-2); margin-inline: calc(var(--gutter) * -1); padding: var(--s-2) var(--gutter); background: var(--bg); }
	.topbar-name { flex: 1; text-align: center; font: var(--t-subhead); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.head { position: relative; display: flex; flex-direction: column; gap: var(--s-3); }
	/* The cover stands behind the header, a rounded card on a phone. */
	.head.has-cover { border-radius: var(--r-panel); overflow: hidden; padding: var(--s-4); gap: var(--s-4); }
	.cover { position: absolute; inset: 0; z-index: 0; }
	.cover img { width: 100%; height: 100%; object-fit: cover; display: block; }
	.scrim { position: absolute; inset: 0; background: linear-gradient(to top, rgb(0 0 0 / 72%) 0%, rgb(0 0 0 / 28%) 55%, rgb(0 0 0 / 18%) 100%); }
	.head.has-cover .head-bar, .head.has-cover .who, .head.has-cover .head-actions { position: relative; z-index: 1; }
	.head.has-cover .who h1, .head.has-cover .role { color: #fff; }
	.head-bar { display: flex; justify-content: space-between; align-items: center; }
	.head-bar-end { display: flex; gap: var(--s-2); }
	.who { display: flex; flex-direction: column; align-items: center; gap: var(--s-2); text-align: center; }
	.ring { display: grid; place-items: center; padding: 3px; border-radius: 50%; background: var(--accent); }
	.who h1 { font: var(--t-title1); letter-spacing: var(--t-title1-track); }
	.role { display: flex; align-items: center; gap: 6px; color: var(--text-muted); font: var(--t-callout); }
	.head-actions { display: none; }
	.cards { display: flex; flex-direction: column; gap: var(--s-3); }
	.card { border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); padding: var(--s-4); }
	/* The global .card + .card rule of app.css adds a top margin, which would drop the second card below the first in the row. */
	.cards .card { margin-top: 0; }
	.level-skeleton { display: flex; flex-direction: column; gap: var(--s-3); }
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
		.head.has-cover { min-height: 220px; align-items: flex-end; padding: var(--s-5); }
		.head-bar { display: none; }
		.who { flex-direction: row; text-align: start; flex: 1; }
		.head-actions { display: flex; gap: var(--s-2); align-items: center; }
		/* One row of equal height: every card stretches to the tallest, and the
		   level card keeps its rows packed at the top. */
		.cards { flex-direction: row; align-items: stretch; }
		.card { flex: 1; }
		/* The level card stands in the same row, with the same share of the width. */
		.cards > :global(.level-card) { flex: 1; align-content: start; }
		.note { text-align: start; margin: 0; }
	}
</style>
