<script lang="ts">
	// The six shortcuts under the Wrapped row. Each count loads on its own read,
	// so one failed read leaves its tile without a number and the others stay.
	import { onMount } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import { partOff } from '#lib/mediafiles/parts.svelte.ts';
	import { browserTimeZone } from './month.svelte.ts';

	let { onratinghistory }: { onratinghistory?: () => void } = $props();

	const tz = browserTimeZone();
	let lists = $state<number | null>(null);
	let still = $state<number | null>(null);
	let ratings = $state<number | null>(null);

	onMount(() => {
		void loadLists();
		void loadStill();
		void loadRatings();
	});

	async function loadLists() {
		try {
			const a = await api.get<{ lists: { kind?: string; owner_id?: number }[] }>('/my/lists');
			lists = a.lists.filter((l) => l.kind === 'personal' && l.owner_id === 0).length;
		} catch {
			// The tile keeps no number.
		}
	}

	// Still to rate answers complete only when its count is final, so ask again.
	async function loadStill() {
		for (let i = 0; i < 5; i++) {
			try {
				const a = await api.get<{ total: number; complete: boolean }>(`/my/ratings/still?limit=1&tz=${encodeURIComponent(tz)}`);
				if (a.complete) {
					still = a.total;
					return;
				}
			} catch {
				return;
			}
		}
	}

	async function loadRatings() {
		try {
			const a = await api.get<{ total: number }>('/my/ratings?limit=1');
			ratings = a.total;
		} catch {
			// The tile keeps no number.
		}
	}

	const tiles = $derived.by(() => {
		const count = (n: number | null) => (n === null ? '' : ` ${t('mediaservers.month.tiles.count', { n })}`);
		return [
			{ key: 'history', icon: 'clock', text: t('mediaservers.month.tiles.history'), href: to('/settings/watched-history') },
			{ key: 'lists', icon: 'list', text: t('mediaservers.month.tiles.lists') + count(lists), href: to('/lists') },
			{ key: 'still', icon: 'question', text: t('mediaservers.month.tiles.still') + count(still), href: to('/profile/ratings') },
			// The rating history sheet belongs to the rating feature. The page
			// passes its handler once that sheet exists.
			{ key: 'ratings', icon: 'star', text: t('mediaservers.month.tiles.ratings') + count(ratings), sheet: true },
			{ key: 'filters', icon: 'sliders', text: t('mediaservers.month.tiles.filters'), href: to('/library?kind=movie&panel=filters'), off: partOff('movies') },
			{ key: 'top', icon: 'trophy', text: t('mediaservers.month.tiles.topRated'), href: to('/library?kind=movie&sort=score&dir=desc'), off: partOff('movies') },
		];
	});
</script>

<div class="tiles">
	{#each tiles as tile (tile.key)}
		{#if !tile.off}
			{#if tile.sheet}
				<button type="button" class="tile" onclick={() => onratinghistory?.()}>
					<span class="icon"><Icon name={tile.icon} size={20} /></span>
					<span class="pt-label">{tile.text}</span>
				</button>
			{:else}
				<a class="tile" href={tile.href}>
					<span class="icon"><Icon name={tile.icon} size={20} /></span>
					<span class="pt-label">{tile.text}</span>
				</a>
			{/if}
		{/if}
	{/each}
</div>

<style>
	.tiles {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--s-3);
		margin-top: var(--s-4);
	}
	@media (min-width: 768px) {
		.tiles {
			grid-template-columns: repeat(6, 1fr);
		}
	}
	.tile {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--s-3);
		min-height: 44px;
		padding: var(--s-4);
		border-radius: var(--r-card);
		background: var(--surface-2);
		color: var(--text);
		text-align: start;
	}
	.icon {
		display: inline-flex;
		color: var(--text-muted);
	}
	.pt-label {
		font: var(--t-callout);
		font-weight: 600;
	}
</style>
