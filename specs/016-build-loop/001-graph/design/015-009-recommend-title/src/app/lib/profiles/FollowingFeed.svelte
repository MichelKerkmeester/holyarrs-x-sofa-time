<script lang="ts" module>
	export type FeedItem = {
		id: string;
		person: { handle: string; display_name: string; avatar_url: string };
		kind: 'movie' | 'show';
		tmdb_id: string;
		name: string;
		poster_path: string;
		watched_day: string;
		episodes: { season: number; episode: number }[];
		episode_count: number;
	};
</script>

<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import { to } from '#lib/core/paths.ts';

	let { items }: { items: FeedItem[] } = $props();

	function personName(p: FeedItem['person']) {
		return p.display_name || p.handle;
	}

	// Day headings: Yesterday, then the weekday for the last six days, then the date.
	function dayHeading(day: string) {
		const now = new Date();
		const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
		const d = new Date(`${day}T12:00:00`);
		const diff = Math.round((today.getTime() - d.getTime()) / 86400000);
		if (diff === 1) return t('profiles.following.yesterday');
		if (diff > 1 && diff <= 7) return d.toLocaleDateString('en-US', { weekday: 'long' });
		return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
	}

	const days = $derived([...new Set(items.map((i) => i.watched_day))].sort().reverse());

	function rowWord(i: FeedItem) {
		const name = personName(i.person);
		if (i.kind === 'movie' || i.episodes.length === 0) return t('profiles.following.watched', { name });
		if (i.episodes.length === 1) {
			const e = i.episodes[0];
			return t('profiles.following.watchedEpisode', { name, s: e.season, e: e.episode });
		}
		return t('profiles.following.watchedEpisodes', { name, n: i.episodes.length });
	}
</script>

<div class="feed">
	{#each days as day (day)}
		<section class="feed-day">
			<h2>{dayHeading(day)}</h2>
			<div class="feed-rows">
				{#each items.filter((i) => i.watched_day === day) as i (i.id)}
					<div class="feed-row">
						<a class="feed-poster" href={to(`/title/${i.kind}/${i.tmdb_id}`)}>
							<img src={i.poster_path} alt={i.name} />
						</a>
						<div class="feed-body">
							<a class="feed-person" href={to(`/profiles/${i.person.handle}`)}>
								<Avatar name={personName(i.person)} src={i.person.avatar_url || null} size={24} label={personName(i.person)} />
								<span>{rowWord(i)}</span>
							</a>
							<a class="feed-title" href={to(`/title/${i.kind}/${i.tmdb_id}`)}>{i.name}</a>
						</div>
					</div>
				{/each}
			</div>
		</section>
	{/each}
</div>

<style>
	.feed { display: grid; gap: 24px; max-width: 720px; }
	.feed-day h2 { font: var(--t-title3); margin-bottom: 10px; }
	.feed-rows { display: grid; gap: 8px; }
	.feed-row { display: flex; gap: 14px; padding: 12px; border-radius: var(--r-panel); background: var(--surface-1); box-shadow: 0 0 0 1px var(--line); }
	.feed-poster img { width: 56px; height: 84px; object-fit: cover; border-radius: var(--r-sm); display: block; }
	.feed-body { display: flex; flex-direction: column; gap: 6px; min-width: 0; justify-content: center; }
	.feed-person { display: flex; align-items: center; gap: 8px; color: var(--text-muted); font: var(--t-footnote); text-decoration: none; }
	.feed-title { color: var(--text); font: var(--t-callout); font-weight: 600; text-decoration: none; }
</style>
