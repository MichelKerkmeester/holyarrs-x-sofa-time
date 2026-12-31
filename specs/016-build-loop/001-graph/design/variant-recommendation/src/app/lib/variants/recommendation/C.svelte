<!-- Variant C: the title leads and the person signs under it. Each recommendation
     is a wide card: the poster at the start, the title as the strong first line,
     and the byline with the sender's face as a quiet signature under it. Unseen
     sets a small dot by the signature. The count opens the whole list in the page
     flow under the block, so the page stays the main thing; Load more ends the
     opened list. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Head from './Head.svelte';
	import Senders from './Senders.svelte';
	import { byline, countWord, group, titleHref } from './shared.ts';
	import type { RecGroup, RecommendationProps } from './types.ts';

	let { rows, nextCursor, onloadmore, moreBusy = false, listOpen = false }: RecommendationProps = $props();

	const uid = $props.id();
	const groups = $derived(group(rows));
	const count = $derived(countWord(groups, nextCursor));
	let open = $state(false);
	// The part page draws the opened list; the real page toggles it with the count.
	const expanded = $derived(listOpen || open);
	const shown = $derived(expanded ? groups : groups.slice(0, 3));
</script>

{#snippet card(g: RecGroup)}
	<li>
		<a class="vr-card" href={titleHref(g)}>
			<img class="vr-poster" src={g.poster_path} alt="" width="64" height="96" />
			<span class="vr-col">
				<span class="vr-name">{g.name}</span>
				<span class="vr-by">
					<Senders people={g.from} size={20} />
					<span class="vr-bytext">{byline(g)}</span>
					{#if g.unseen}<span class="vr-dot" aria-hidden="true"></span>{/if}
				</span>
			</span>
		</a>
	</li>
{/snippet}

{#if groups.length > 0}
	<section class="vr-rec" aria-labelledby="{uid}-t" data-testid="recommended">
		<Head hid="{uid}-t" {count} inline expanded={expanded} onopen={() => (open = !open)} />
		<ul class="vr-list">
			{#each shown as g (g.key)}{@render card(g)}{/each}
		</ul>
		{#if expanded && nextCursor}
			<div class="vr-more">
				<Button variant="secondary" busy={moreBusy} onclick={() => onloadmore?.()}>{t('profiles.following.loadMore')}</Button>
			</div>
		{/if}
	</section>
{/if}

<style>
	/* The feed column below is 720px wide (its own raw value, no token
	   exists for a content measure); the block aligns with it. */
	.vr-rec { max-width: 720px; }
	.vr-list { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--s-2); }
	.vr-card {
		display: flex; align-items: center; gap: var(--s-3);
		min-height: var(--tap); padding: var(--s-3);
		border-radius: var(--r-panel); background: var(--surface-1); box-shadow: 0 0 0 1px var(--line);
		color: var(--text); text-decoration: none;
		transition: background var(--dur-fast) var(--ease-out);
	}
	@media (hover: hover) {
		.vr-card:hover { background: var(--surface-2); }
	}
	.vr-card:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.vr-poster { width: 64px; height: 96px; object-fit: cover; border-radius: var(--r-sm); flex: none; }
	.vr-col { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; flex: 1; }
	.vr-name { font: var(--t-headline); overflow-wrap: break-word; }
	.vr-by { display: flex; align-items: center; gap: var(--s-2); min-width: 0; color: var(--text-muted); font: var(--t-footnote); }
	.vr-bytext { min-width: 0; overflow-wrap: break-word; }
	.vr-dot { flex: none; width: var(--s-2); height: var(--s-2); border-radius: 50%; background: var(--accent); }
	.vr-more { display: flex; justify-content: center; padding-block: var(--s-4); }
</style>
