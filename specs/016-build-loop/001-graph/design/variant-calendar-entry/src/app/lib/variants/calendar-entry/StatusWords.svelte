<script lang="ts">
	// The status of one entry: its icon (or the drawn ring) and its words, with the
	// percentage of a running download when one is listed. The words and the icon are
	// the present ones; only the form around them changes. Shared by the five forms.
	// A card keeps the short words when the view around it is narrow, as the present
	// tile does; the query reads the named container of the view, never the entry itself.
	import Icon from '#lib/ui/Icon.svelte';
	import { statusIcon, statusKey, statusLine, statusWord } from '#lib/discover/calendar-status.ts';
	import { calendarProgress } from '#lib/discover/calendar-progress.svelte.ts';
	import type { CalGroup } from '#lib/discover/calendar-groups.ts';

	let {
		g,
		today,
		big = false,
		onArt = false,
		mark = 'inline',
		switchWords = false
	}: {
		g: CalGroup;
		today: string;
		/** The words lead their block (the status column form). */
		big?: boolean;
		/** The words stand over a picture, in the on-art colours. */
		onArt?: boolean;
		/** inline: the icon beside the words; none: the words alone (the icon sits on the art). */
		mark?: 'inline' | 'none';
		/** A card swaps to the short words when the view around it is narrow. */
		switchWords?: boolean;
	} = $props();

	const key = $derived(statusKey(g, today));
	const icon = $derived(statusIcon(key));
	const long = $derived(statusLine(g, today, calendarProgress.rows));
	const short = $derived(statusWord(key, g, true));
</script>

<span class="sw" class:big class:onart={onArt} class:switch={switchWords} data-testid="cal-status" data-status={key}>
	{#if mark === 'inline'}
		{#if icon === 'ring'}
			<span class="ring" aria-hidden="true"></span>
		{:else if icon}
			<Icon name={icon} size={big ? 18 : 15} />
		{/if}
	{/if}
	<span class="txt long">{long}</span>
	{#if switchWords}<span class="txt short">{short}</span>{/if}
</span>

<style>
	.sw { display: inline-flex; align-items: center; gap: var(--s-2); min-width: 0; color: var(--text-muted); font: var(--t-footnote); }
	.sw :global(svg) { flex: none; color: var(--text-faint); }
	.txt { min-width: 0; overflow-wrap: break-word; }
	.short { display: none; }
	/* The circling arrow of a date that downloads by itself reads as the accent. */
	.sw[data-status='upcoming'] :global(svg) { color: var(--accent-text); }
	.ring { flex: none; width: 1em; height: 1em; border: var(--border-w) solid var(--text-faint); border-radius: 50%; }
	.big { align-items: flex-start; color: var(--text); font: var(--t-subhead); }
	.big .txt { font-weight: 600; }
	/* Over a picture the words and the glyphs take the on-art colours, the same in both modes. */
	.onart { color: var(--on-art-muted); }
	.onart :global(svg) { color: var(--on-art-soft); }
	.onart[data-status='upcoming'] :global(svg) { color: var(--on-art); }
	.onart .ring { border-color: var(--on-art-soft); }
	.onart.big { color: var(--on-art); }
	/* A card in a narrow view keeps the short words and drops the ring, as the present tile does.
	   The query reads the view's own container, so the entry's width never decides the words. */
	@container words-outer (max-width: 640px) {
		.sw.switch .long { display: none; }
		.sw.switch .short { display: inline; }
		.sw.switch .ring { display: none; }
	}
</style>
