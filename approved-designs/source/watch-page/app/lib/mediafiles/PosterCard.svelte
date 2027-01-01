<script lang="ts">
	// The frame of a poster card: the poster with the check on it, the words, and the buttons on one
	// line at the foot. A show adds its progress. Shows and movies both use it, so they stay alike.
	import type { Snippet } from 'svelte';
	import Poster from '#lib/ui/Poster.svelte';

	let {
		name,
		href,
		poster,
		testid,
		check,
		words,
		progress,
		lead,
		end
	}: {
		name: string;
		/** Without an address the poster and the name are not links. */
		href?: string;
		poster?: string | null;
		testid?: string;
		/** The round button on the poster. */
		check?: Snippet;
		/** The lines under the name. */
		words: Snippet;
		/** What stands between the words and the buttons, such as the bar of a show. */
		progress?: Snippet;
		/** The main button. Without an end it fills the card. */
		lead: Snippet;
		end?: Snippet;
	} = $props();
</script>

<article class="cell" data-testid={testid}>
	<div class="art">
		<svelte:element this={href ? 'a' : 'span'} class="pic" {href} tabindex={href ? -1 : undefined} aria-hidden="true"><Poster src={poster ?? undefined} {name} /></svelte:element>
		{#if check}<span class="check">{@render check()}</span>{/if}
	</div>
	<div class="main">
		<svelte:element this={href ? 'a' : 'span'} class="name" {href}>{name}</svelte:element>
		{@render words()}
	</div>
	<div class="foot">
		{@render progress?.()}
		<div class="end">
			{@render lead()}
			{@render end?.()}
		</div>
	</div>
</article>

<style>
	/* Skipping cards out of view also cuts off what reaches past a card. The room around it keeps the
	   tap areas of its buttons whole, and moves nothing. */
	.cell { display: flex; flex-direction: column; gap: .75rem; min-width: 0; margin: -.3125rem; padding: .3125rem; content-visibility: auto; contain-intrinsic-block-size: auto var(--cell-tall, 24rem); }
	.art { position: relative; }
	.pic { display: block; }
	.check { position: absolute; inset-block-start: .625rem; inset-inline-end: .625rem; }
	/* The button is the circle of the check itself: a soft white ring until it is set, a solid white
	   circle after. The dark field keeps it clear on a white poster too, and its blur calms a busy one. */
	.check :global(.tick) {
		position: relative; width: 2.25rem; height: 2.25rem;
		border: 1px solid color-mix(in srgb, var(--on-art) 50%, transparent); background: var(--on-art-scrim-mid); background-clip: padding-box; color: var(--on-art);
		box-shadow: 0 .125rem .5rem var(--on-art-scrim-mid);
		-webkit-backdrop-filter: blur(.375rem); backdrop-filter: blur(.375rem);
	}
	/* Placed from the middle of the button, so an icon larger than its field stays centred too. */
	.check :global(.tick svg) { position: absolute; inset: 50% auto auto 50%; translate: -50% -50%; width: 1.25rem; height: 1.25rem; }
	.check :global(.tick:hover) { background: var(--on-art-scrim); }
	/* The filled icon is a circle of its own. Drawn this large it covers the button, and the check in it shows the dark field. */
	.check :global(.tick[aria-pressed='true']) { border-color: transparent; background: radial-gradient(var(--on-art-ink) 60%, transparent 62%); }
	.check :global(.tick[aria-pressed='true'] svg) { width: 2.75rem; height: 2.75rem; }
	/* The tap area is 54px and runs into the corner, without a larger circle on the poster. */
	.check :global(.tick)::before { content: ''; position: absolute; inset-block: -.625rem -.5rem; inset-inline: -.5rem -.625rem; }
	.main { min-width: 0; display: flex; flex-direction: column; gap: .125rem; }
	.name { color: var(--text); font: var(--t-headline); font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	a.name:hover { text-decoration: underline; }
	.name:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
	/* Without weight of its own, so a card can restyle one line. */
	.main :global(:where(p)) { color: var(--text-muted); font: var(--t-subhead); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.main :global(b) { margin-inline-end: .25rem; color: var(--text); font-weight: 600; }
	.foot { margin-block-start: auto; display: flex; flex-direction: column; gap: .75rem; }
	.end { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: .5rem; }
	.end > :global(:only-child) { grid-column: 1 / -1; }
	/* The button is as wide as the card allows, so its sides can give way to the longest word. */
	.end :global(.lead > .ui-pop) { min-width: 0; }
	.end :global(.lead .trigger) { min-width: 0; padding-inline: .5rem; }
</style>
