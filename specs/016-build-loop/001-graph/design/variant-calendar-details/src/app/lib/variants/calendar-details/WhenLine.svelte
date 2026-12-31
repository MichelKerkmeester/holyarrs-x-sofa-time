<script lang="ts">
	// The when line of a date: the first caption line, with the group tag of an
	// episode group, drawn as a small tag for an album. Shared by the forms that
	// place it away from the other facts.
	import { cardLines, type CaptionLook, DEFAULT_LOOK } from '#lib/discover/calendar-captions.ts';
	import { groupTag, type CalGroup } from '#lib/discover/calendar-groups.ts';

	let { g, today, look = { ...DEFAULT_LOOK, region: 'global' } }: { g: CalGroup; today: string; look?: CaptionLook } = $props();

	const e = $derived(g.lead);
	const lines = $derived(cardLines(g, look, today).slice(0, 2));
</script>

<p class="when" class:tag={e.kind === 'album'}>{lines[0]}{#if e.kind === 'episode' && groupTag(g)}{' · '}{groupTag(g)}{/if}</p>

<style>
	.when { margin: 0; color: var(--text); font: var(--t-subhead); font-weight: 700; font-variant-numeric: tabular-nums; }
	.when.tag { display: inline-flex; align-items: center; align-self: flex-start; background: var(--surface-2); text-transform: uppercase; min-height: var(--pill-h); padding: var(--pill-pad); border-radius: var(--pill-r); font: var(--pill-font); }
</style>
