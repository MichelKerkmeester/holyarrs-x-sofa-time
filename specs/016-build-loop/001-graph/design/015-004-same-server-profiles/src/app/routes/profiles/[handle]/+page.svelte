<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import LoadError from '#lib/ui/LoadError.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import { api, ApiError } from '#lib/core/api.ts';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { to } from '#lib/core/paths.ts';

	type ProfileData = {
		handle: string;
		display_name: string;
		avatar_url: string;
		cover?: { kind: string; tmdb_id: number; backdrop: string };
		bio: string;
		approve_followers: boolean;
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
</script>

<svelte:head><title>{name ? `${name} (@${handle})` : `@${handle}`} · HolyArrs</title></svelte:head>

{#if loading}
	<div class="profile-page">
		<div class="sk-cover"><Skeleton width="100%" height="100%" /></div>
		<div class="sk-header">
			<Skeleton width="88px" height="88px" />
			<div class="sk-header-text">
				<Skeleton width="180px" height="28px" />
				<Skeleton width="120px" height="18px" />
			</div>
		</div>
		<div class="sk-card"><Skeleton width="100%" height="140px" /></div>
		<div class="sk-card"><Skeleton width="100%" height="200px" /></div>
	</div>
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
			</div>
		</header>

		<!-- In common with you -->
		<section class="in-common">
			<div class="section-head">
				<h2>{t('profiles.profile.inCommon')}</h2>
				<span class="local-label"><Icon name="shield" size={14} />{t('profiles.profile.comparedOnServer')}</span>
			</div>
			{#if data.in_common.watched_both > 0 || data.in_common.favourites_both > 0 || data.in_common.titles.length > 0}
				<div class="common-counts">
					{#if data.in_common.watched_both > 0}<span>{t('profiles.profile.watchedBoth', { n: data.in_common.watched_both })}</span>{/if}
					{#if data.in_common.favourites_both > 0}<span>{t('profiles.profile.favouritesBoth', { n: data.in_common.favourites_both })}</span>{/if}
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
			{:else}
				<p class="nothing-more">{t('profiles.profile.nothingMore')}</p>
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
	.sk-cover { height: 200px; border-radius: var(--r-panel); overflow: hidden; }
	.sk-header { display: flex; gap: 20px; align-items: flex-start; margin-top: -44px; padding: 0 24px; position: relative; }
	.sk-header-text { display: flex; flex-direction: column; gap: 8px; padding-top: 52px; }
	.sk-card { margin-top: 20px; border-radius: var(--r-panel); overflow: hidden; }
	.profile-header { margin-bottom: 24px; }
	.cover { height: 200px; border-radius: var(--r-panel); background-size: cover; background-position: center; background-color: var(--surface-2); }
	.cover.plain { background: linear-gradient(135deg, var(--surface-2), var(--surface-1)); }
	.header-body { display: flex; gap: 20px; align-items: flex-start; margin-top: -44px; padding: 0 24px; position: relative; }
	.header-body :global(.ui-avatar) { border: 3px solid var(--bg); box-shadow: 0 2px 8px rgb(0 0 0 / 15%); }
	.header-text { padding-top: 52px; min-width: 0; }
	.header-text h1 { font: var(--t-title1); }
	.handle { color: var(--text-muted); font: var(--t-body); }
	.bio { margin-top: 6px; color: var(--text-muted); font: var(--t-callout); max-width: 52ch; }
	.in-common { background: var(--surface-1); border-radius: var(--r-panel); box-shadow: 0 0 0 1px var(--line); padding: 16px 20px 20px; margin-bottom: 20px; }
	.section-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
	.section-head h2 { font: var(--t-title3); }
	.local-label { display: flex; align-items: center; gap: 6px; font: var(--t-footnote); color: var(--text-muted); }
	.common-counts { display: flex; gap: 16px; margin-top: 8px; font: var(--t-callout); color: var(--text-muted); }
	.common-posters { display: flex; gap: 8px; margin-top: 12px; }
	.common-posters img { flex: 1 1 0; min-width: 0; aspect-ratio: 2/3; object-fit: cover; border-radius: var(--r-sm); }
	.nothing-more { margin-top: 8px; font: var(--t-callout); color: var(--text-muted); }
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
		.sk-cover { height: 140px; }
		.sk-header { flex-direction: column; align-items: center; text-align: center; padding: 0 16px; }
		.sk-header-text { padding-top: 8px; align-items: center; }
		.cover { height: 140px; }
		.header-body { flex-direction: column; align-items: center; text-align: center; margin-top: -44px; padding: 0 16px; }
		.header-text { padding-top: 8px; }
		.watching-grid { grid-template-columns: 1fr; }
		.poster-grid { grid-template-columns: repeat(3, 1fr); }
		.lists-grid { grid-template-columns: 1fr; }
	}
</style>
