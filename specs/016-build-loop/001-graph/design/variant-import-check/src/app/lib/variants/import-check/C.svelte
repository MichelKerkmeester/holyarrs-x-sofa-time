<script lang="ts">
	// Variant C, action first: one line at the top names what comes in and holds the
	// one button. The parts stand below as a compact grid of switches, then the
	// watchlist question as two cards.
	import FileNotes from '#lib/historyimport/FileNotes.svelte';
	import { Check } from './check.svelte.ts';
	import type { ImportCheckProps } from './types.ts';
	import Head from './Head.svelte';
	import Toggle from './Toggle.svelte';
	import WatchChoice from './WatchChoice.svelte';
	import Summary from './Summary.svelte';

	let props: ImportCheckProps = $props();
	const c = new Check(props);
</script>

<div class="check">
	<Head {c} />
	<Summary {c} form="line" />

	<ul class="parts">
		{#each c.rows.filter((r) => r.available) as r (r.part)}
			<li class:out={!c.ui.choices[r.part]}>
				<span class="txt">
					<span class="first"><span class="count">{c.num(r.count)}</span> <span class="pname">{c.label(r.part)}</span></span>
					{#if c.subline(r)}<span class="sub">{c.subline(r)}</span>{/if}
				</span>
				<Toggle bind:checked={c.ui.choices[r.part]} label={c.label(r.part)} testid="hi-part-{r.part}" />
			</li>
		{/each}
	</ul>
	{#if c.notShared.length}<p class="quiet">{c.notSharedLine}</p>{/if}

	{#if c.watchOn}<div class="block"><WatchChoice {c} form="cards" /></div>{/if}
	{#if c.notes}<FileNotes notes={c.notes} />{/if}
</div>

<style>
	.check { container-type: inline-size; }
	.parts { display: grid; grid-template-columns: minmax(0, 1fr); column-gap: var(--s-8); margin: var(--s-5) 0 0; padding: 0; list-style: none; }
	.parts li { display: flex; align-items: center; gap: var(--s-3); min-height: var(--s-16); padding-block: var(--s-2); border-bottom: var(--border-w) solid var(--line); }
	.txt { flex: 1; min-width: 0; }
	.first { display: flex; align-items: baseline; gap: var(--s-2); flex-wrap: wrap; }
	.count { color: var(--text); font: var(--t-title2); letter-spacing: var(--t-title2-track); font-variant-numeric: tabular-nums; }
	.pname { color: var(--text); font: var(--t-headline); }
	.sub { display: block; margin-top: var(--s-1); color: var(--text-muted); font: var(--t-subhead); overflow-wrap: anywhere; }
	.out .count, .out .pname { color: var(--text-muted); }
	.quiet { margin: var(--s-3) 0 0; color: var(--text-muted); font: var(--t-subhead); }
	.block { margin-top: var(--s-6); }

	@container (min-width: 620px) {
		.parts { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
</style>
