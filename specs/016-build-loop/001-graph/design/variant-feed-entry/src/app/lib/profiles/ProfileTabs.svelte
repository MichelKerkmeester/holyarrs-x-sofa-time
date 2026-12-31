<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';

	// The tabs of the profile pages: You, Following, and Find people once that page exists.
	let { value }: { value: 'you' | 'following' } = $props();

	const tabs = $derived([
		{ v: 'you' as const, label: t('profiles.tabs.you'), href: to('/profile') },
		{ v: 'following' as const, label: t('profiles.tabs.following'), href: to('/profiles/following') }
	]);
</script>

<nav class="ptabs" aria-label={t('profiles.following.title')}>
	{#each tabs as tab (tab.v)}
		<a class="ptab" class:on={value === tab.v} href={tab.href} aria-current={value === tab.v ? 'page' : undefined}>{tab.label}</a>
	{/each}
</nav>

<style>
	.ptabs { display: flex; gap: 6px; flex: none; }
	.ptab { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: var(--pill-r); background: var(--surface-2); box-shadow: inset 0 0 0 1px var(--line); color: var(--text-muted); font: var(--t-callout); font-weight: 600; text-decoration: none; white-space: nowrap; }
	.ptab.on { background: var(--text); color: var(--bg); box-shadow: none; }
</style>
