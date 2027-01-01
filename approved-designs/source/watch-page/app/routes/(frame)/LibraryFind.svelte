<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { message } from '#lib/core/api.ts';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { registerField, searchField } from '#lib/core/search-field.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { libraryBrief, titleQuery, matchesTitleQuery } from '#lib/mediafiles/index.ts';
	import { artistHref } from '#lib/music/index.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import type { NavItem } from './nav.ts';

	let { kinds, link, children }: {
		kinds: NavItem[]; link: (path: string) => string; children: Snippet;
	} = $props();
	const owned = $derived(page.url.searchParams.get('owned') === '1');
	let query = $derived(page.url.searchParams.get('q') ?? '');
	const label = $derived(t('frame.phone.find'));
	const term = $derived(titleQuery(query));
	let limit = $state(36);
	const titles = $derived(owned ? libraryBrief() : null);
	const allowed = $derived(kinds.map(i => i.href.split('=')[1]));
	const empty = new Set<number>();

	function switchScope(next: string) {
		const params = new URLSearchParams();
		const words = owned ? query : searchField.term;
		if (words) params.set('q', words);
		if (next === 'library') params.set('owned', '1');
		void goto(link('/search?' + params));
	}

	function field(node: HTMLInputElement) {
		return { destroy: registerField(node) };
	}
</script>

<svelte:head>{#if owned}<title>{label} · HolyArrs</title>{/if}</svelte:head>

<div class="scope">
	<SegmentedControl wrap label={t('frame.layout.search')} value={owned ? 'library' : 'explore'}
		options={[{ value: 'library', label: t('frame.nav.library') }, { value: 'explore', label: t('frame.nav.explore') }]}
		onchange={switchScope} />
</div>
{#if owned && titles}
	<label>
		<Icon name="search" size={19} />
		<input use:field type="search" aria-label={label} placeholder={label} maxlength="256" bind:value={query} oninput={() => limit = 36} />
	</label>
	{#await titles}
		<p role="status">{t('frame.phone.loading')}</p>
	{:then rows}
		{@const found = rows.filter(row => allowed.includes(row.kind) && matchesTitleQuery(row, term, empty))}
		{#each found.slice(0, limit) as row (row.id)}
			<a href={row.kind === 'artist' && row.ids?.musicbrainz ? artistHref(row.ids.musicbrainz) : to('/library/' + row.id)}>
				<Icon name={row.kind === 'artist' ? 'music' : row.kind === 'show' ? 'tv' : 'film'} size={18} />
				{row.name} {row.year || ''}
			</a>
		{:else}
			<p role="status">{t('frame.phone.none')}</p>
		{/each}
		{#if found.length > limit}<Button full onclick={() => limit += 36}>{t('frame.phone.more')}</Button>{/if}
	{:catch error}
		<p role="alert">{message(error)}</p>
	{/await}
{:else}
	{@render children()}
{/if}

<style>
	.scope { margin-block-end: 1rem; }
	.scope :global(.ui-seg) { width: 100%; }
	.scope :global(button) { min-height: 2.75rem; }
	.scope :global(button span) { overflow-wrap: anywhere; }
	label { display: flex; align-items: center; gap: .625rem; padding-inline: 1rem; border-radius: var(--r-pill); background: var(--surface-2); }
	label:focus-within { outline: 2px solid var(--text); outline-offset: 1px; }
	input { flex: 1; min-width: 0; min-height: 2.75rem; padding: 0; border: 0; outline: 0; appearance: none; background: transparent; color: var(--text); font-size: 1rem; }
	input::placeholder { color: var(--text-muted); }
	p { margin-block: .75rem; font: var(--t-callout); }
	a { display: flex; gap: .75rem; align-items: center; min-height: 3rem; padding-block: .5rem; border-bottom: 1px solid var(--line); overflow-wrap: anywhere; color: var(--text); }
</style>
