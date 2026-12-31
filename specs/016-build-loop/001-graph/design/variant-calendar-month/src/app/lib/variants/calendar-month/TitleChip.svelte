<script lang="ts">
	// One title of a day as a small chip: the title, its short second line and its
	// status mark. The words and the pick are the present ones; the five forms share
	// this chip where they show titles at all.
	import { statusKey, statusWord } from '#lib/discover/calendar-status.ts';
	import { cellLine, cellName } from '#lib/discover/calendar-month.ts';
	import { entryTitle, type CalGroup } from '#lib/discover/calendar-groups.ts';
	import Mark from './Mark.svelte';

	let { g, day, today, onpick }: { g: CalGroup; day: string; today: string; onpick: (g: CalGroup) => void } = $props();

	const key = $derived(statusKey(g, today));
	// A waiting show reads its words instead of a code, as the present grid does.
	const line = $derived(key === 'notInLibrary' ? statusWord('notInLibrary', g, false) : cellLine(g));
</script>

<button type="button" class="tchip" onclick={() => onpick(g)} aria-label={cellName(day, g, today)} data-testid="cal-chip">
	<span class="t">{entryTitle(g.lead)}</span>
	<span class="s"><span class="l">{line}</span><Mark k={key} /></span>
</button>

<style>
	.tchip { display: flex; flex-direction: column; gap: var(--s-1); min-width: 0; padding: var(--s-1) var(--s-2); border: 0; border-radius: var(--r-sm); background: var(--surface-2); color: var(--text); text-align: start; cursor: pointer; }
	.tchip:hover { background: var(--surface-3); }
	.tchip:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.t { display: block; font: var(--t-footnote); font-weight: 600; overflow-wrap: break-word; text-wrap: pretty; }
	.s { display: flex; align-items: center; gap: var(--s-1); min-width: 0; font: var(--t-caption); color: var(--text-muted); }
	.l { min-width: 0; overflow-wrap: break-word; }
</style>
