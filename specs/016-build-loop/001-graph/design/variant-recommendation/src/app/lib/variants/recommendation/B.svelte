<!-- Variant B: the person and the title are one object. Each poster carries a
     small chip on its foot with the sender's face and the byline, so a glance
     holds who and what together; the title name sits under the poster. On a
     phone the chip keeps the face and the byline moves under the title, where
     it wraps at words. Unseen sets a small dot on the chip. The three posters
     stand in a fixed grid, no sideways scrolling. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Head from './Head.svelte';
	import DrawnSheet from './DrawnSheet.svelte';
	import { byline, countWord, group, personName, titleHref } from './shared.ts';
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
		<a class="vr-cell" href={titleHref(g)}>
			<span class="vr-art">
				<img src={g.poster_path} alt="" />
				<span class="vr-chip">
					{#if g.unseen}<span class="vr-dot" aria-hidden="true"></span>{/if}
					<Avatar name={personName(g.from[0])} src={g.from[0].avatar_url || null} size={20} />
					<span class="vr-chipby">{byline(g)}</span>
				</span>
			</span>
			<span class="vr-name">{g.name}</span>
			<span class="vr-cellby">{byline(g)}</span>
		</a>
	</li>
{/snippet}

{#snippet allRows()}
	<ul class="vr-rows">
		{#each groups as g (g.key)}
			<li>
				<a class="vr-srow" href={titleHref(g)}>
					<img class="vr-sthumb" src={g.poster_path} alt="" width="40" height="60" />
					<span class="vr-scol">
						<span class="vr-sname">{g.name}</span>
						<span class="vr-sby">{byline(g)}</span>
					</span>
					{#if g.unseen}<span class="vr-sdot" aria-hidden="true"></span>{/if}
				</a>
			</li>
		{/each}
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
	/* Three poster columns that never grow past a poster's size on a wide
	   screen and shrink together on a phone. No token fits a column width. */
	.vr-grid { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 200px)); justify-content: start; gap: var(--s-3); }
	.vr-cell { display: flex; flex-direction: column; gap: var(--s-2); min-width: 0; border-radius: var(--r-card); color: var(--text); text-decoration: none; }
	.vr-art { position: relative; display: block; border-radius: var(--r-card); }
	.vr-art img {
		display: block; width: 100%; aspect-ratio: var(--poster-ratio); object-fit: cover;
		border-radius: var(--r-card); box-shadow: var(--shadow-card);
		transition: transform var(--dur) var(--ease-out), box-shadow var(--dur) var(--ease-out);
	}
	@media (hover: hover) {
		.vr-cell:hover .vr-art img { transform: translateY(var(--lift)); box-shadow: var(--shadow-lift); }
	}
	@media (prefers-reduced-motion: reduce) {
		.vr-cell:hover .vr-art img { transform: none; }
	}
	.vr-cell:focus-visible { outline: none; }
	.vr-cell:focus-visible .vr-art { box-shadow: var(--focus-ring); border-radius: var(--r-card); }
	.vr-chip {
		position: absolute; inset-inline: var(--s-2); bottom: var(--s-2);
		display: flex; align-items: center; gap: var(--s-1);
		padding: var(--s-1) var(--s-2); border-radius: var(--r-sm);
		background: var(--on-art-scrim-mid); color: var(--on-art);
		font: var(--t-caption);
	}
	.vr-chipby { min-width: 0; overflow-wrap: break-word; }
	.vr-dot { flex: none; width: var(--s-2); height: var(--s-2); border-radius: 50%; background: var(--accent); }
	.vr-name { font: var(--t-callout); font-weight: 600; overflow-wrap: break-word; }
	/* On a phone the poster columns are too narrow for the byline on the art:
	   the chip keeps the face as a small badge and the byline moves under the
	   title, where it wraps at words instead of breaking mid-word. */
	.vr-cellby { display: none; color: var(--text-muted); font: var(--t-footnote); overflow-wrap: break-word; }
	@media (max-width: 767px) {
		.vr-chip { inset-inline: auto; inset-inline-start: var(--s-2); }
		.vr-chipby { display: none; }
		.vr-cellby { display: block; }
	}
	.vr-rows { list-style: none; margin: 0; padding: 0; display: grid; gap: var(--s-2); }
	.vr-srow {
		display: flex; align-items: center; gap: var(--s-3);
		min-height: var(--tap); padding: var(--s-2) var(--s-3);
		border-radius: var(--r-btn); background: var(--surface-1); box-shadow: 0 0 0 1px var(--line);
		color: var(--text); text-decoration: none;
	}
	.vr-srow:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.vr-sthumb { width: 40px; height: 60px; object-fit: cover; border-radius: var(--r-sm); flex: none; }
	.vr-scol { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; flex: 1; }
	.vr-sname { font: var(--t-callout); font-weight: 600; overflow-wrap: break-word; }
	.vr-sby { color: var(--text-muted); font: var(--t-footnote); overflow-wrap: break-word; }
	.vr-sdot { flex: none; width: var(--s-2); height: var(--s-2); border-radius: 50%; background: var(--accent); }
</style>
