<script lang="ts">
	// The parts another person sees: cover, picture, name, then only what the answer holds.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import PosterCard from '#lib/ui/PosterCard.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import Button from '#lib/ui/Button.svelte';
	import ProfileLists from './ProfileLists.svelte';
	import { rankName, rankSign } from './profile-level.ts';
	import type { OtherProfile } from './profile-other.ts';
	import type { PersonalList } from '#lib/requests/personal-lists.ts';

	let { profile, lists, own = false }: { profile: OtherProfile; lists: PersonalList[]; own?: boolean } = $props();

	const shows = $derived((profile.favourites ?? []).filter((f) => f.kind === 'show'));
	const movies = $derived((profile.favourites ?? []).filter((f) => f.kind === 'movie'));
	const hasFavourites = $derived(shows.length > 0 || movies.length > 0);
	const hasAny = $derived(hasFavourites || lists.length > 0 || !!profile.totals || !!profile.days?.length || !!profile.scores?.length);
	// Scores are cut to 12 with a Show all button.
	let showAllScores = $state(false);
	const shownScores = $derived(showAllScores ? (profile.scores ?? []) : (profile.scores ?? []).slice(0, 12));
	const scoreCount = $derived((profile.scores ?? []).length);
	// The totals are the other person's numbers, so the heading names them.
	const totalsTitle = $derived(t('profile.other.totalsTitle', { name: profile.name || t('profile.other.noName') }));

	// The link of a favourite: the Library title when there is one, else the lookup page.
	function favHref(f: { title_id?: number; kind: string; tmdb_id: string }): string | undefined {
		if (f.title_id) return to(`/library/${f.title_id}`);
		return to(`/title/${f.kind}/${f.tmdb_id}`);
	}
</script>

