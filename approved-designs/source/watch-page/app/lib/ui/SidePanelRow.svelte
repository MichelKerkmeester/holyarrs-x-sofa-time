<script lang="ts">
	// A row of a SidePanel: a poster, a name, grey lines, and room at the end for a button or a word.
	import type { Snippet } from 'svelte';
	import Poster from './Poster.svelte';

	let { name, poster, href, lines = [], children, end }: {
		name: string;
		poster?: string | null;
		href?: string;
		/** The grey lines under the name. */
		lines?: string[];
		/** More under the lines, such as a progress bar. */
		children?: Snippet;
		end?: Snippet;
	} = $props();
</script>

<div class="p-row">
	{#if href}<a class="pic" {href} tabindex="-1" aria-hidden="true"><Poster src={poster ?? undefined} {name} /></a>{:else}<span class="pic"><Poster src={poster ?? undefined} {name} /></span>{/if}
	<div class="main">
		{#if href}<a class="name" {href}>{name}</a>{:else}<p class="name">{name}</p>{/if}
		{#each lines as line (line)}<p class="line">{line}</p>{/each}
		{@render children?.()}
	</div>
	{#if end}<div class="end">{@render end()}</div>{/if}
</div>

<style>
	.p-row { flex: var(--row-flex, none); max-height: var(--row-max, none); display: flex; gap: .75rem; align-items: flex-start; }
	.pic { flex: none; width: 2.75rem; }
	.main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: .125rem; }
	.name { color: var(--text); font: var(--t-subhead); font-weight: 600; text-decoration: none; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	a.name:hover { text-decoration: underline; }
	.line { color: var(--text-muted); font: var(--t-footnote); }
	.end { flex: none; display: flex; align-items: center; }
</style>
