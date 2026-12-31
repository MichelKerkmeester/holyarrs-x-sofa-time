<!-- Variant A: on a wide page the head is a tall panel at the start edge, beside the
     rows instead of over them, so the rows start at the top. Cover on top of the
     panel, name, facts, watched line and actions stacked under it. On a phone it
     folds into one card with the cover on top and the words under it. -->
<script lang="ts">
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import Badge from '#lib/ui/Badge.svelte';
	import type { ListHeroProps } from './types.ts';
	import { coverOf } from './parts.ts';
	import SortControl from './SortControl.svelte';
	import WatchedLine from './WatchedLine.svelte';
	import HeroBack from './HeroBack.svelte';
	import HeroMenu from './HeroMenu.svelte';

	let { list, watched, total, order = 'not_watched', onorder, onmenu, back = true }: ListHeroProps = $props();

	const cover = $derived(coverOf(list));
	const countWord = $derived(tn('requests.personalLists.titleCount', total));
	const badgeWord = $derived(list.shared ? t('requests.personalLists.shared') : t('requests.personalLists.private'));
</script>

<header class="hero">
	<div class="panel">
		{#if cover}
			<span class="art {cover.kind}"><img src={cover.src} alt="" /></span>
			{#if back}<span class="back over"><HeroBack tone="art" /></span>{/if}
		{/if}
		<div class="body">
			{#if !cover && back}<span class="back inline"><HeroBack tone="surface" /></span>{/if}
			<h1>{list.name}</h1>
			<div class="meta">
				<Badge label={badgeWord} />
				<span class="word">{countWord}</span>
				{#if list.shared && list.owner_name}<span class="word">{t('requests.personalLists.byName', { name: list.owner_name })}</span>{/if}
			</div>
			<WatchedLine {watched} {total} />
			<div class="actions">
				<SortControl {order} {onorder} />
				<HeroMenu {onmenu} />
			</div>
		</div>
	</div>
</header>

<style>
	.hero {
		min-width: 0;
	}
	.panel {
		position: relative;
		display: flex;
		flex-direction: column;
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		overflow: hidden;
		background: var(--surface-1);
	}
	/* A wide still fills the frame. A poster is tall, so it stands whole and
	   centred on the ground band instead of being cropped at its faces. */
	.art {
		display: block;
		width: 100%;
		aspect-ratio: var(--wide-ratio);
		max-height: 300px;
		background: var(--surface-2);
	}
	.art.poster {
		display: flex;
		justify-content: center;
		aspect-ratio: auto;
		height: 260px;
	}
	.art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.art.poster img {
		width: auto;
		aspect-ratio: var(--poster-ratio);
	}
	.back.over {
		position: absolute;
		top: var(--s-3);
		inset-inline-start: var(--s-3);
	}
	.body {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
		padding: var(--s-4);
	}
	h1 {
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
		color: var(--text);
	}
	.meta {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--s-2);
	}
	.word {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.actions {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: var(--s-3);
	}
	/* A wide page: the panel stands beside the rows, which start at the top. */
	@media (min-width: 1100px) {
		.hero {
			float: inline-start;
			width: 340px;
			margin-inline-end: var(--s-6);
			margin-block-end: var(--s-4);
		}
		h1 {
			font: var(--t-title2);
			letter-spacing: var(--t-title2-track);
		}
	}
</style>
