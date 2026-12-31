<!-- Variant E: the recommendation arrives like a message. Each unit shows the
     sender's face with the byline as its meta line, and under it an attached
     card, ruled at the start, that holds the poster and the title. Unseen badges
     the face with a small dot, the way a presence mark sits on a picture. -->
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

{#snippet unit(g: RecGroup)}
	<li>
		<a class="vr-unit" href={titleHref(g)}>
			<span class="vr-face">
				<Senders people={g.from} size={32} />
				{#if g.unseen}<span class="vr-dot" aria-hidden="true"></span>{/if}
			</span>
			<span class="vr-body">
				<span class="vr-meta">{byline(g)}</span>
				<span class="vr-attach">
					<img class="vr-poster" src={g.poster_path} alt="" width="48" height="72" />
					<span class="vr-name">{g.name}</span>
				</span>
			</span>
		</a>
	</li>
{/snippet}

{#snippet allRows()}
	<ul class="vr-list">
		{#each groups as g (g.key)}{@render unit(g)}{/each}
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
			{#each shown as g (g.key)}{@render unit(g)}{/each}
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
	.vr-list { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--s-3); }
	.vr-unit {
		display: flex; align-items: flex-start; gap: var(--s-3);
		min-height: var(--tap); padding: var(--s-2);
		border-radius: var(--r-card); color: var(--text); text-decoration: none;
	}
	.vr-unit:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.vr-face { position: relative; flex: none; display: inline-flex; }
	.vr-dot {
		position: absolute; bottom: 0; inset-inline-end: 0;
		width: var(--s-2); height: var(--s-2); border-radius: 50%;
		background: var(--accent); box-shadow: 0 0 0 2px var(--bg);
	}
	.vr-body { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; flex: 1; }
	.vr-meta { color: var(--text-muted); font: var(--t-footnote); overflow-wrap: break-word; }
	.vr-attach {
		display: flex; align-items: center; gap: var(--s-3);
		align-self: flex-start; max-width: 100%;
		padding: var(--s-2) var(--s-3);
		background: var(--surface-2); border-radius: var(--r-card);
		border-inline-start: var(--border-w) solid var(--line-strong);
		transition: background var(--dur-fast) var(--ease-out);
	}
	@media (hover: hover) {
		.vr-unit:hover .vr-attach { background: var(--surface-3); }
	}
	.vr-poster { width: 48px; height: 72px; object-fit: cover; border-radius: var(--r-sm); flex: none; }
	.vr-name { font: var(--t-callout); font-weight: 600; overflow-wrap: break-word; min-width: 0; }
</style>