<div class="other">
	<header class="head" class:has-cover={!!profile.cover}>
		{#if profile.cover}
			<div class="cover" aria-hidden="true"><img src={profile.cover} alt="" decoding="async" /><div class="scrim"></div></div>
		{/if}
		<div class="who">
			<span class="ring"><Avatar name={profile.name} src={profile.avatar} size={96} /></span>
			<h1>{profile.name || t('profile.other.noName')}</h1>
		</div>
	</header>

	{#if !hasAny}
		<p class="nothing">{own ? t('profile.other.nothingOwn') : t('profile.other.nothing')}</p>
	{/if}

	{#if shows.length > 0}
		<section aria-label={t('profile.favourites.shelfShows')}>
			<h2>{t('profile.favourites.shelfShows')}</h2>
			<div class="grid">
				{#each shows as f (f.kind + f.tmdb_id)}
					<div class="cell">
						<PosterCard title={f.name} href={favHref(f)} image={f.poster} subtitle={f.year?.toString()} kind={f.kind} owned={f.on_server ? { state: 'available', label: t('profile.favourites.onServer') } : null} />
						<span class="mark">{f.on_server ? t('profile.favourites.onServer') : t('profile.favourites.notOnServer')}</span>
					</div>
				{/each}
			</div>
		</section>
	{/if}

	{#if movies.length > 0}
		<section aria-label={t('profile.favourites.shelfMovies')}>
			<h2>{t('profile.favourites.shelfMovies')}</h2>
			<div class="grid">
				{#each movies as f (f.kind + f.tmdb_id)}
					<div class="cell">
						<PosterCard title={f.name} href={favHref(f)} image={f.poster} subtitle={f.year?.toString()} kind={f.kind} owned={f.on_server ? { state: 'available', label: t('profile.favourites.onServer') } : null} />
						<span class="mark">{f.on_server ? t('profile.favourites.onServer') : t('profile.favourites.notOnServer')}</span>
					</div>
				{/each}
			</div>
		</section>
	{/if}

	<ProfileLists {lists} {own} />

	{#if profile.totals}
		<section class="totals" aria-label={totalsTitle}>
			<h2>{totalsTitle}</h2>
			<ul class="tiles">
				<li><b>{profile.totals.episodes.toLocaleString()}</b><span>{t('profile.stats.episodes')}</span></li>
				<li><b>{profile.totals.movies.toLocaleString()}</b><span>{t('profile.stats.movies')}</span></li>
				<li><b>{profile.totals.shows.toLocaleString()}</b><span>{t('profile.shows.title')}</span></li>
			</ul>
			{#if profile.level}
				<div class="level">
					<span class="level-sign" aria-hidden="true"><Icon name={rankSign(profile.level.rank)} size={13} /></span>
					<span>{t('profile.level.short', { n: profile.level.level, name: rankName(profile.level.rank) })}</span>
					<span class="level-bar">
						<ProgressBar
							value={profile.level.percent}
							label={profile.level.level >= 50 ? t('profile.level.top') : t('profile.level.toNext', { percent: profile.level.percent, next: profile.level.level + 1 })}
							size="sm"
						/>
					</span>
				</div>
			{/if}
		</section>
	{/if}

	{#if profile.days && profile.days.length > 0}
		<section class="days" aria-label={t('profile.other.daysTitle')}>
			<h2>{t('profile.other.daysTitle')}</h2>
			<div class="day-cells" aria-hidden="true">
				{#each Array(30) as _, i}
					{@const day = new Date(Date.UTC(2026, 11, 28 - 29 + i)).toISOString().slice(0, 10)}
					<span class="day-cell" class:on={profile.days.includes(day)}></span>
				{/each}
			</div>
			<p class="sr-only">{t('profile.other.daysCount', { n: profile.days.length })}</p>
		</section>
	{/if}

	{#if profile.scores && profile.scores.length > 0}
		<section class="scores" aria-label={t('profile.other.scores')}>
			<h2>{t('profile.other.scores')}</h2>
			<ul>
				{#each shownScores as s (s.kind + s.tmdb_id + s.season)}
					<li>
						<span class="score-name">{s.name}{s.season > 0 ? ` · ${t('profile.other.season', { n: s.season })}` : ''}</span>
						<span class="score-val">{t('profile.other.scoreVal', { score: s.score })}</span>
					</li>
				{/each}
			</ul>
			{#if scoreCount > 12 && !showAllScores}
				<Button variant="plain" size="sm" onclick={() => (showAllScores = true)}>{t('profile.other.showAll', { n: scoreCount })}</Button>
			{/if}
		</section>
	{/if}
</div>

<style>
	.other { display: flex; flex-direction: column; gap: var(--s-5); max-width: 1100px; padding-bottom: var(--s-8); }
	.head { position: relative; display: flex; flex-direction: column; gap: var(--s-3); }
	.head.has-cover { border-radius: var(--r-panel); overflow: hidden; padding: var(--s-5) var(--s-4) var(--s-4); min-height: 200px; justify-content: flex-end; }
	.cover { position: absolute; inset: 0; z-index: 0; }
	.cover img { width: 100%; height: 100%; object-fit: cover; display: block; }
	.scrim { position: absolute; inset: 0; background: linear-gradient(to top, rgb(0 0 0 / 72%) 0%, rgb(0 0 0 / 28%) 55%, rgb(0 0 0 / 18%) 100%); }
	.head.has-cover .who { position: relative; z-index: 1; }
	.head.has-cover h1 { color: #fff; }
	.who { display: flex; flex-direction: column; align-items: center; gap: var(--s-2); text-align: center; }
	.ring { display: grid; place-items: center; padding: 3px; border-radius: 50%; background: var(--accent); }
	.who h1 { font: var(--t-title1); letter-spacing: var(--t-title1-track); }
	h2 { font: var(--t-title2); letter-spacing: var(--t-title2-track); margin-bottom: var(--s-3); }
	section { display: flex; flex-direction: column; }
	.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--s-3); }
	.cell { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; }
	.mark { font: var(--t-footnote); color: var(--text-muted); }
	.nothing { color: var(--text-muted); font: var(--t-callout); text-align: center; padding: var(--s-6) 0; }
	.totals .tiles { display: flex; gap: var(--s-4); list-style: none; padding: var(--s-4); margin: 0; border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); }
	.totals .tiles li { flex: 1; display: flex; flex-direction: column; gap: 2px; align-items: center; text-align: center; }
	.totals .tiles b { font: var(--t-title2); font-variant-numeric: tabular-nums; }
	.totals .tiles span { color: var(--text-muted); font: var(--t-footnote); }
	.level { display: flex; align-items: center; gap: 6px; margin-top: var(--s-2); color: var(--text-muted); font: var(--t-callout); }
	.level-sign { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: var(--accent); color: var(--text-on-red); flex: none; }
	.level-bar { flex: 1; max-width: 140px; }
	.day-cells { display: grid; grid-template-columns: repeat(15, 1fr); gap: 4px; }
	.day-cell { aspect-ratio: 1; border-radius: 3px; background: var(--surface-2); }
	.day-cell.on { background: var(--accent-fill); }
	.scores ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); overflow: hidden; }
	.scores li { display: flex; align-items: center; justify-content: space-between; gap: var(--s-3); padding: var(--s-3) var(--s-4); }
	.scores li + li { border-top: 1px solid var(--line); }
	.score-name { font: var(--t-callout); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.score-val { font: var(--t-callout); font-weight: 600; font-variant-numeric: tabular-nums; flex: none; }
	@media (min-width: 768px) {
		.head.has-cover { min-height: 240px; padding: var(--s-6); }
		.who { flex-direction: row; text-align: start; }
		.grid { grid-template-columns: repeat(6, 1fr); }
		.day-cells { grid-template-columns: repeat(30, 1fr); }
		/* The header stands at the start edge on a wide screen, so the line does too. */
		.nothing { text-align: start; }
	}
</style>
