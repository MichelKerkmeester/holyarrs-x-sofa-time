<!-- The present recommendation block, drawn so the owner can lay it beside the
     five new forms. The shelf, the cards, the dot and the sheet rows are the
     present ones; only the data comes from the props every form shares, so the
     part page shows the same states for now as for the new forms. The real
     Following page still renders the present component itself. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Shelf from '#lib/ui/Shelf.svelte';
	import PosterCard from '#lib/ui/PosterCard.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import DrawnSheet from './DrawnSheet.svelte';
	import { byline, countWord, group, titleHref } from './shared.ts';
	import type { RecGroup, RecommendationProps } from './types.ts';

	let { rows, nextCursor, onloadmore, moreBusy = false, listOpen = false }: RecommendationProps = $props();

	const groups = $derived(group(rows));
	const shown = $derived(groups.slice(0, 3));
	const count = $derived(countWord(groups, nextCursor));
	let allOpen = $state(false);
</script>

{#snippet allRows()}
	<div class="rc-all">
		{#each groups as g (g.key)}
			<a class="rc-row" href={titleHref(g)}>
				<img src={g.poster_path} alt="" />
				<span class="rc-who">
					<b>{g.name}</b>
					<span class="rc-by">{byline(g)}</span>
				</span>
				{#if g.unseen}<span class="rc-dot" aria-hidden="true"></span>{/if}
			</a>
		{/each}
	</div>
{/snippet}

{#snippet moreButton()}
	{#if nextCursor}
		<Button variant="secondary" busy={moreBusy} onclick={() => onloadmore?.()}>{t('profiles.following.loadMore')}</Button>
	{/if}
{/snippet}

{#if groups.length > 0}
	<section class="rc" data-testid="recommended">
		<Shelf title={t('profiles.recommend.toYou')} seeAll={count} onseeall={() => (allOpen = true)} items={shown} key={(g: RecGroup) => g.key} item="150px">
			{#snippet card(g: RecGroup)}
				<div class="rc-card">
					<PosterCard title={g.name} href={titleHref(g)} image={g.poster_path} subtitle={byline(g)} kind={g.kind as 'movie' | 'show'} />
					{#if g.unseen}<span class="rc-dot" aria-hidden="true"></span>{/if}
				</div>
			{/snippet}
		</Shelf>
	</section>

	{#if listOpen}
		<DrawnSheet title={t('profiles.recommend.toYou')}>
			{@render allRows()}
			{#snippet footer()}{@render moreButton()}{/snippet}
		</DrawnSheet>
	{:else}
		<Sheet bind:open={allOpen} title={t('profiles.recommend.toYou')} size="sm">
			{@render allRows()}
			{#snippet footer()}{@render moreButton()}{/snippet}
		</Sheet>
	{/if}
{/if}

<style>
	/* The present look, with the raw gaps and paddings read from the tokens. */
	.rc { padding-block-end: var(--s-2); }
	.rc-card { position: relative; }
	.rc-dot { position: absolute; top: 6px; inset-inline-start: 6px; width: 10px; height: 10px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 2px var(--bg); }
	.rc-all { display: grid; gap: var(--s-2); }
	.rc-row { position: relative; display: flex; align-items: center; gap: var(--s-3); min-height: var(--tap); padding: var(--s-2) var(--s-3); border-radius: var(--r-btn); background: var(--surface-1); box-shadow: 0 0 0 1px var(--line); color: var(--text); text-decoration: none; }
	.rc-row img { width: 40px; height: 60px; object-fit: cover; border-radius: var(--r-sm); flex: none; }
	.rc-who { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; flex: 1; }
	.rc-who b { font: var(--t-callout); font-weight: 600; }
	.rc-by { color: var(--text-muted); font: var(--t-footnote); }
	.rc-row .rc-dot { position: static; box-shadow: none; flex: none; }
</style>
