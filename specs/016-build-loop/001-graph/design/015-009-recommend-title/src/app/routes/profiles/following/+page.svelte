<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Button from '#lib/ui/Button.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import ProfileTabs from '#lib/profiles/ProfileTabs.svelte';
	import FollowingFeed, { type FeedItem } from '#lib/profiles/FollowingFeed.svelte';
	import Recommended from '#lib/profiles/Recommended.svelte';
	import { api } from '#lib/core/api.ts';
	import { onMount } from 'svelte';

	let loading = $state(true);
	let loadError = $state(false);
	let items = $state<FeedItem[]>([]);
	let followed = $state(0);
	let nextCursor = $state('');
	let moreBusy = $state(false);

	async function load() {
		loading = true;
		loadError = false;
		try {
			const r = await api.get<{ items: FeedItem[]; next_cursor: string; followed: number }>('/profiles/following');
			items = r.items;
			followed = r.followed;
			nextCursor = r.next_cursor;
		} catch {
			loadError = true;
		} finally {
			loading = false;
		}
	}

	async function loadMore() {
		if (moreBusy || !nextCursor) return;
		moreBusy = true;
		try {
			const r = await api.get<{ items: FeedItem[]; next_cursor: string }>(`/profiles/following?cursor=${encodeURIComponent(nextCursor)}`);
			items = [...items, ...r.items];
			nextCursor = r.next_cursor;
		} catch {
			loadError = true;
		} finally {
			moreBusy = false;
		}
	}

	onMount(() => {
		void load();
	});
</script>

<PageHeader title={t('profiles.following.title')}>
	{#snippet actions()}
		<ProfileTabs value="following" />
	{/snippet}
</PageHeader>

<Recommended />

{#if loading}
	<div class="fd-loading">
		<Skeleton width="100%" height="108px" />
		<Skeleton width="100%" height="108px" />
		<Skeleton width="100%" height="108px" />
	</div>
{:else if loadError && items.length === 0}
	<LoadError hasData={false} onretry={load} />
{:else if followed === 0}
	<EmptyState icon="people" title={t('profiles.following.nobody')} text={t('profiles.following.nobodyDesc')} page />
{:else if items.length === 0}
	<EmptyState icon="inbox" title={t('profiles.following.nothing')} page />
{:else}
	<FollowingFeed {items} />
	{#if nextCursor}
		<div class="fd-more">
			<Button variant="secondary" busy={moreBusy} onclick={() => void loadMore()}>{t('profiles.following.loadMore')}</Button>
		</div>
	{/if}
{/if}

<style>
	.fd-loading { display: grid; gap: 12px; max-width: 720px; }
	.fd-more { display: flex; justify-content: center; padding: 20px 0; }
</style>
