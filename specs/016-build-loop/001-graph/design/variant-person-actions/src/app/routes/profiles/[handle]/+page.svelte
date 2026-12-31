<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import PageLoader from '#lib/ui/PageLoader.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Now from '#lib/variants/person-actions/Now.svelte';
	import A from '#lib/variants/person-actions/A.svelte';
	import B from '#lib/variants/person-actions/B.svelte';
	import C from '#lib/variants/person-actions/C.svelte';
	import D from '#lib/variants/person-actions/D.svelte';
	import E from '#lib/variants/person-actions/E.svelte';
	import type { Person } from '#lib/variants/person-actions/types.ts';
	import { api, ApiError } from '#lib/core/api.ts';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { to } from '#lib/core/paths.ts';

	type ProfileData = {
		user_id: number;
		handle: string;
		display_name: string;
		avatar_url: string;
		cover?: { kind: string; tmdb_id: number; backdrop: string };
		bio: string;
		approve_followers: boolean;
		follow_state: 'none' | 'pending' | 'approved' | 'declined';
		followers: number;
		following: number;
		visible_parts: string[];
		totals?: { episodes: number; movies: number; hours: number };
		watched?: {
			recent: { kind: string; tmdb_id: number; title: string; day: string; poster: string; on_server: boolean; season?: number; episode?: number }[];
			watching: { tmdb_id: number; title: string; poster: string; season: number; episode: number; watched: number; aired: number }[];
		};
		favourites?: { kind: string; tmdb_id: number; name: string; year: number; poster: string; on_server: boolean }[];
		lists?: { list_id: number; name: string; kind: string; audience: string; count: number; posters: string[] }[];
		in_common: { watched_both: number; favourites_both: number; titles: { kind: string; tmdb_id: number; title: string; year: number; poster: string }[] };
	};

	const handle = $derived(page.params.handle ?? '');
	let loading = $state(true);
	let error = $state(false);
	let notFound = $state(false);
	let data = $state<ProfileData | null>(null);

	async function load() {
		loading = true;
		error = false;
		notFound = false;
		try {
			data = await api.get<ProfileData>(`/profiles/${encodeURIComponent(handle)}`);
		} catch (e) {
			if (e instanceof ApiError && e.status === 404) notFound = true;
			else error = true;
		} finally {
			loading = false;
		}
	}

	onMount(() => {
		void load();
	});

	const name = $derived(data?.display_name || data?.handle || '');
	const hasPart = (p: string) => data?.visible_parts.includes(p) ?? false;

	// A design variant of the person actions, chosen by ?variant=A to E. Empty
	// draws the present form. C and E take a full-width row under the counts,
	// the others sit beside the name as the present form does.
	const variant = $derived(page.url.searchParams.get('variant') ?? '');
	const Comp = $derived(variant === 'A' ? A : variant === 'B' ? B : variant === 'C' ? C : variant === 'D' ? D : variant === 'E' ? E : Now);
	const wide = $derived(variant === 'C' || variant === 'E');
	const person = $derived<Person>({ user_id: data?.user_id ?? 0, display_name: name, handle: data?.handle ?? handle, avatar_url: data?.avatar_url || null });
</script>

<svelte:head><title>{name ? `${name} (@${handle})` : `@${handle}`} · HolyArrs</title></svelte:head>

