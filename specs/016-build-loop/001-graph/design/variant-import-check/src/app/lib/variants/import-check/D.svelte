<script lang="ts">
	// Variant D, chips: every part is one pill to press on or off, so the whole
	// step fits on one screen. The detail lines of the parts stand together in a
	// short list under the pills, then the watchlist question and the action,
	// all in one narrow centred column.
	import FileNotes from '#lib/historyimport/FileNotes.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import { Check } from './check.svelte.ts';
	import type { ImportCheckProps } from './types.ts';
	import Head from './Head.svelte';
	import WatchChoice from './WatchChoice.svelte';
	import Summary from './Summary.svelte';

	let props: ImportCheckProps = $props();
	const c = new Check(props);
	const open = $derived(c.rows.filter((r) => r.available));
	const detailed = $derived(open.filter((r) => c.subline(r)));
</script>

<div class="check">
	<Head {c} />

	<ul class="picks">
		{#each open as r (r.part)}
			<li>
				<label class="pick">
					<input type="checkbox" bind:checked={c.ui.choices[r.part]} aria-label={c.label(r.part)} data-testid="hi-part-{r.part}" />
					<span class="mark" aria-hidden="true"><Icon name={c.ui.choices[r.part] ? 'check' : c.icon(r.part)} size={16} /></span>
					<span class="pname">{c.label(r.part)}</span>
					<span class="count">{c.num(r.count)}</span>
				</label>
			</li>
		{/each}
	</ul>

	{#if detailed.length}
		<dl>
			{#each detailed as r (r.part)}
				<div class:out={!c.ui.choices[r.part]}>
					<dt>{c.label(r.part)}</dt>
					<dd>{c.subline(r)}</dd>
				</div>
			{/each}
		</dl>
	{/if}
	{#if c.notShared.length}<p class="quiet">{c.notSharedLine}</p>{/if}

	{#if c.watchOn}<div class="block"><WatchChoice {c} form="rows" /></div>{/if}
	{#if c.notes}<FileNotes notes={c.notes} />{/if}
	<div class="end"><Summary {c} form="bar" /></div>
</div>

<style>
	.check { container-type: inline-size; max-width: 600px; margin-inline: auto; }
	.check :global(.head) { text-align: center; }
	.check :global(.head .info), .check :global(.head .on) { justify-content: center; }
	.check :global(.head .note) { margin-inline: auto; }
	.picks { display: flex; flex-wrap: wrap; justify-content: center; gap: var(--s-2); margin: var(--s-5) 0 0; padding: 0; list-style: none; }
	.pick { position: relative; display: flex; align-items: center; gap: var(--s-2); min-height: var(--tap); padding-inline: var(--s-4); border: var(--border-w) solid var(--line-strong); border-radius: 999px; background: var(--surface-1); color: var(--text-muted); cursor: pointer; transition: background var(--dur-fast) var(--ease-out), border-color var(--dur-fast) var(--ease-out); }
	.pick:hover { background: var(--surface-2); }
	.pick:has(input:checked) { border-color: var(--accent); background: var(--accent-soft); }
	.pick:has(input:focus-visible) { box-shadow: var(--focus-ring); }
	input { position: absolute; inset: 0; z-index: 1; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
	.mark { display: grid; place-items: center; }
	input:checked ~ .mark { color: var(--accent-text); }
	.pname { color: var(--text); font: var(--t-headline); }
	input:not(:checked) ~ .pname { color: var(--text-muted); }
	.count { color: var(--text-muted); font: var(--t-headline); font-variant-numeric: tabular-nums; }
	dl { margin: var(--s-4) 0 0; padding: var(--s-1) var(--s-4); border-radius: var(--r-panel); background: var(--surface-2); }
	dl div { display: flex; gap: var(--s-3); padding-block: var(--s-2); }
	dl div + div { border-top: var(--border-w) solid var(--line); }
	dl div.out { opacity: var(--disabled-opacity); }
	dt { flex: none; width: 6.5em; color: var(--text); font: var(--t-subhead); font-weight: 600; }
	dd { margin: 0; min-width: 0; color: var(--text-muted); font: var(--t-subhead); overflow-wrap: anywhere; }
	.quiet { margin: var(--s-3) 0 0; text-align: center; color: var(--text-muted); font: var(--t-subhead); }
	.block { margin-top: var(--s-6); }
	.end { margin-top: var(--s-6); text-align: center; }
	/* The column is narrow, so the summary stays stacked at every width. */
	.end :global(.sumrow) { flex-direction: column; align-items: stretch; gap: var(--s-4); }
	.end :global(.shield) { justify-content: center; }
</style>
