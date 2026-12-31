<script lang="ts">
	import type { Snippet } from 'svelte';
	// A row's state as a pill: the shared dot and its words (Have, Downloading, Failed, Missing, Not out yet).
	import './controls.css';
	import StatusDot from './StatusDot.svelte';
	let { tone, children }: { tone: string; children: Snippet } = $props();
	const hue = $derived(({ have: 'ok', downloading: 'info', failed: 'fail', part: 'wait', future: 'soon' } as Record<string, string>)[tone] ?? 'idle');
</script>

<span class="label {tone}" data-hue={hue} data-tone={tone} data-testid="status-label"><StatusDot {tone} />{@render children()}</span>

<style>
	.label { display: inline-flex; align-items: center; gap: .375rem; background: var(--tone-soft); color: var(--tone-text); white-space: nowrap; height: var(--pill-h); padding: var(--pill-pad); padding-inline-start: .5rem; border-radius: var(--pill-r); font: var(--pill-font); }
	.label > :global(.dot) { width: .5rem; height: .5rem; background: var(--tone); }
</style>
