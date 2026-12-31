<script lang="ts">
	// The header of a list page: cover backdrop, name, badges, the watched count with its bar,
	// the sort control and the round "..." button of the owner.
	import type { Snippet } from 'svelte';
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import Badge from '#lib/ui/Badge.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Menu from '#lib/ui/Menu.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import type { ListAnswer } from './personal-lists.ts';

	let {
		list,
		watched,
		total,
		order = 'not_watched',
		onorder,
		menu,
		back = true
	}: {
		list: ListAnswer;
		watched: number;
		total: number;
		order?: 'not_watched' | 'list';
		onorder?: (order: 'not_watched' | 'list') => void;
		menu?: Snippet;
		back?: boolean;
	} = $props();

	const backdrop = $derived(list.items.find((i) => i.backdrop)?.backdrop ?? list.items.find((i) => i.poster)?.poster ?? null);
	const countWord = $derived(tn('requests.personalLists.titleCount', total));
	const pct = $derived(total > 0 ? (watched / total) * 100 : 0);
	const orderWord = $derived(order === 'not_watched' ? t('requests.personalLists.notWatchedFirst') : t('requests.personalLists.listOrder'));
</script>

<header class="hero" class:no-art={!backdrop}>
	<div class="art" aria-hidden="true">
		{#if backdrop}
			<img src={backdrop} alt="" />
			<span class="scrim"></span>
		{/if}
	</div>
	<div class="over">
		{#if back}
			<span class="back">
				<IconButton icon="back" label={t('frame.top.back')} href={to('/lists')} variant={backdrop ? 'glass' : 'tinted'} />
			</span>
		{/if}
		{#if menu}
			<span class="menu">{@render menu()}</span>
		{/if}
		<div class="titles">
			<h1>{list.name}</h1>
			<div class="meta">
				<Badge label={list.shared ? t('requests.personalLists.shared') : t('requests.personalLists.private')} on="art" />
				<span class="word">{countWord}</span>
				{#if list.shared && list.owner_name}<span class="word">{t('requests.personalLists.byName', { name: list.owner_name })}</span>{/if}
			</div>
		</div>
	</div>
</header>

{#if total > 0}
	<div class="count-row">
		<span class="words"><b>{watched} of {total}</b> {t('requests.personalLists.watchedWord')}</span>
		<Menu
			label={t('requests.personalLists.sortLabel')}
			variant="button"
			text={orderWord}
			items={[
				{ label: t('requests.personalLists.notWatchedFirst'), checked: order === 'not_watched', onselect: () => onorder?.('not_watched') },
				{ label: t('requests.personalLists.listOrder'), checked: order === 'list', onselect: () => onorder?.('list') }
			]}
			width={220}
		/>
	</div>
	<div class="bar-row">
		<ProgressBar value={pct} label={t('requests.personalLists.watchedOf', { watched, total })} />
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
		background: linear-gradient(to top, color-mix(in srgb, var(--shade, #000) 78%, transparent), color-mix(in srgb, var(--shade, #000) 18%, transparent) 55%, transparent);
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
		background: color-mix(in srgb, var(--shade, #000) 45%, transparent);
		color: var(--on-art);
		-webkit-backdrop-filter: blur(8px);
		backdrop-filter: blur(8px);
	}
	.menu :global(.trigger.icon:hover),
	.menu :global(.trigger.icon[aria-expanded='true']) {
		background: color-mix(in srgb, var(--shade, #000) 60%, transparent);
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
		text-shadow: 0 1px 12px color-mix(in srgb, var(--shade, #000) 45%, transparent);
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
