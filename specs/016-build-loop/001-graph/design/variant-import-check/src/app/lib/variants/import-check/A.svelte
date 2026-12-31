<script lang="ts">
	// Variant A, one card: the whole step is one card. Each part is a row with its
	// count and a tick box at the end, the watchlist question opens right under the
	// watchlist row, and the card ends in the summary and the one action.
	import FileNotes from '#lib/historyimport/FileNotes.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { Check } from './check.svelte.ts';
	import type { ImportCheckProps } from './types.ts';
	import Head from './Head.svelte';
	import Tick from './Tick.svelte';
	import WatchChoice from './WatchChoice.svelte';
	import Summary from './Summary.svelte';

	let props: ImportCheckProps = $props();
	const c = new Check(props);
</script>

<div class="check">
	<Head {c} />

	<div class="card1">
		<ul class="plist">
			{#each c.rows as r (r.part)}
				<li class:off={!r.available}>
					<div class="sumrow">
						<span class="ico" class:on={r.available && c.ui.choices[r.part]}><Icon name={c.icon(r.part)} size={18} /></span>
						<span class="txt">
							<span class="pname">{c.label(r.part)}</span>
							{#if c.subline(r)}<span class="sub">{c.subline(r)}</span>{/if}
						</span>
						{#if r.available}
							<span class="count">{c.num(r.count)}</span>
							<Tick bind:checked={c.ui.choices[r.part]} label={c.label(r.part)} testid="hi-part-{r.part}" />
						{:else}
							<span class="gap" aria-hidden="true"></span>
						{/if}
					</div>
					{#if r.part === 'watchlist' && c.watchOn}
						<div class="nest"><WatchChoice {c} form="rows" /></div>
					{/if}
				</li>
			{/each}
		</ul>
		{#if c.notes}<div class="notes"><FileNotes notes={c.notes} /></div>{/if}
		<div class="foot1"><Summary {c} form="bar" /></div>
	</div>
</div>

<style>
	.check { container-type: inline-size; }
	.card1 { border: var(--border-w) solid var(--line); border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--shadow-card); overflow: hidden; }
	.plist { margin: 0; padding: 0; list-style: none; }
	.plist li + li { border-top: var(--border-w) solid var(--line); }
	.sumrow { display: flex; align-items: center; gap: var(--s-3); min-height: var(--s-16); padding: var(--s-2) var(--s-4); }
	.off .sumrow { min-height: var(--tap); opacity: var(--disabled-opacity); }
	.ico { display: grid; place-items: center; flex: none; width: var(--s-8); height: var(--s-8); border-radius: var(--r-btn); background: var(--surface-2); color: var(--text-muted); }
	.ico.on { background: var(--accent-soft); color: var(--accent-text); }
	.txt { flex: 1; min-width: 0; }
	.pname { display: block; color: var(--text); font: var(--t-headline); }
	.sub { display: block; margin-top: var(--s-1); color: var(--text-muted); font: var(--t-subhead); overflow-wrap: anywhere; }
	.count { color: var(--text); font: var(--t-title3); font-variant-numeric: tabular-nums; }
	.gap { width: var(--s-6); }
	/* The question hangs under its part, on a rail that starts at the icon. */
	.nest { margin-block-end: var(--s-4); margin-inline: calc(var(--s-4) + var(--s-4)) var(--s-4); padding-inline-start: var(--s-4); border-inline-start: 2px solid var(--line-strong); }
	.nest :global(.wlhead h2) { font: var(--t-headline); }
	.nest :global(.wlcount) { display: none; }
	.nest :global(.wlnote) { margin-top: var(--s-1); font: var(--t-subhead); }
	.notes { border-top: var(--border-w) solid var(--line); }
	.notes :global(.notes) { margin: 0; border: 0; border-radius: 0; box-shadow: none; }
	.foot1 { padding: var(--s-4); border-top: var(--border-w) solid var(--line); background: var(--surface-2); }
	.foot1 :global(.keeps), .foot1 :global(.shield) { font: var(--t-subhead); }
</style>
