<script lang="ts">
	import { onMount } from 'svelte';
	import { api, message } from '#lib/core/api.ts';
	import { detailPath, to } from '#lib/core/paths.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Poster from '#lib/ui/Poster.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';

	type Item = { kind: 'movie' | 'show'; tmdb_id: string; name: string; poster?: string; season: number };
	let items = $state<Item[]>([]);
	let selected = $state<Item>();
	let open = $state(false);
	let saving = $state(false);
	let loaded = $state(false);

	async function load() {
		try {
			const result = await api.get<{ items: Item[] }>('/my/ratings/still');
			items = result.items;
			loaded = true;
		} catch (error) {
			toasts.push(message(error), 'fail');
		}
	}
	onMount(() => { void load(); });

	async function rate(item: Item, score: number) {
		saving = true;
		try {
			await api.put(`/my/ratings/${item.kind}/${item.tmdb_id}`, { season: item.season, score });
			items = items.filter(other => other !== item);
			open = false;
		} catch (error) {
			toasts.push(message(error), 'fail');
		} finally {
			saving = false;
		}
	}
</script>

<svelte:head><title>{t('profile.still.link')} · HolyArrs</title></svelte:head>
<h1><IconButton icon="back" label={t('profile.title')} href={to('/profile')} size="lg" />{t('profile.still.link')}</h1>
{#each items as item}
	<div class="entry">
		<a href={to(detailPath(item.kind, item.tmdb_id))}>
			<div class="poster"><Poster name={item.name} src={item.poster} /></div>
			{item.name}{item.season ? ' · ' + t('profile.download.season', { season: item.season }) : ''}
		</a>
		<Button onclick={() => { selected = item; open = true; }}>{t('profile.phone.rate')}</Button>
	</div>
{:else}
	{#if loaded}<p>{t('profile.phone.rated')}</p>{/if}
{/each}
<Sheet bind:open title={selected?.name ?? t('profile.phone.rate')} placement="bottom">
	{#if selected}
		{@const item = selected}
		<div class="scores">
			{#each Array(10) as _, i}
				<Button disabled={saving} onclick={() => rate(item, i + 1)}>{i + 1}</Button>
			{/each}
		</div>
	{/if}
</Sheet>

<style>
	h1, .entry, a { display: flex; align-items: center; gap: .75rem; overflow-wrap: anywhere; }
	h1 { font: var(--t-title1); margin-block-end: 1rem; }
	.entry { padding-block: .625rem; border-block-end: 1px solid var(--line); }
	a { flex: 1; text-decoration: none; color: var(--text); font: var(--t-headline); }
	.poster { flex: 0 0 3.25rem; }
	.scores { display: grid; grid-template-columns: repeat(5, 1fr); gap: .5rem; }
	.scores :global(.ui-btn), .entry :global(.ui-btn) { min-height: 2.75rem; padding-inline: .5rem; }
</style>
