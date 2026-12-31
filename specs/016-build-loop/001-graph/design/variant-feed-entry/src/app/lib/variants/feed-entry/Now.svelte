<!-- The present form: a small poster on the left, the person line above the title, in a filled card. -->
<script lang="ts">
	import Avatar from '#lib/ui/Avatar.svelte';
	import { to } from '#lib/core/paths.ts';
	import { personName, rowWord, type FeedEntryProps } from './types.ts';

	let { id, person, kind, tmdb_id, name, poster_path, watched_day, episodes, episode_count }: FeedEntryProps = $props();

	const item = $derived({ id, person, kind, tmdb_id, name, poster_path, watched_day, episodes, episode_count });
	const who = $derived(personName(person));
</script>

<div class="fe-now">
	<a class="fe-now-poster" href={to(`/title/${kind}/${tmdb_id}`)}>
		<img src={poster_path} alt={name} />
	</a>
	<div class="fe-now-body">
		<a class="fe-now-person" href={to(`/profiles/${person.handle}`)}>
			<Avatar name={who} src={person.avatar_url || null} size={24} label={who} />
			<span>{rowWord(item)}</span>
		</a>
		<a class="fe-now-title" href={to(`/title/${kind}/${tmdb_id}`)}>{name}</a>
	</div>
</div>

<style>
	.fe-now {
		display: flex; gap: var(--s-3); padding: var(--s-3);
		border-radius: var(--r-panel); background: var(--surface-1);
		box-shadow: 0 0 0 1px var(--line);
	}
	.fe-now-poster img {
		width: 56px; height: 84px; object-fit: cover;
		border-radius: var(--r-sm); display: block;
	}
	.fe-now-body { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; justify-content: center; }
	.fe-now-person {
		display: flex; align-items: center; gap: var(--s-2);
		color: var(--text-muted); font: var(--t-footnote); text-decoration: none;
	}
	.fe-now-title { color: var(--text); font: var(--t-callout); font-weight: 600; text-decoration: none; }
</style>
