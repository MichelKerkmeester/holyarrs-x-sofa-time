<!-- Variant A: the person leads. Each recommendation is a row that reads like
a note from someone: the sender's face pile first, the byline under it, the
title as the strong line, and the poster as the object handed over at the end.
Unseen tints the row softly and sets a small dot by the byline. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Head from './Head.svelte';
	import Senders from './Senders.svelte';
	import DrawnSheet from './DrawnSheet.svelte';
	import { byline, countWord, group, titleHref } from './shared.ts';
	import type { RecGroup, RecommendationProps } from './types.ts';

	let { rows, nextCursor, onloadmore, moreBusy = false, listOpen = false }: RecommendationProps = $props();

	const uid = $props.id();
	const groups = $derived(group(rows));
	const shown = $derived(groups.slice(0, 3));
	const count = $derived(countWord(groups, nextCursor));
	let allOpen = $state(false);
</script>

{#snippet row(g: RecGroup)}
	<li>
		<a class="vr-row" class:unseen={g.unseen} href={titleHref(g)}>
			<Senders people={g.from} size={40} />
			<span class="vr-col">
				<span class="vr-by">
					{byline(g)}
					{#if g.unseen}<span class="vr-dot" aria-hidden="true"></span>{/if}
				</span>
				<span class="vr-name">{g.name}</span>
			</span>
			<img class="vr-poster" src={g.poster_path} alt="" width="40" height="60" />
		</a>
	</li>
{/snippet}

{#snippet allRows()}
	<ul class="vr-list">
		{#each groups as g (g.key)}{@render row(g)}{/each}
	</ul>
{/snippet}

{#snippet moreButton()}
	{#if nextCursor}
		<Button variant="secondary" busy={moreBusy} onclick={() => onloadmore?.()}>{t('profiles.following.loadMore')}</Button>
	{/if}
{/snippet}

{#if groups.length > 0}
	<section class="vr-rec" aria-labelledby="{uid}-t" data-testid="recommended">
		<Head hid="{uid}-t" {count} onopen={() => (allOpen = true)} />
		<ul class="vr-list">
			{#each shown as g (g.key)}{@render row(g)}{/each}
		</ul>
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
	/* The feed column below is 720px wide (its own raw value, no token
	   exists for a content measure); the block aligns with it. */
	.vr-rec { max-width: 720px; }
	.vr-list { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--s-2); }
	.vr-row {
		display: flex; align-items: center; gap: var(--s-3);
		min-height: var(--tap); padding: var(--s-2) var(--s-3);
		border-radius: var(--r-panel); background: var(--surface-1);
		box-shadow: 0 0 0 1px var(--line);
		color: var(--text); text-decoration: none;
		transition: transform var(--dur) var(--ease-out), box-shadow var(--dur) var(--ease-out);
	}
	.vr-row.unseen { background: var(--accent-soft); }
	@media (hover: hover) {
		.vr-row:hover { transform: translateY(var(--lift)); box-shadow: var(--shadow-lift); }
	}
	@media (prefers-reduced-motion: reduce) {
		.vr-row:hover { transform: none; }
	}
	.vr-row:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.vr-col { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; flex: 1; }
	.vr-by { display: inline-flex; align-items: center; gap: var(--s-2); color: var(--text-muted); font: var(--t-footnote); overflow-wrap: break-word; }
	.vr-name { font: var(--t-callout); font-weight: 600; overflow-wrap: break-word; }
	.vr-dot { flex: none; width: var(--s-2); height: var(--s-2); border-radius: 50%; background: var(--accent); }
	.vr-poster { width: 40px; height: 60px; object-fit: cover; border-radius: var(--r-sm); flex: none; }
</style>
