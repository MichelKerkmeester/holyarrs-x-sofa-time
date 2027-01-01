<script lang="ts">
	// A panel of the side column: a title with a count, rows, and a quiet link to the rest.
	// Downloading, Dropped and Movies to watch all stand in this one part, with SidePanelRow for a row.
	import type { Snippet } from 'svelte';

	let {
		title,
		note,
		more,
		moreLabel,
		href,
		onmore,
		beside = false,
		grow = false,
		testid,
		children
	}: {
		title: string;
		/** The grey words after the title, such as a count. */
		note: string;
		/** The words of the link, and a longer name for a screen reader. */
		more: string;
		moreLabel?: string;
		/** Where the link goes. Without it, onmore opens a dialog. */
		href?: string;
		onmore?: () => void;
		/** The link beside the title in place of the foot, for a phone. */
		beside?: boolean;
		/** The panel fills a taller column: the rows share the room up to a limit and the link stays at the foot. */
		grow?: boolean;
		testid?: string;
		children?: Snippet;
	} = $props();
</script>

{#snippet link()}
	{#if href}<a class="more" class:beside {href} aria-label={moreLabel}>{more}</a>{:else}<button type="button" class="more" class:beside aria-label={moreLabel} aria-haspopup="dialog" onclick={onmore}>{more}</button>{/if}
{/snippet}

<aside class="panel" class:tall={grow} aria-label={title} data-testid={testid}>
	<div class="head">
		<h2>{title}</h2>
		<span class="note">{note}</span>
		{#if beside}{@render link()}{/if}
	</div>
	{@render children?.()}
	{#if !beside}{@render link()}{/if}
</aside>

<style>
	.panel { display: flex; flex-direction: column; gap: .75rem; padding: 1rem; border: 1px solid var(--line); border-radius: var(--r-card); background: var(--surface-1); box-shadow: var(--shadow-rest); }
	.tall { --row-flex: 1 0 auto; --row-max: 7rem; flex: 1 0 auto; }
	.head { display: flex; align-items: baseline; gap: .5rem; }
	h2 { margin: 0; font: var(--t-headline); font-weight: 600; }
	.note { color: var(--text-muted); font: var(--t-footnote); }
	.more { position: relative; align-self: flex-start; padding: 0; border: 0; background: none; color: var(--text-muted); font: var(--t-footnote); font-weight: 600; text-align: start; text-decoration: none; cursor: pointer; }
	.more:not(.beside) { margin-block-start: auto; }
	/* The tap area reaches past the words, without a taller panel. */
	.more::after { content: ''; position: absolute; inset: -.75rem -.5rem; }
	.beside { margin-inline-start: auto; align-self: auto; }
	.more:hover { text-decoration: underline; color: var(--text); }
	.more:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: .25rem; }
</style>
