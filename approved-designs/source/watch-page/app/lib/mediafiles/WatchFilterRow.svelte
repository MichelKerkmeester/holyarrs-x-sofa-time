<script lang="ts">
	// One choice as a row: a round check, the word, and the number of shows it leaves at the end.
	import Icon from '#lib/ui/Icon.svelte';
	import type { FilterOption } from './watch-filter.ts';
	let { option, onpick }: { option: FilterOption; onpick: () => void } = $props();
</script>

<button type="button" class="row" aria-pressed={option.on} disabled={option.empty} onclick={onpick}>
	<span class="mark" aria-hidden="true">{#if option.on}<Icon name="check" size={12} />{/if}</span>
	<span class="word">{option.word}</span>
	<span class="many">{option.many}</span>
</button>

<style>
	.row { display: flex; flex: none; align-items: center; gap: .625rem; width: 100%; min-height: 2.25rem; padding: .25rem .625rem; border: 0; border-radius: var(--r-btn); background: none; color: var(--text); font: 500 .875rem/1.25 var(--font-ui); text-align: start; cursor: pointer; transition: background var(--dur-fast) var(--ease-out); }
	.row:hover:not(:disabled) { background: var(--ctl-track); }
	.row:focus-visible { outline: none; box-shadow: inset 0 0 0 2px var(--control-edge); }
	.row:disabled .mark { border-style: dashed; }
	.row:disabled { color: var(--ctl-disabled); cursor: not-allowed; }
	.row[aria-pressed='true'] { font-weight: 600; background: var(--ctl-selected); }
	@media (hover: hover) { .row[aria-pressed='true']:hover { background: var(--ctl-selected-hover); } }
	.word { flex: 1; min-width: 0; overflow-wrap: anywhere; }
	.many { min-width: 1.25rem; color: var(--text-muted); font-weight: 400; font-variant-numeric: tabular-nums; text-align: end; }
	.mark { display: grid; flex: none; place-items: center; width: 1.125rem; height: 1.125rem; border: 1px solid var(--control-edge); border-radius: 50%; }
	.row[aria-pressed='true'] .mark { border-color: var(--ctl-bright); background: var(--ctl-bright); color: var(--ctl-bright-ink); }
	@media (pointer: coarse) { .row { min-height: 2.75rem; } }
</style>
