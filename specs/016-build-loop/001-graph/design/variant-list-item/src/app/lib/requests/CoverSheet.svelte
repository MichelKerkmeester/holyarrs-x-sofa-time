<script lang="ts">
	// The Change cover sheet: one row per title on the list, the current cover marked.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import { saveCover, type ListAnswer, type ListItem } from './personal-lists.ts';

	let { open = $bindable(false), list, onsaved }: { open?: boolean; list: ListAnswer; onsaved?: (item: ListItem) => void } = $props();

	let busyId = $state<number | null>(null);
	const isCurrent = (item: ListItem) => !!list.cover_backdrop && item.backdrop === list.cover_backdrop;

	async function pick(item: ListItem) {
		if (busyId !== null) return;
		busyId = item.id;
		try {
			await saveCover(list.id, item);
			open = false;
			onsaved?.(item);
		} catch {
			toasts.push(t('requests.personalLists.coverFailed'), 'fail');
		} finally {
			busyId = null;
		}
	}
</script>

<Sheet bind:open title={t('requests.personalLists.changeCover')} size="sm" onclose={() => (open = false)}>
	<div class="rows">
		{#each list.items as item (item.id)}
			<button class="row" type="button" onclick={() => void pick(item)} aria-pressed={isCurrent(item)} disabled={busyId !== null}>
				<span class="poster">
					{#if item.poster}<img src={item.poster} alt="" />{:else}<ArtPlaceholder name={item.name} shape="poster" />{/if}
				</span>
				<span class="name">{item.name}</span>
				{#if isCurrent(item)}<span class="check" aria-hidden="true"><Icon name="check" size={16} /></span>{/if}
			</button>
		{/each}
	</div>
</Sheet>

<style>
	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		max-height: 60dvh;
		overflow: auto;
	}
	.row {
		flex: none;
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-2);
		border: 0;
		border-radius: var(--r-btn);
		background: none;
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.row:hover {
		background: var(--surface-2);
	}
	.poster {
		position: relative;
		flex: none;
		width: 40px;
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-3);
	}
	.poster img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.name {
		flex: 1;
		min-width: 0;
		font: var(--t-subhead);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.check {
		display: grid;
		place-items: center;
		width: 24px;
		height: 24px;
		border-radius: 50%;
		background: var(--mark-have);
		color: var(--mark-ink);
	}
</style>
