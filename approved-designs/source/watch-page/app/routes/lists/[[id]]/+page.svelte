<script lang="ts">
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { coverFor } from '#lib/core/pictures.ts';
	import { fetchList, fetchLists, listCountText, listName, resolveListDisplay, type ListItem } from '#lib/requests/index.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import PageHeader from '#lib/ui/PageHeader.svelte';

	const title = $derived(t('requests.personalLists.title'));
	const id = $derived(page.params.id);
	const content = $derived(id ? fetchList(Number(id)) : fetchLists());
	// Read artwork in small batches as the person moves through a long list.
	let count = $state(24);
	function display(items: ListItem[]) {
		return resolveListDisplay(items).then(map => items.map(item => map.get(item.id)!));
	}
</script>

<svelte:head><title>{title} · HolyArrs</title></svelte:head>

{#if id}<Button variant="plain" icon="chevronLeft" href={to('/lists')}>{title}</Button>{/if}
{#await content}
	<p role="status">{t('frame.phone.loading')}</p>
{:then value}
	{#if Array.isArray(value)}
		<PageHeader {title} />
		{#each value as list (list.id)}
			<a class="row" href={to('/lists/' + list.id)}>
				<Icon name="list" size={21} />
				<span>{listName(list)}
					{#if list.owner_display_name}<small>{t('requests.personalLists.sharedBy', { name: list.owner_display_name })}</small>{/if}
					<small>{listCountText(list)}</small>
				</span>
				<Icon name="chevronRight" size={18} />
			</a>
		{:else}
			<p>{t('requests.personalLists.emptyTitle')}</p>
		{/each}
	{:else}
		<PageHeader title={listName(value.list)} subtitle={listCountText(value.list)} />
		{#each Array(Math.ceil(Math.min(count, value.items?.length ?? 0) / 24)) as _, index (value.list.id + '-' + index)}
			{#await display(value.items.slice(index * 24, index * 24 + 24))}
				<p role="status">{t('frame.phone.loading')}</p>
			{:then titles}
				<div class="posters">
					{#each titles as item}
						<svelte:element this={item.href ? 'a' : 'span'} href={item.href || undefined}>
							{#if item.poster}<img src={coverFor(item.poster, 160).src} alt="" loading="lazy" />{/if}
							{item.name}
						</svelte:element>
					{/each}
				</div>
			{:catch}
				<p>{t('requests.personalLists.loadFailed')}</p>
			{/await}
		{:else}
			<p>{t('requests.personalLists.emptyListTitle')}</p>
		{/each}
		{#if value.items?.length > count}<Button full onclick={() => count += 24}>{t('frame.phone.more')}</Button>{/if}
	{/if}
{:catch}
	<p role="alert">{t('requests.personalLists.loadFailed')}</p>
{/await}

<style>
	.row { display: flex; gap: .875rem; align-items: center; padding: .875rem .25rem; border-bottom: 1px solid var(--line); font: var(--t-headline); }
	.row span { flex: 1; overflow-wrap: anywhere; }
	small { display: block; font: var(--t-callout); color: var(--text-muted); }
	a { color: var(--text); text-decoration: none; }
	.posters { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(6rem, 100%), 1fr)); gap: 1rem .5rem; margin-block-end: 1rem; font: var(--t-subhead); overflow-wrap: anywhere; }
	.posters > :global(*) { min-height: 2.75rem; }
	img { width: 100%; aspect-ratio: 2 / 3; object-fit: cover; border-radius: var(--r-btn); margin-block-end: .375rem; }
</style>
