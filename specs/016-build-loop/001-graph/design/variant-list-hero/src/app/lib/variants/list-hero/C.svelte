<!-- Variant C: the cover dissolves into a soft wash of its own colours behind the
     whole head, so the ground comes from the artwork instead of a dark block.
     The name large on the wash, the facts under it, the watched line with its bar,
     and the sort with the round menu offered in the open as one row of controls.
     Without a cover the head sits on a plain surface, quiet and complete. -->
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

<header class="hero" class:no-art={!cover}>
	{#if cover}
		<span class="wash" aria-hidden="true"><img src={cover.src} alt="" /></span>
		<span class="veil" aria-hidden="true"></span>
	{/if}
	<div class="over">
		{#if back}<span class="back"><HeroBack tone="surface" /></span>{/if}
		<h1>{list.name}</h1>
		<div class="meta">
			<Badge label={badgeWord} />
			<span class="word">{countWord}</span>
			{#if list.shared && list.owner_name}<span class="word">{t('requests.personalLists.byName', { name: list.owner_name })}</span>{/if}
		</div>
		<span class="wl"><WatchedLine {watched} {total} /></span>
		<div class="actions">
			<SortControl {order} {onorder} />
			<HeroMenu {onmenu} />
		</div>
	</div>
</header>

<style>
	.hero {
		position: relative;
		border-radius: var(--r-panel);
		overflow: hidden;
		background: var(--surface-2);
	}
	/* The picture, blurred past recognition, gives the ground its colour. */
	.wash {
		position: absolute;
		inset: 0;
	}
	.wash img {
		position: absolute;
		inset: -10%;
		width: 120%;
		height: 120%;
		object-fit: cover;
		filter: blur(40px) saturate(1.6);
	}
	/* A veil of the page colour keeps the words readable in both themes. */
	.veil {
		position: absolute;
		inset: 0;
		background: linear-gradient(to bottom, color-mix(in srgb, var(--bg) 52%, transparent), color-mix(in srgb, var(--bg) 70%, transparent));
	}
	.over {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		padding: var(--s-5);
	}
	.back {
		display: flex;
		margin-bottom: var(--s-1);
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
	.wl {
		display: block;
		max-width: 420px;
	}
	.actions {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--s-3);
	}
	/* The sort reads as an open chip among the actions. */
	.actions :global(.trigger.button) {
		border-radius: var(--r-pill);
	}
	@media (min-width: 768px) {
		.over {
			padding: var(--s-6) var(--s-8);
		}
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
