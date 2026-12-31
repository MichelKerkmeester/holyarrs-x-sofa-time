<!-- Variant E: a centred stack, like a cover page that earns a pause before the
     list. The cover large and centred, the name under it, the facts on one centred
     line, the watched line with its bar centred, and the sort with the round menu
     as one centred row. On a wide page the column stays narrow and centred, so a
     short name leaves symmetric air instead of a hole at one side. -->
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
	{#if back}<span class="back"><HeroBack tone="surface" /></span>{/if}
	<div class="col">
		{#if cover}
			<span class="art {cover.kind}"><img src={cover.src} alt="" /></span>
		{/if}
		<h1>{list.name}</h1>
		<div class="meta">
			<Badge label={badgeWord} />
			<span class="word">{countWord}</span>
			{#if list.shared && list.owner_name}<span class="word">{t('requests.personalLists.byName', { name: list.owner_name })}</span>{/if}
		</div>
		<span class="wl"><WatchedLine {watched} {total} align="center" /></span>
		<div class="actions">
			<SortControl {order} {onorder} />
			<HeroMenu {onmenu} />
		</div>
	</div>
</header>

<style>
	.hero {
		display: flex;
		flex-direction: column;
		align-items: center;
		min-width: 0;
	}
	.back {
		display: flex;
		align-self: flex-start;
	}
	.col {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		max-width: 640px;
		text-align: center;
	}
	.art {
		display: block;
		border-radius: var(--r-panel);
		overflow: hidden;
		background: var(--surface-2);
		box-shadow: var(--shadow-card);
	}
	.art.wide {
		width: min(100%, 420px);
		aspect-ratio: var(--wide-ratio);
	}
	.art.poster {
		height: 240px;
		aspect-ratio: var(--poster-ratio);
	}
	.art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	h1 {
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
		color: var(--text);
	}
	.meta {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: var(--s-2);
	}
	.word {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.wl {
		display: block;
		width: 100%;
	}
	.actions {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--s-3);
	}
	@media (min-width: 768px) {
		.art.wide {
			width: min(100%, 560px);
		}
		.art.poster {
			height: 300px;
		}
		h1 {
			font: var(--t-large-title);
			letter-spacing: var(--t-large-title-track);
		}
	}
</style>
