<script lang="ts">
	// Variant E, side rail: the parts with their switches on one side, and on the
	// other one card that holds what is left to decide and do: the watchlist
	// question, what is ready and the one action. On a narrow screen the rail
	// follows the parts.
	import FileNotes from '#lib/historyimport/FileNotes.svelte';
	import Icon from '#lib/ui/Icon.svelte';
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
	<div class="cols">
		<div class="main">
			<Head {c} />
			<ul class="plist">
				{#each c.rows as r (r.part)}
					<li class:off={!r.available}>
						<Icon name={c.icon(r.part)} size={20} />
						<span class="txt">
							<span class="pname">{c.label(r.part)}</span>
							{#if c.subline(r)}<span class="sub">{c.subline(r)}</span>{/if}
						</span>
						{#if r.available}
							<span class="count">{c.num(r.count)}</span>
							<Toggle bind:checked={c.ui.choices[r.part]} label={c.label(r.part)} testid="hi-part-{r.part}" />
						{/if}
					</li>
				{/each}
			</ul>
			{#if c.notes}<FileNotes notes={c.notes} />{/if}
		</div>

		<aside class="rail">
			{#if c.watchOn}<div class="sect"><WatchChoice {c} form="rows" /></div>{/if}
			<div class="sect"><Summary {c} form="list" /></div>
		</aside>
	</div>
</div>

<style>
	.check { container-type: inline-size; }
	.cols { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--s-5); align-items: start; }
	.plist { margin: 0; padding: 0; list-style: none; border-top: var(--border-w) solid var(--line); }
	.plist li { display: flex; align-items: center; gap: var(--s-3); min-height: var(--s-16); padding-block: var(--s-2); border-bottom: var(--border-w) solid var(--line); color: var(--text-muted); }
	.plist li.off { min-height: var(--tap); opacity: var(--disabled-opacity); }
	.txt { flex: 1; min-width: 0; }
	.pname { display: block; color: var(--text); font: var(--t-headline); }
	.sub { display: block; margin-top: var(--s-1); font: var(--t-subhead); overflow-wrap: anywhere; }
	.count { color: var(--text); font: var(--t-title3); font-variant-numeric: tabular-nums; }
	.rail { border: var(--border-w) solid var(--line); border-radius: var(--r-panel); background: var(--surface-1); box-shadow: var(--shadow-card); }
	.sect { padding: var(--s-4); }
	.sect + .sect { border-top: var(--border-w) solid var(--line); }

	@container (min-width: 680px) {
		.cols { grid-template-columns: minmax(0, 1fr) 320px; gap: var(--s-8); }
		.rail { position: sticky; top: calc(var(--topbar, 56px) + var(--s-4)); margin-top: var(--s-4); }
	}
</style>
