<script lang="ts">
	// The shared lists of the shown person: one row per list, each a link.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import ListCover from '#lib/requests/ListCover.svelte';
	import { listName, type PersonalList } from '#lib/requests/personal-lists.ts';

	let { lists, own = false }: { lists: PersonalList[]; own?: boolean } = $props();
</script>

{#if lists.length > 0}
	<section class="lists" aria-label={t('profile.other.lists')}>
		<h2>{t('profile.other.lists')}</h2>
		<ul>
			{#each lists as list (list.id)}
				<li>
					<a href={to(`/lists/${list.id}`)}>
						<ListCover url={list.cover_url} name={listName(list, t('profile.other.watchlist'))} size="sm" />
						<span class="text">
							<span class="name">{listName(list, t('profile.other.watchlist'))}</span>
							<span class="count">{own ? t('profile.other.listCountOwn', { n: list.items_count }) : t('profile.other.listCount', { n: list.items_count })}</span>
						</span>
						<Icon name="chevronRight" size={18} />
					</a>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<style>
	.lists { display: flex; flex-direction: column; gap: var(--s-3); }
	h2 { font: var(--t-title2); letter-spacing: var(--t-title2-track); }
	ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); overflow: hidden; }
	li + li { border-top: 1px solid var(--line); }
	a { display: flex; align-items: center; gap: var(--s-3); padding: var(--s-3) var(--s-4); color: var(--text); text-decoration: none; min-height: var(--tap); }
	.text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
	.name { font: var(--t-callout); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.count { color: var(--text-muted); font: var(--t-footnote); }
	a :global(.icon) { color: var(--text-muted); flex: none; }
</style>
