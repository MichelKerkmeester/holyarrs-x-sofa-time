<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import { api } from '#lib/core/api.ts';
	import { to } from '#lib/core/paths.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { DownloadRow } from '#lib/core/types.ts';
	import type { ProfileSource } from '../../routes/profile/source.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { loadProfileTotals, totalTimeWords, type ProfileTotals } from './profile-totals.ts';
	import { loadLevel, rankName, type LevelAnswer } from './profile-level.ts';
	import { loadMyShows, type MyShow } from './profile-shows.ts';
	import { favouriteCard, type Favourite } from './profile-favourites.ts';
	import { loadMyProfileSettings } from './profile-settings.ts';
	import Portrait from './Portrait.svelte';
	import ListRail from './ListRail.svelte';
	import Titles from './Titles.svelte';

	let { data, settings, canManage, download, links, openAccount, openServer }: {
		data: ReturnType<ProfileSource>;
		settings?: string;
		canManage: boolean;
		download?: DownloadRow;
		links: Snippet<[number]>;
		openAccount: () => void;
		openServer: () => void;
	} = $props();

	let cover = $state<string | null>(null);
	let totals = $state<ProfileTotals>();
	let level = $state<LevelAnswer>();
	let shows = $state<MyShow[]>([]);
	let saved = $state<Favourite[]>();
	let ratings = $state(0);
	const fresh = $derived(totals?.enabled && totals.linked && !totals.movies && !totals.episodes);
	const attention = $derived(data.tabReasons.length > 0);

	onMount(() => {
		// Independent reads keep the shelves usable when a service is unavailable.
		void Promise.allSettled([
			loadProfileTotals().then(r => totals = r),
			loadLevel().then(r => level = r),
			loadMyProfileSettings().then(r => cover = r.cover_url),
			loadMyShows().then(r => shows = r.enabled && r.linked ? r.shows : []),
			api.get<{ favourites: Favourite[] }>('/my/favourites').then(r => saved = r.favourites),
			api.get<{ enabled: boolean; linked: boolean; total: number }>('/my/ratings/still?limit=1')
				.then(r => ratings = r.enabled && r.linked ? r.total : 0)
		]);
	});
</script>

{#snippet numbers()}
	{#if totals?.enabled && totals.linked && !fresh}
		<dl aria-label={t('profile.totals.title')}>
			<div><dt>{t('profile.stats.episodes')}</dt><dd>{totals.episodes.toLocaleString()}</dd></div>
			<div><dt>{t('profile.stats.movies')}</dt><dd>{totals.movies.toLocaleString()}</dd></div>
			<div><dt>{t('profile.stats.time')}</dt><dd>{totalTimeWords(totals.minutes)}</dd></div>
		</dl>
	{/if}
{/snippet}

{#snippet badges()}
	{#if level && level.enabled !== false}
		<a class="level" href={to('/profile/badges')}>
			<span class="award"><Icon name="trophy" size={22} /></span>
			<span class="rank">
				<strong>{t('profile.level.short', { n: level.level, name: rankName(level.rank) })}</strong>
				<ProgressBar tone="neutral" size="sm" label={t('profile.level.title')} value={level.percent} />
			</span>
			<span>{level.earned === 1 ? t('profile.phone.badge') : t('profile.phone.badges', { n: level.earned })}</span>
			<Icon name="chevronRight" size={15} />
		</a>
	{/if}
{/snippet}

{#snippet favourites(kind: 'movie' | 'show')}
	<Titles title={t(kind === 'movie' ? 'profile.favourites.shelfMovies' : 'profile.favourites.shelfShows')}
		items={(saved ?? []).filter(f => f.kind === kind).map(favouriteCard)} />
{/snippet}

<div class="person">
	<Portrait {cover} {data} {settings} {openAccount} {openServer} {attention} {canManage} />
	<div class="body">
		{#if fresh}
			<section class="welcome">
				<div class="invitation" aria-hidden="true">
					<span><Icon name="heart" size={24} /></span>
					<span><Icon name="play" size={31} /></span>
					<span><Icon name="star" size={24} /></span>
				</div>
				<h2>{t('profile.empty.noneTitle')}</h2>
				<p>{!saved?.length ? t('profile.phone.fresh') : t('profile.empty.noneText')}</p>
				<Button href={to('/library')} icon="library">{t('profile.favourites.emptyLibrary')}</Button>
			</section>
		{/if}
		{@render numbers()}
		{@render badges()}
		{#if canManage && download}
			<a class="running" href={data.link('/downloads')}>
				<small>{t('profile.download.title')}</small>
				<strong>{download.title || download.name}</strong>
				<ProgressBar tone="neutral" size="sm" label={t('profile.download.title')} value={download.progress * 100} showValue />
			</a>
		{/if}
		{@render links(ratings)}
		{#if data.lists}<ListRail />{/if}
		<Titles title={t('profile.shows.title')} {shows} />
		{@render favourites('show')}
		{@render favourites('movie')}
		{#if saved?.length === 0 && !fresh}
			<section><h2>{t('profile.favourites.emptyTitle')}</h2><p>{t('profile.favourites.emptyText')}</p></section>
		{/if}
	</div>
</div>

<style>
	.person { color: var(--text); overflow-wrap: anywhere; }
	.body { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.25rem; padding-block: 1.25rem 2rem; }
	a { color: inherit; text-decoration: none; text-align: start; }
	dl { display: grid; grid-template-columns: 1fr 1fr 1.25fr; text-align: center; font-variant-numeric: tabular-nums; }
	dl div { display: flex; flex-direction: column-reverse; gap: .25rem; justify-content: end; }
	dl div + div { border-inline-start: 1px solid var(--line); }
	dt, .level { color: var(--text-muted); font: var(--t-footnote); }
	dd { margin: 0; font: var(--t-title2); letter-spacing: -.025em; }
	.level { display: flex; align-items: center; gap: .75rem; min-height: 3.25rem; }
	.level { padding: .875rem; border-radius: var(--r-card); background: var(--surface-1); }
	.award { flex: none; display: grid; place-items: center; color: var(--text); }
	.rank { display: grid; min-width: 0; flex: 1; gap: .45rem; }
	strong { font: var(--t-headline); color: var(--text); flex: 1; }
	.rank strong { font: var(--t-subhead); font-weight: 650; }
	h2 { font: var(--t-title2); margin-block-end: .625rem; }
	p { color: var(--text-muted); font: var(--t-callout); margin: 0 auto 1rem; max-width: 20rem; }
	.welcome { padding-block: .875rem; text-align: center; }
	.invitation { display: flex; justify-content: center; align-items: center; padding-bottom: 1.5rem; }
	.invitation span { width: 3rem; height: 4rem; display: grid; place-items: center; border: 1px solid var(--line); background: var(--surface-1); border-radius: var(--r-card); rotate: -16deg; }
	.invitation span:last-child { rotate: 16deg; }
	.invitation span:nth-child(2) { z-index: 1; background: var(--text); color: var(--bg); rotate: 0deg; scale: 1.15; translate: 0 -.375rem; }
	.welcome :global(.ui-btn) { min-height: 2.75rem; white-space: normal; }
	.running { display: grid; gap: .375rem; min-height: 2.75rem; }
	.running small { color: var(--text-muted); font: var(--t-footnote); }
</style>
