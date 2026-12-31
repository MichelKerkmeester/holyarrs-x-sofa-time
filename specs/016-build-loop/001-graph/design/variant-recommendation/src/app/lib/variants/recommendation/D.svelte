<!-- Variant D: the quiet answer. Each recommendation is a small recessed card
     in a two-column grid on a wide screen and one column on a phone: a small
     poster, the title, and the byline with the sender's face. Unseen sets a
     small dot on the poster corner. Nothing raises its voice above the feed. -->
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

{#snippet cell(g: RecGroup)}
	<li>
		<a class="vr-mini" href={titleHref(g)}>
			<span class="vr-thumb">
				<img src={g.poster_path} alt="" width="40" height="60" />
				{#if g.unseen}<span class="vr-dot" aria-hidden="true"></span>{/if}
			</span>
			<span class="vr-col">
				<span class="vr-name">{g.name}</span>
				<span class="vr-by">
					<Senders people={g.from} size={20} />
					<span class="vr-bytext">{byline(g)}</span>
				</span>
			</span>
		</a>
	</li>
{/snippet}

{#snippet allRows()}
	<ul class="vr-rows">
		{#each groups as g (g.key)}{@render cell(g)}{/each}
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
		<ul class="vr-grid">
			{#each shown as g (g.key)}{@render cell(g)}{/each}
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
	/* As many quiet columns as fit, one on a phone. No token fits a column width. */
	.vr-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: var(--s-2); }
	.vr-rows { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--s-2); }
	.vr-mini {
		display: flex; align-items: center; gap: var(--s-3);
		min-height: var(--tap); padding: var(--s-2);
		border-radius: var(--r-card); background: var(--surface-2);
		color: var(--text); text-decoration: none;
		transition: background var(--dur-fast) var(--ease-out);
	}
	@media (hover: hover) {
		.vr-mini:hover { background: var(--surface-3); }
	}
	.vr-mini:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.vr-thumb { position: relative; flex: none; display: block; }
	.vr-thumb img { display: block; width: 40px; height: 60px; object-fit: cover; border-radius: var(--r-sm); }
	.vr-dot {
		position: absolute; top: var(--s-1); inset-inline-start: var(--s-1);
		width: var(--s-2); height: var(--s-2); border-radius: 50%;
		background: var(--accent); box-shadow: 0 0 0 2px var(--surface-2);
	}
	.vr-col { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; flex: 1; }
	.vr-name { font: var(--t-callout); font-weight: 600; overflow-wrap: break-word; }
	.vr-by { display: flex; align-items: center; gap: var(--s-2); min-width: 0; color: var(--text-muted); font: var(--t-footnote); }
	.vr-bytext { min-width: 0; overflow-wrap: break-word; }
</style>
