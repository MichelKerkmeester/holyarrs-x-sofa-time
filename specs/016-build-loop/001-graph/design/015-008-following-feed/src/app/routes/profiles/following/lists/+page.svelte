<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Avatar from '#lib/ui/Avatar.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import ListsTabs from '#lib/profiles/ListsTabs.svelte';
	import { api } from '#lib/core/api.ts';
	import { to } from '#lib/core/paths.ts';
	import { onMount } from 'svelte';

	type FollowedList = {
		person: { handle: string; display_name: string; avatar_url: string };
		list_id: number;
		kind: 'watchlist' | 'personal';
		name: string;
		item_count: number;
		sample_items: { kind: string; tmdb_id: string; name: string; poster_path: string }[];
		on_server_count: number;
	};

	let loading = $state(true);
	let loadError = $state(false);
	let lists = $state<FollowedList[]>([]);

	onMount(async () => {
		try {
			const r = await api.get<{ lists: FollowedList[] }>('/profiles/following/lists');
			lists = r.lists;
		} catch {
			loadError = true;
		} finally {
			loading = false;
		}
	});

	function personName(p: FollowedList['person']) {
		return p.display_name || p.handle;
	}
</script>

<PageHeader title={t('profiles.followedLists.title')}>
	{#snippet actions()}
		<ListsTabs value="following" />
	{/snippet}
</PageHeader>

{#if loading}
	<div class="fl-loading">
		<Skeleton width="100%" height="220px" />
		<Skeleton width="100%" height="220px" />
	</div>
{:else if loadError}
	<LoadError hasData={false} onretry={() => location.reload()} />
{:else if lists.length === 0}
	<EmptyState icon="list" title={t('profiles.followedLists.empty')} text={t('profiles.followedLists.emptyDesc')} page />
{:else}
	<div class="fl-grid">
		{#each lists as list (list.list_id)}
			<div class="fl-card">
				<div class="fl-posters">
					{#each list.sample_items.slice(0, 4) as item (item.tmdb_id)}
						<img src={item.poster_path} alt={item.name} />
					{/each}
				</div>
				<b class="fl-name">{list.name}</b>
				<div class="fl-foot">
					<a class="fl-person" href={to(`/profiles/${list.person.handle}`)}>
						<Avatar name={personName(list.person)} src={list.person.avatar_url || null} size={24} label={personName(list.person)} />
						<span>{personName(list.person)}</span>
					</a>
					<span class="fl-count">{t('profiles.followedLists.onServer', { n: list.on_server_count, m: list.item_count })}</span>
				</div>
			</div>
		{/each}
	</div>
{/if}

<style>
	.fl-loading { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }
	.fl-grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); max-width: 1100px; }
	.fl-card { display: flex; flex-direction: column; gap: 10px; padding: 14px; border-radius: var(--r-panel); background: var(--surface-1); box-shadow: 0 0 0 1px var(--line); }
	.fl-posters { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
	.fl-posters img { width: 100%; aspect-ratio: 2/3; object-fit: cover; border-radius: var(--r-sm); }
	.fl-name { font: var(--t-callout); font-weight: 600; }
	.fl-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
	.fl-person { display: flex; align-items: center; gap: 8px; color: var(--text-muted); font: var(--t-footnote); text-decoration: none; }
	.fl-count { color: var(--text-muted); font: var(--t-footnote); }
</style>
