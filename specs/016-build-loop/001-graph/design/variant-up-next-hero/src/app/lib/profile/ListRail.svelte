<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { fetchList, fetchLists, listCountText, listName, resolveListDisplay, type PersonalList } from '#lib/requests/index.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import './shelves.css';

	let lists = $state<PersonalList[]>([]);
	let artwork = $state<Record<number, string[]>>({});
	onMount(() => {
		void fetchLists().then(rows => {
			lists = rows;
			// Limit the preview reads even for people with many lists.
			for (const list of rows.filter(row => row.items_count).slice(0, 5)) void preview(list.id);
		}).catch(() => { lists = []; });
	});

	async function preview(id: number) {
		try {
			const { items } = await fetchList(id);
			const pictures = await resolveListDisplay(items.slice(0, 3));
			artwork[id] = [...pictures.values()].flatMap(item => item.poster ? [item.poster] : []);
		} catch {
			artwork[id] = [];
		}
	}
</script>

<section class="shelf">
	<h2>
		<a class="heading" href={to('/lists')}>
			{t('requests.personalLists.title')}<span>{lists.length || ''}</span><Icon name="chevronRight" size={16} />
		</a>
	</h2>
	{#if lists.length}
		<div class="rail">
			{#each lists.filter(l => l.items_count).slice(0, 5) as list (list.id)}
				<a href={to('/lists/' + list.id)}>
					<div class="collage">
						{#each artwork[list.id] ?? [] as src}
							<img {src} alt="" loading="lazy" />
						{:else}
							<Icon name="list" size={32} />
						{/each}
					</div>
					<strong dir="auto">{listName(list)}</strong>
					<small>{listCountText(list)}</small>
				</a>
			{/each}
		</div>
	{/if}
</section>

<style>
	.rail a { flex: 0 0 clamp(14rem, 70vw, 20rem); min-width: 0; }
	.collage { display: flex; justify-content: center; align-items: center; gap: .125rem; aspect-ratio: 2; overflow: hidden; border-radius: var(--r-card); background: var(--surface-1); }
	img { min-width: 0; flex: 1; height: 100%; object-fit: cover; }
</style>
