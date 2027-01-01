<script lang="ts">
	// The frame of a row in a list of shows: the poster and the words on one side, the actions on the
	// other, and a bar that fills the space between them. Every list of shows uses it, so they stay alike.
	import type { Snippet } from 'svelte';
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import Poster from '#lib/ui/Poster.svelte';
	import ProgressBar from '#lib/ui/ProgressBar.svelte';
	import { progressPercent } from '#lib/mediafiles/watch-view.ts';

	let {
		name,
		href,
		poster,
		watched,
		total,
		testid,
		words,
		lead,
		end
	}: {
		name: string;
		/** Without an address the poster and the name are not links. */
		href?: string;
		poster?: string | null;
		watched?: number;
		total?: number;
		testid?: string;
		/** The lines under the name. */
		words: Snippet;
		/** The main button, which has one width in every row. */
		lead: Snippet;
		/** The round buttons after it. */
		end?: Snippet;
	} = $props();
</script>

<article class="row" data-testid={testid}>
	<svelte:element this={href ? 'a' : 'span'} class="pic" {href} tabindex={href ? -1 : undefined} aria-hidden="true">
		<Poster src={poster ?? undefined} {name} />
	</svelte:element>
	<div class="main">
		<svelte:element this={href ? 'a' : 'span'} class="name" {href}>{name}</svelte:element>
		{@render words()}
	</div>
	{#if total && watched !== undefined}
		<div class="progress">
			<p class="facts"><span>{tn('watch.hero.episodesLeft', total - watched)}</span><span>{t('watch.hero.ofTotal', { watched, total })}</span></p>
			<ProgressBar value={progressPercent(watched, total)} label={t('watch.hero.progress', { watched, total })} size="sm" tone="neutral" />
		</div>
	{/if}
	<div class="end">
		<div class="lead">{@render lead()}</div>
		{@render end?.()}
	</div>
</article>

<style>
	.row {
		position: relative;
		display: grid;
		grid-template-columns: 3.5rem minmax(0, 1.35fr) minmax(8rem, 1fr) auto;
		grid-template-areas: 'pic main progress end';
		align-items: center;
		/* The first button has one width in every state, so all bars and buttons stand in line. */
		column-gap: 1rem;
		padding: .75rem 1rem;
		content-visibility: auto;
		/* A row out of view keeps its height, so the page never jumps when it comes near. */
		contain-intrinsic-block-size: auto 5.25rem;
	}
	.row:not(:first-child)::before { content: ''; position: absolute; inset-block-start: 0; inset-inline: 1rem; height: 1px; background: var(--line); }
	.pic { grid-area: pic; display: block; }
	.main { grid-area: main; min-width: 0; display: flex; flex-direction: column; gap: .25rem; }
	/* The tap area of the name reaches 44px on a phone without moving the lines apart. */
	.name {
		align-self: flex-start;
		max-width: 100%;
		padding-block: .75rem;
		margin-block: -.75rem;
		color: var(--text);
		font: var(--t-headline);
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	a.name:hover { text-decoration: underline; }
	.name:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
	/* Without weight of its own, so a list can restyle one line. */
	.main :global(:where(p)) { color: var(--text-muted); font: var(--t-subhead); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.main :global(b) { margin-inline-end: .25rem; color: var(--text); font-weight: 600; }
	.progress { grid-area: progress; min-width: 0; display: flex; flex-direction: column; gap: .5rem; }
	.facts { display: flex; justify-content: space-between; gap: .75rem; color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; white-space: nowrap; }
	/* Room for the button and two round ones, so bars and buttons line up in lists that have fewer. */
	.end { grid-area: end; display: flex; align-items: center; gap: .5rem; min-width: 14rem; }
	.lead { display: grid; min-width: 9rem; }
	/* Alone it takes the room of the round buttons too, so the row ends where the others end. */
	.lead:only-child { flex: 1; }
	/* In a narrow list, as on a phone, the poster stands beside everything, with the actions on the last line. */
	@container (max-width: 40rem) {
		.row {
			grid-template-columns: 5rem minmax(0, 1fr);
			grid-template-areas: 'pic main' 'pic progress' 'pic end';
			grid-template-rows: auto auto 1fr;
			align-items: start;
			gap: .625rem .75rem;
			/* A list with a third line of words sets its own height. */
			contain-intrinsic-block-size: auto var(--row-tall, 8.1875rem);
		}
		/* There is room for a long name on two lines. */
		.name { white-space: normal; overflow-wrap: anywhere; }
		.end { align-self: end; gap: .5rem; min-width: 0; }
		/* The state leads, the two round buttons close the line. */
		.lead { flex: 0 1 9rem; min-width: 0; margin-inline-end: auto; }
	}
	/* A narrow phone: a smaller poster and less side room in the button, so the longest state still fits. */
	@container (max-width: 21.5rem) {
		.row { grid-template-columns: 4rem minmax(0, 1fr); }
		.lead :global(button) { min-width: 0; padding-inline: .5rem; }
	}
</style>
