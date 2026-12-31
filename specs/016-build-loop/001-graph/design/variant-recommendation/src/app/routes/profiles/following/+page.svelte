<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { page } from '$app/state';
	import type { Component } from 'svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Button from '#lib/ui/Button.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import ProfileTabs from '#lib/profiles/ProfileTabs.svelte';
	import FollowingFeed, { type FeedItem } from '#lib/profiles/FollowingFeed.svelte';
	import Recommended from '#lib/profiles/Recommended.svelte';
	import A from '#lib/variants/recommendation/A.svelte';
	import B from '#lib/variants/recommendation/B.svelte';
	import C from '#lib/variants/recommendation/C.svelte';
	import D from '#lib/variants/recommendation/D.svelte';
	import E from '#lib/variants/recommendation/E.svelte';
	import type { RecRow, RecommendationProps } from '#lib/variants/recommendation/types.ts';
	import { api } from '#lib/core/api.ts';
	import { onMount } from 'svelte';

	let loading = $state(true);
	let loadError = $state(false);
	let items = $state<FeedItem[]>([]);
	let followed = $state(0);
	let nextCursor = $state('');
	let moreBusy = $state(false);

	// ?variant=A to E puts one of the five drawn forms in the place of the
	// present block. Without it the page keeps the present component.
	const variant = $derived(page.url.searchParams.get('variant'));
	const Variant = $derived(
		(variant === 'A' ? A : variant === 'B' ? B : variant === 'C' ? C : variant === 'D' ? D : variant === 'E' ? E : null) as Component<RecommendationProps> | null
	);

	// The rows the chosen form reads, the same answer the present block reads.
	let recoRows = $state<RecRow[]>([]);
	let recoCursor = $state('');
	let recoBusy = $state(false);

	async function loadReco() {
		try {
			const r = await api.get<{ recommendations: RecRow[]; next_cursor: string }>('/my/recommendations');
			recoRows = r.recommendations;
			recoCursor = r.next_cursor;
		} catch {
			// A failed load leaves the block out without an error box, so the feed still reads.
			recoRows = [];
		}
	}

	async function loadMoreReco() {
		if (recoBusy || !recoCursor) return;
		recoBusy = true;
		try {
			const r = await api.get<{ recommendations: RecRow[]; next_cursor: string }>(`/my/recommendations?cursor=${encodeURIComponent(recoCursor)}`);
			recoRows = [...recoRows, ...r.recommendations];
			recoCursor = r.next_cursor;
		} catch {
			// The rows already loaded stay.
		} finally {
			recoBusy = false;
		}
	}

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
		if (Variant) void loadReco();
	});
</script>

<PageHeader title={t('profiles.following.title')}>
	{#snippet actions()}
		<ProfileTabs value="following" />
	{/snippet}
</PageHeader>

{#if Variant}
	<Variant rows={recoRows} nextCursor={recoCursor} onloadmore={() => void loadMoreReco()} moreBusy={recoBusy} />
{:else}
	<Recommended />
{/if}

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
