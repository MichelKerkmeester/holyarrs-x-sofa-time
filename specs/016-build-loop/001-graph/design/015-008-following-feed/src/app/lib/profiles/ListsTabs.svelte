<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';

	// The tabs of the Lists pages: Mine, People you follow, and Popular once that page exists.
	let { value }: { value: 'mine' | 'following' } = $props();

	const tabs = $derived([
		{ v: 'mine' as const, label: t('profiles.tabs.mine'), href: to('/lists') },
		{ v: 'following' as const, label: t('profiles.tabs.peopleYouFollow'), href: to('/profiles/following/lists') }
	]);
</script>

<nav class="ptabs" aria-label={t('profiles.followedLists.title')}>
	{#each tabs as tab (tab.v)}
		<a class="ptab" class:on={value === tab.v} href={tab.href} aria-current={value === tab.v ? 'page' : undefined}>{tab.label}</a>
	{/each}
</nav>

<style>
	.ptabs { display: flex; gap: 6px; flex: none; flex-wrap: wrap; }
	.ptab { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: var(--pill-r); background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); color: var(--text-muted); font: var(--t-callout); font-weight: 600; text-decoration: none; white-space: nowrap; }
	.ptab.on { background: var(--text); color: var(--bg); box-shadow: none; }
</style>
