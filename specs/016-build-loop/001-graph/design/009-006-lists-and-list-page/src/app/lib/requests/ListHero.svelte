<script lang="ts">
	// The header of a list page: cover backdrop, name, Shared or Private badge,
	// the title count and the by line on a shared list, with the round "..."
	// button of the owner on the art. The watched count, the sort control and
	// the bar stand under the art. The way back is a crumb in the top bar on
	// desktop and a round button on the phone.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import { setTopCrumbs } from '#lib/core/top-crumbs.svelte.ts';
	import Badge from '#lib/ui/Badge.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Menu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { listName, type PersonalList } from './personal-lists.ts';
	import type { Snippet } from 'svelte';

	let {
		list,
		backdrop = null,
		watched = 0,
		total = 0,
		sort = $bindable<'notWatched' | 'list'>('notWatched'),
		menu
	}: {
		list: PersonalList;
		backdrop?: string | null;
		watched?: number;
		total?: number;
		sort?: 'notWatched' | 'list';
		menu?: Snippet;
	} = $props();

	const name = $derived(listName(list));
	const over = $derived(!!backdrop);
	const count = $derived(tn('requests.personalLists.itemCount', total));
	const pct = $derived(total > 0 ? (watched / total) * 100 : 0);
	const sortWord = $derived(sort === 'notWatched' ? t('requests.personalLists.sortNotWatched') : t('requests.personalLists.sortListOrder'));
	const sortItems = $derived<MenuItem[]>([
		{ label: t('requests.personalLists.sortNotWatched'), checked: sort === 'notWatched', onselect: () => (sort = 'notWatched') },
		{ label: t('requests.personalLists.sortListOrder'), checked: sort === 'list', onselect: () => (sort = 'list') }
	]);
	// The watched line, the sort and the bar only say something on a personal list with titles.
	const showCount = $derived(list.kind !== 'watchlist' && total > 0);

	$effect(() => {
		setTopCrumbs({ label: t('requests.personalLists.title'), href: to('/lists') }, name);
		return () => setTopCrumbs(null);
	});
</script>

<header class="hero" class:no-art={!backdrop} data-testid="list-hero">
	<div class="art" aria-hidden="true">
		{#if backdrop}
			<img src={backdrop} alt="" />
			<span class="scrim"></span>
		{/if}
	</div>
	<div class="over">
		<span class="back">
			<IconButton icon="back" label={t('frame.top.back')} href={to('/lists')} variant={over ? 'glass' : 'tinted'} />
		</span>
		{#if menu}<span class="menu">{@render menu()}</span>{/if}
		<div class="titles">
			<h1>{name}</h1>
			<div class="meta">
				<Badge label={list.shared ? t('requests.personalLists.shared') : t('requests.personalLists.private')} on={over ? 'art' : 'surface'} />
				<span class="word">{count}</span>
				{#if list.shared && list.by_name}<span class="word">{t('requests.personalLists.byName', { name: list.by_name })}</span>{/if}
			</div>
		</div>
	</div>
</header>

{#if showCount}
	<div class="count-row">
		<span class="words"><b>{t('requests.personalLists.countOf', { watched, total })}</b> {t('requests.personalLists.watchedWord')}</span>
		<Menu label={t('requests.personalLists.sortLabel')} variant="button" text={sortWord} items={sortItems} width={220} />
	</div>
	<div class="bar-row">
		<ProgressBar value={pct} label={t('requests.personalLists.watchedCount', { watched, total })} />
	</div>
{/if}

<style>
	.hero {
		position: relative;
		border-radius: var(--r-card);
		overflow: hidden;
		background: var(--surface-2);
	}
	.art {
		position: absolute;
		inset: 0;
	}
	.art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.scrim {
		position: absolute;
		inset: 0;
		background: linear-gradient(to top, color-mix(in srgb, var(--shade) 78%, transparent), color-mix(in srgb, var(--shade) 18%, transparent) 55%, transparent);
	}
	.over {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		min-height: 220px;
		padding: var(--s-4);
	}
	.back,
	.menu {
		position: absolute;
		top: var(--s-3);
	}
	.back {
		inset-inline-start: var(--s-3);
	}
	.menu {
		inset-inline-end: var(--s-3);
	}
	/* The round menu button sits on the cover art, so it takes the glass look. */
	.menu :global(.trigger.icon) {
		background: color-mix(in srgb, var(--shade) 45%, transparent);
		color: var(--on-art);
		-webkit-backdrop-filter: blur(8px);
		backdrop-filter: blur(8px);
	}
	.menu :global(.trigger.icon:hover),
	.menu :global(.trigger.icon[aria-expanded='true']) {
		background: color-mix(in srgb, var(--shade) 60%, transparent);
		color: var(--on-art);
	}
	/* A list without a cover picture draws on the plain surface, with plain text. */
	.hero.no-art h1 {
		color: var(--text);
		text-shadow: none;
	}
	.hero.no-art .word {
		color: var(--text-muted);
	}
	.hero.no-art .menu :global(.trigger.icon) {
		background: var(--surface-3);
		color: var(--text);
		-webkit-backdrop-filter: none;
		backdrop-filter: none;
	}
	.titles {
		margin-top: auto;
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	h1 {
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
		color: var(--on-art);
		text-shadow: 0 1px 12px color-mix(in srgb, var(--shade) 45%, transparent);
	}
	.meta {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--s-2);
	}
	.word {
		font: var(--t-footnote);
		color: var(--on-art-muted);
	}
	.count-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
		margin-top: var(--s-4);
	}
	.words {
		font: var(--t-body);
		color: var(--text-muted);
	}
	.words b {
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
		color: var(--text);
	}
	.bar-row {
		margin-top: var(--s-2);
		max-width: 420px;
	}
	/* The desktop top bar already carries the way back, so the round back button is for phones. */
	@media (min-width: 768px) {
		.back {
			display: none;
		}
	}
	@media (max-width: 767px) {
		.over {
			min-height: 190px;
		}
	}
</style>