{#if loading}
	<PageLoader />
{:else if error}
	<LoadError hasData={false} onretry={load} />
{:else if notFound}
	<EmptyState
		icon="user"
		title={t('profiles.profile.notFound')}
		text={t('profiles.profile.notFoundDesc')}
		page
		action={{ label: t('profiles.profile.back'), icon: 'back', onclick: () => history.back() }}
	/>
{:else if data}
	<div class="profile-page">
		<!-- Header with cover -->
		<header class="profile-header">
			{#if data.cover}
				<div class="cover" style={`background-image: url(${data.cover.backdrop})`}></div>
			{:else}
				<div class="cover plain"></div>
			{/if}
			<div class="header-body">
				<Avatar name={name} src={data.avatar_url || null} size={88} label={name} />
				<div class="header-text">
					<h1>{name}</h1>
					<span class="handle">@{data.handle}</span>
					{#if data.bio}<p class="bio">{data.bio}</p>{/if}
				</div>
				{#if !wide}
					<div class="header-actions">
						<Comp {person} state={data.follow_state} place="header" />
					</div>
				{/if}
			</div>
			<div class="header-counts">
				<span>{t('profiles.follow.followersCount', { n: data.followers })}</span>
				<span>{t('profiles.follow.followingCount', { n: data.following })}</span>
			</div>
			{#if wide}
				<div class="header-wide">
					<Comp {person} state={data.follow_state} place="header" />
				</div>
			{/if}
		</header>

		<!-- In common with you -->
		<section class="in-common">
			<div class="section-head">
				<h2>{t('profiles.profile.inCommon')}</h2>
				<span class="local-label"><Icon name="shield" size={14} />{t('profiles.profile.comparedOnServer')}</span>
			</div>
			<div class="common-counts">
				<span>{t('profiles.profile.watchedBoth', { n: data.in_common.watched_both })}</span>
				<span>{t('profiles.profile.favouritesBoth', { n: data.in_common.favourites_both })}</span>
			</div>
			{#if data.in_common.titles.length > 0}
				<div class="common-posters">
					{#each data.in_common.titles.slice(0, 5) as title (title.tmdb_id)}
						<img src={title.poster} alt={title.title} />
					{/each}
				</div>
				{#if data.in_common.titles.length > 5}
					<Button variant="plain" size="sm">{t('profiles.profile.viewAll', { n: data.in_common.titles.length })}</Button>
				{/if}
			{/if}
		</section>

		<!-- Watching now -->
		{#if hasPart('watched') && data.watched && data.watched.watching.length > 0}
			<section class="profile-section">
				<h2>{t('profiles.profile.watchingNow')}</h2>
				<div class="watching-grid">
					{#each data.watched.watching as w (w.tmdb_id)}
						<a class="watching-card" href={to(`/title/show/${w.tmdb_id}`)}>
							<img src={w.poster} alt={w.title} />
							<div class="watching-info">
								<b>{w.title}</b>
								<span>{t('profiles.profile.seasonEpisode', { s: w.season, e: w.episode, t: w.aired })}</span>
								<div class="progress"><div class="bar" style={`width: ${Math.round((w.watched / w.aired) * 100)}%`}></div></div>
							</div>
						</a>
					{/each}
				</div>
			</section>
		{/if}

		<!-- Recently watched -->
		{#if hasPart('watched') && data.watched && data.watched.recent.length > 0}
			<section class="profile-section">
				<h2>{t('profiles.profile.recentlyWatched')}</h2>
				<div class="recent-list">
					{#each data.watched.recent as r (r.tmdb_id + r.day)}
						<a class="recent-row" href={to(`/title/${r.kind}/${r.tmdb_id}`)}>
							<img src={r.poster} alt={r.title} />
							<div class="recent-info">
								<b>{r.title}</b>
								{#if r.season}<span>{t('profiles.profile.seasonEpisode', { s: r.season, e: r.episode, t: '' }).replace(' of ', '')}</span>{/if}
								<span class="day">{r.day}</span>
							</div>
							{#if !r.on_server}<span class="off-server">{t('profiles.profile.notOnServer')}</span>{/if}
						</a>
					{/each}
				</div>
			</section>
		{/if}

		<!-- Favourites -->
		{#if hasPart('favourites') && data.favourites && data.favourites.length > 0}
			<section class="profile-section">
				<h2>{t('profiles.profile.favourites')}</h2>
				<div class="poster-grid">
					{#each data.favourites as f (f.tmdb_id)}
						<a class="poster-cell" href={to(`/title/${f.kind}/${f.tmdb_id}`)}>
							<img src={f.poster} alt={f.name} />
							<span>{f.name}</span>
						</a>
					{/each}
				</div>
			</section>
		{/if}

		<!-- Public lists -->
		{#if hasPart('lists') && data.lists && data.lists.length > 0}
			<section class="profile-section">
				<h2>{t('profiles.profile.publicLists')}</h2>
				<div class="lists-grid">
					{#each data.lists as list (list.list_id)}
						<div class="list-card">
							<div class="list-posters">
								{#each list.posters.slice(0, 3) as p, i (i)}
									<img src={p} alt="" />
								{/each}
							</div>
							<b>{list.name}</b>
							<span class="hint">{t('profiles.profile.listCount', { n: list.count })}</span>
						</div>
					{/each}
				</div>
			</section>
		{/if}

		<!-- Totals -->
		{#if hasPart('totals') && data.totals}
			<section class="profile-section">
				<h2>{t('profiles.profile.totals')}</h2>
				<div class="totals-row">
					<span>{t('profiles.profile.episodes', { n: data.totals.episodes })}</span>
					<span>{t('profiles.profile.movies', { n: data.totals.movies })}</span>
					<span>{t('profiles.profile.hours', { n: data.totals.hours })}</span>
				</div>
			</section>
		{/if}
	</div>
{/if}

<style>
	.profile-page { max-width: 960px; margin: 0 auto; padding: 0 20px 48px; }
	.profile-header { margin-bottom: 24px; }
	.cover { height: 200px; border-radius: var(--r-panel); background-size: cover; background-position: center; background-color: var(--surface-2); }
	.cover.plain { background: linear-gradient(135deg, var(--surface-2), var(--surface-1)); }
	.header-body { display: flex; gap: 20px; align-items: flex-start; margin-top: -44px; padding: 0 24px; position: relative; }
	.header-body :global(.ui-avatar) { border: 3px solid var(--bg); box-shadow: 0 2px 8px rgb(0 0 0 / 15%); }
	.header-text { padding-top: 52px; min-width: 0; }
	.header-actions { margin-left: auto; display: flex; gap: 10px; align-items: center; padding-top: 52px; flex: none; }
	.header-counts { display: flex; gap: 20px; padding: 14px 24px 0; font: var(--t-callout); color: var(--text-muted); }
	.header-wide { padding: var(--s-2) var(--s-6) 0; }
	.header-text h1 { font: var(--t-title1); }
	.handle { color: var(--text-muted); font: var(--t-body); }
	.bio { margin-top: 6px; color: var(--text-muted); font: var(--t-callout); max-width: 52ch; }
	.in-common { background: var(--surface-1); border-radius: var(--r-panel); box-shadow: 0 0 0 1px var(--line); padding: 20px; margin-bottom: 20px; }
	.section-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
	.section-head h2 { font: var(--t-title3); }
	.local-label { display: flex; align-items: center; gap: 6px; font: var(--t-footnote); color: var(--text-muted); }
	.common-counts { display: flex; gap: 16px; margin-top: 8px; font: var(--t-callout); color: var(--text-muted); }
	.common-posters { display: flex; gap: 8px; margin-top: 12px; }
	.common-posters img { flex: 1 1 0; min-width: 0; aspect-ratio: 2/3; object-fit: cover; border-radius: var(--r-sm); }
	.profile-section { margin-bottom: 24px; }
	.profile-section h2 { font: var(--t-title3); margin-bottom: 12px; }
	.watching-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px; }
	.watching-card { display: flex; gap: 12px; padding: 12px; border-radius: var(--r-panel); background: var(--surface-1); box-shadow: 0 0 0 1px var(--line); text-decoration: none; color: var(--text); }
	.watching-card img { width: 56px; height: 84px; object-fit: cover; border-radius: var(--r-sm); flex: none; }
	.watching-info { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
	.watching-info b { font: var(--t-callout); font-weight: 600; }
	.watching-info span { font: var(--t-footnote); color: var(--text-muted); }
	.progress { height: 4px; border-radius: 2px; background: var(--surface-2); margin-top: 4px; overflow: hidden; }
	.progress .bar { height: 100%; background: var(--accent); border-radius: 2px; }
	.recent-list { display: flex; flex-direction: column; }
	.recent-row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--line); text-decoration: none; color: var(--text); }
	.recent-row:last-child { border-bottom: none; }
	.recent-row img { width: 40px; height: 60px; object-fit: cover; border-radius: var(--r-sm); flex: none; }
	.recent-info { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
	.recent-info b { font: var(--t-callout); font-weight: 600; }
	.recent-info span { font: var(--t-footnote); color: var(--text-muted); }
	.recent-info .day { color: var(--text-muted); }
	.off-server { font: var(--t-footnote); color: var(--text-muted); flex: none; }
	.poster-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 12px; }
	.poster-cell { display: flex; flex-direction: column; gap: 6px; text-decoration: none; color: var(--text); }
	.poster-cell img { width: 100%; aspect-ratio: 2/3; object-fit: cover; border-radius: var(--r-card); }
	.poster-cell span { font: var(--t-footnote); color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.lists-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
	.list-card { display: flex; flex-direction: column; gap: 6px; padding: 14px; border-radius: var(--r-panel); background: var(--surface-1); box-shadow: 0 0 0 1px var(--line); }
	.list-posters { display: flex; gap: 4px; margin-bottom: 4px; }
	.list-posters img { width: 40px; height: 60px; object-fit: cover; border-radius: var(--r-sm); }
	.list-card b { font: var(--t-callout); font-weight: 600; }
	.list-card .hint { font: var(--t-footnote); color: var(--text-muted); }
	.totals-row { display: flex; gap: 24px; font: var(--t-callout); color: var(--text-muted); }
	@media (max-width: 767px) {
		.profile-page { padding: 0 14px 96px; }
		.cover { height: 140px; }
		.header-body { flex-direction: column; align-items: center; text-align: center; margin-top: -44px; padding: 0 16px; }
		.header-text { padding-top: 8px; }
		.header-actions { margin-left: 0; padding-top: 14px; }
		.header-counts { justify-content: center; padding: 12px 16px 0; }
		.header-wide { padding-inline: var(--s-4); }
		.watching-grid { grid-template-columns: 1fr; }
		.poster-grid { grid-template-columns: repeat(3, 1fr); }
		.lists-grid { grid-template-columns: 1fr; }
	}
</style>
