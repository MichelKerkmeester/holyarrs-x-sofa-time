<script lang="ts">
	// The list page: the list with its hero and rows. A list that is not there
	// shows the not-found words with a way back; other failures show LoadError.
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { api, ApiError } from '#lib/core/api.ts';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import ListItemsView from '#lib/requests/ListItemsView.svelte';
	import { fetchList, resolveListDisplay, type ListDisplayItem, type ListItem, type PersonalList } from '#lib/requests/personal-lists.ts';

	let { data } = $props();

	let list = $state<PersonalList | null>(null);
	let items = $state<ListItem[]>([]);
	let display = $state<Map<number, ListDisplayItem>>(new Map());
	let loading = $state(true);
	let failed = $state(false);
	let missing = $state(false);

	onMount(() => void load());

	async function load() {
		loading = true;
		failed = false;
		missing = false;
		try {
			const detail = await fetchList(data.id);
			// The fallback names land in the map before the first lookup answers,
			// so rows render at once and fill in as the lookups come back.
			const done = resolveListDisplay(detail.items, api.get, (m) => (display = m));
			list = detail.list;
			items = detail.items;
			await done;
		} catch (err) {
			if (err instanceof ApiError && err.status === 404) missing = true;
			else failed = true;
		} finally {
			loading = false;
		}
	}
</script>

{#if loading}
	<div aria-busy="true" data-testid="list-loading">
		<Skeleton shape="wide" height="190px" />
		<div class="sk-rows">
			{#each Array.from({ length: 5 }) as _}<Skeleton shape="line" width="55%" />{/each}
		</div>
	</div>
{:else if missing}
	<EmptyState page icon="list" title={t('requests.personalLists.listNotFound')} action={{ label: t('requests.personalLists.title'), href: to('/lists') }} />
{:else if failed}
	<LoadError hasData={false} message={t('requests.personalLists.loadFailed')} onretry={load} />
{:else if list}
	<ListItemsView {list} {items} {display} onchanged={() => void load()} />
{/if}

<style>
	.sk-rows { display: flex; flex-direction: column; gap: 14px; margin-top: 18px; }
</style>
