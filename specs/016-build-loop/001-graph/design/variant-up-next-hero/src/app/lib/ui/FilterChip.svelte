<script lang="ts">
	// A choice that is on, such as a filter: a small label with a cross. It has the size of the status
	// pills and a thin edge instead of a fill, so it never reads as one of the buttons beside it.
	// The whole chip takes it away, and the tap area reaches past what the eye sees.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import './controls.css';
	import Icon from './Icon.svelte';
	let { label, onremove }: { label: string; onremove: () => void } = $props();
</script>

<button type="button" class="ui-filter-chip" aria-label={t('ui.chip.remove', { label })} onclick={onremove}><span>{label}</span><Icon name="x" size={12} /></button>

<style>
	.ui-filter-chip { position: relative; display: inline-flex; align-items: center; gap: .25rem; max-width: 100%; height: var(--pill-h); padding: var(--pill-pad); padding-inline-end: .4375rem; border: 0; border-radius: var(--pill-r); background: var(--surface-1); box-shadow: inset 0 0 0 1px var(--control-edge); color: var(--text); font: var(--pill-font); white-space: nowrap; cursor: pointer; transition: background var(--dur-fast) var(--ease-out); }
	span { min-width: 0; line-height: var(--pill-h); overflow: hidden; text-overflow: ellipsis; }
	.ui-filter-chip > :global(svg) { flex: none; width: .75rem; height: .75rem; color: var(--ctl-ink-soft); }
	@media (hover: hover) { .ui-filter-chip:hover { background: var(--ctl-track); } .ui-filter-chip:hover > :global(svg) { color: inherit; } }
	.ui-filter-chip:active { background: var(--ctl-fill); }
	.ui-filter-chip:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.ui-filter-chip::after { content: ''; position: absolute; inset: -.25rem; }
	@media (pointer: coarse) { .ui-filter-chip::after { inset: -.625rem -.25rem; } }
</style>
