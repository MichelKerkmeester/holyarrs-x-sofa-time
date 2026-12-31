<script lang="ts">
	// Variant B, number tiles: each shared part is one tile with a large count, and
	// the whole tile is its tick box. The tiles stretch to fill every row, so none
	// stands alone beside a gap. Parts the source does not share fold into one line.
	import FileNotes from '#lib/historyimport/FileNotes.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { Check } from './check.svelte.ts';
	import type { ImportCheckProps } from './types.ts';
	import Head from './Head.svelte';
	import WatchChoice from './WatchChoice.svelte';
	import Summary from './Summary.svelte';

	let props: ImportCheckProps = $props();
	const c = new Check(props);
</script>

<div class="check">
	<Head {c} />

	<ul class="tiles">
		{#each c.rows.filter((r) => r.available) as r (r.part)}
			<li>
				<label class="tile">
					<input type="checkbox" bind:checked={c.ui.choices[r.part]} aria-label={c.label(r.part)} data-testid="hi-part-{r.part}" />
					<span class="top">
						<Icon name={c.icon(r.part)} size={20} />
						<span class="box" aria-hidden="true"><Icon name="check" size={12} /></span>
					</span>
					<span class="num">{c.num(r.count)}</span>
					<span class="pname">{c.label(r.part)}</span>
					{#if c.subline(r)}<span class="sub">{c.subline(r)}</span>{/if}
				</label>
			</li>
		{/each}
	</ul>
	{#if c.notShared.length}<p class="quiet">{c.notSharedLine}</p>{/if}

	{#if c.watchOn}<div class="block"><WatchChoice {c} form="cards" /></div>{/if}
	{#if c.notes}<FileNotes notes={c.notes} />{/if}
	<div class="end"><Summary {c} form="bar" /></div>
</div>

<style>
	.check { container-type: inline-size; }
	.tiles { display: flex; flex-wrap: wrap; gap: var(--s-3); margin: 0; padding: 0; list-style: none; }
	.tiles li { display: flex; flex: 1 1 calc(50% - var(--s-3)); min-width: 0; }
	.tile { position: relative; display: flex; flex-direction: column; flex: 1; min-width: 0; padding: var(--s-4); border: 2px solid var(--line); border-radius: var(--r-panel); background: var(--surface-1); color: var(--text-muted); cursor: pointer; transition: border-color var(--dur-fast) var(--ease-out), background var(--dur-fast) var(--ease-out); }
	.tile:hover { border-color: var(--line-strong); }
	.tile:has(input:checked) { border-color: var(--accent); background: var(--accent-soft); }
	.tile:has(input:focus-visible) { box-shadow: var(--focus-ring); }
	input { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
	.top { display: flex; align-items: center; justify-content: space-between; }
	.box { display: grid; place-items: center; width: var(--s-5); height: var(--s-5); border: var(--border-w) solid var(--line-strong); border-radius: 50%; background: var(--surface-1); color: transparent; }
	input:checked ~ .top .box { border-color: var(--accent-fill); background: var(--accent-fill); color: var(--text-on-red); }
	.num { margin-top: var(--s-4); color: var(--text); font: var(--t-large-title); letter-spacing: var(--t-large-title-track); font-variant-numeric: tabular-nums; }
	input:not(:checked) ~ .num { color: var(--text-muted); }
	.pname { color: var(--text); font: var(--t-headline); }
	.sub { margin-top: var(--s-1); font: var(--t-subhead); overflow-wrap: anywhere; }
	.quiet { margin: var(--s-3) 0 0; color: var(--text-muted); font: var(--t-subhead); }
	.block { margin-top: var(--s-6); }
	.end { margin-top: var(--s-6); padding-top: var(--s-5); border-top: var(--border-w) solid var(--line); }

	@container (min-width: 620px) {
		.tiles li { flex: 1 1 0; min-width: 136px; }
	}
</style>
