<script lang="ts">
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import PageHeader from '#lib/ui/PageHeader.svelte';
	import Button from '#lib/ui/Button.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import ProfileTabs from '#lib/profiles/ProfileTabs.svelte';
	import Recommended from '#lib/profiles/Recommended.svelte';
	import Picker from '#lib/variants/feed-entry/Picker.svelte';
	import type { FeedEntryProps } from '#lib/variants/feed-entry/types.ts';
	import { api } from '#lib/core/api.ts';
	import { onMount } from 'svelte';

	// The poster tile variant lays its entries in a grid, the other variants in one column.
	const key = $derived(page.url.searchParams.get('variant') ?? 'now');

	let loading = $state(true);
	let loadError = $state(false);
	let items = $state<FeedEntryProps[]>([]);
	let followed = $state(0);
	let nextCursor = $state('');
	let moreBusy = $state(false);

	async function load() {
		loading = true;
		loadError = false;
		try {
			const r = await api.get<{ items: FeedEntryProps[]; next_cursor: string; followed: number }>('/profiles/following');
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
			const r = await api.get<{ items: FeedEntryProps[]; next_cursor: string }>(`/profiles/following?cursor=${encodeURIComponent(nextCursor)}`);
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
	<div class="fd-feed">
		{#each days as day (day)}
			<section class="fd-day">
				<h2>{dayHeading(day)}</h2>
				<div class="fd-rows" class:tile-grid={key === 'D'}>
					{#each items.filter((i) => i.watched_day === day) as i (i.id)}
						<Picker param="variant" {...i} />
					{/each}
				</div>
			</section>
		{/each}
	</div>
	{#if nextCursor}
		<div class="fd-more">
			<Button variant="secondary" busy={moreBusy} onclick={() => void loadMore()}>{t('profiles.following.loadMore')}</Button>
		</div>
	{/if}
{/if}

<style>
	.fd-loading { display: grid; gap: var(--s-3); max-width: 720px; }
	.fd-more { display: flex; justify-content: center; padding: var(--s-5) 0; }
	.fd-feed { display: grid; gap: var(--s-6); max-width: 720px; }
	.fd-day h2 { font: var(--t-title3); margin-bottom: var(--s-3); }
	.fd-rows { display: grid; gap: var(--s-2); }
	/* Two tiles beside each other on a phone, three on desktop. */
	.fd-rows.tile-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--s-3); }
	@media (min-width: 768px) {
		.fd-rows.tile-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
	}
	.fd-rows { container-type: inline-size; }
</style>
