<!-- Variant D: a full-width still fades into the page without a hard edge, and the
     words wait under it on plain ground. The badge, count and maker ride as small
     chips, the title is big, the watched fact is said once in plain sight with its
     bar inline at the end of the line, and the sort with the round menu sit in one
     row under. Without a cover the words simply start at the top. -->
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
	{#if cover}
		<span class="still {cover.kind}"><img src={cover.src} alt="" /></span>
		{#if back}<span class="back over"><HeroBack tone="art" /></span>{/if}
	{/if}
	<div class="under">
		{#if !cover && back}<span class="back inline"><HeroBack tone="surface" /></span>{/if}
		<div class="chips">
			<Badge label={badgeWord} />
			<Badge label={countWord} />
			{#if list.shared && list.owner_name}<Badge label={t('requests.personalLists.byName', { name: list.owner_name })} />{/if}
		</div>
		<h1>{list.name}</h1>
		<WatchedLine {watched} {total} layout="inline" />
		<div class="actions">
			<SortControl {order} {onorder} />
			<HeroMenu {onmenu} />
		</div>
	</div>
</header>

<style>
	.hero {
		position: relative;
		min-width: 0;
	}
	/* The still ends without a hard edge: a mask fades its bottom into the page.
	   The width is explicit, so a max-height caps the height without shrinking
	   the picture to the side. */
	.still {
		display: block;
		width: 100%;
		aspect-ratio: var(--wide-ratio);
		max-height: 320px;
		border-radius: var(--r-panel) var(--r-panel) 0 0;
		overflow: hidden;
		-webkit-mask-image: linear-gradient(to bottom, black 58%, transparent 97%);
		mask-image: linear-gradient(to bottom, black 58%, transparent 97%);
	}
	.still img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	/* A poster is tall: it stands whole and centred, and the fade still softens
	   its bottom into the page. */
	.still.poster {
		display: flex;
		justify-content: center;
		aspect-ratio: auto;
		height: 300px;
	}
	.still.poster img {
		width: auto;
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-card);
	}
	.back.over {
		position: absolute;
		top: var(--s-3);
		inset-inline-start: var(--s-3);
	}
	.under {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
		padding-top: var(--s-2);
	}
	.back.inline {
		display: flex;
	}
	.chips {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--s-2);
	}
	h1 {
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
		color: var(--text);
	}
	.actions {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
	}
	@media (min-width: 768px) {
		h1 {
			font: var(--t-large-title);
			letter-spacing: var(--t-large-title-track);
		}
		/* The controls stay together at the start, not one alone at the far end. */
		.actions {
			justify-content: flex-start;
		}
	}
</style>
