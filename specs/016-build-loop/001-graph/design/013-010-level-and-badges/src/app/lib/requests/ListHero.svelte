<script lang="ts">
	// The header of a list page. Drawn small for the profile mockup: the owner
	// name links to the profile, as phase 013/009 adds.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import ListCover from './ListCover.svelte';
	import { listName, type PersonalList } from './personal-lists.ts';

	let { list }: { list: PersonalList } = $props();
</script>

<header class="hero">
	<div class="top">
		<IconButton icon="back" label={t('frame.top.back')} href={to('/lists')} />
		<span class="crumb">{t('profile.other.lists')}</span>
	</div>
	<div class="body">
		<ListCover url={list.cover_url} name={listName(list, t('profile.other.watchlist'))} />
		<div class="text">
			<h1>{listName(list, t('profile.other.watchlist'))}</h1>
			<p class="meta">
				<span>{t('profile.other.listCountOwn', { n: list.items_count })}</span>
				{#if list.owner_id > 0}
					<span>·</span>
					<a class="owner" href={to(`/profile/${list.owner_id}`)}>{list.owner_display_name}</a>
				{/if}
			</p>
		</div>
	</div>
</header>

<style>
	.hero { display: flex; flex-direction: column; gap: var(--s-4); margin-bottom: var(--s-4); }
	.top { display: flex; align-items: center; gap: var(--s-2); }
	.crumb { color: var(--text-muted); font: var(--t-callout); }
	.body { display: flex; align-items: center; gap: var(--s-4); }
	.text { min-width: 0; display: flex; flex-direction: column; gap: 4px; }
	h1 { font: var(--t-title1); letter-spacing: var(--t-title1-track); }
	.meta { display: flex; align-items: center; gap: 6px; color: var(--text-muted); font: var(--t-callout); }
	.owner { color: var(--accent-text); text-decoration: none; font-weight: 600; }
	.owner:hover { text-decoration: underline; }
</style>
