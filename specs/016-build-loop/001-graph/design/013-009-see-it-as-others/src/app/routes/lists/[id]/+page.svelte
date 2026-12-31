<script lang="ts">
	// A shared list page, drawn small for the owner link mockup. The rows of
	// titles belong to feature 4; a plain poster grid stands in for them here.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { page } from '$app/state';
	import { api } from '#lib/core/api.ts';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import PosterCard from '#lib/ui/PosterCard.svelte';
	import ListHero from '#lib/requests/ListHero.svelte';
	import { onMount } from 'svelte';
	import type { PersonalList } from '#lib/requests/personal-lists.ts';

	const id = $derived(Number(page.params.id));
	let list = $state<PersonalList | null>(null);
	let items = $state<{ kind: 'movie' | 'show'; tmdb_id: string; name: string; year?: number; poster?: string }[]>([]);
	let failed = $state(false);

	async function load() {
		failed = false;
		try {
			const r = await api.get<{ list: PersonalList; items?: typeof items }>(`/my/lists/${id}`);
			list = r.list;
			items = r.items ?? [];
		} catch {
			failed = true;
		}
	}

	onMount(() => {
		void load();
	});
</script>

<svelte:head><title>{list?.name ?? 'List'} · HolyArrs</title></svelte:head>

{#if failed}
	<LoadError hasData={false} onretry={load} />
{:else if !list}
	<Skeleton shape="block" height="120px" />
{:else}
	<ListHero {list} />
	{#if items.length > 0}
		<div class="items">
			{#each items as it (it.kind + it.tmdb_id)}
				<PosterCard title={it.name} image={it.poster} subtitle={it.year?.toString()} kind={it.kind} />
			{/each}
		</div>
	{/if}
{/if}

<style>
	.items { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--s-3); max-width: 1100px; }
	@media (min-width: 768px) {
		.items { grid-template-columns: repeat(6, 1fr); }
	}
</style>
