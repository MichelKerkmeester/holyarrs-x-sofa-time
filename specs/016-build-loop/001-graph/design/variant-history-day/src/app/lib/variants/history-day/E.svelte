<script lang="ts">
	import { appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import EntryArt from './EntryArt.svelte';
	import Plays from './Plays.svelte';
	import { dayCounts, dayHeading, entryKey } from './day-text.ts';
	import type { HistoryDayProps } from './types.ts';

	let { day, today, entries, posterOf, onchanged }: HistoryDayProps = $props();
	const heading = $derived(dayHeading(day, today, appLocale()));
	const counts = $derived(dayCounts(entries));

	const regionId = $props.id();
	let open = $state(false);
</script>

<section class="day" data-testid="history-day" data-day={day}>
	<h2 class="head">
		<button type="button" class="toggle" aria-expanded={open} aria-controls={regionId} onclick={() => (open = !open)}>
			{#if !open}
				<span class="thumbs" aria-hidden="true">
					{#each entries.slice(0, 3) as entry (entryKey(entry))}
						<span class="thumb"><EntryArt src={posterOf(entry)} name={entry.name} /></span>
					{/each}
				</span>
			{/if}
			<span class="text">
				<span class="heading">{heading}</span>
				<span class="counts">{counts}</span>
			</span>
			<span class="chev" class:open aria-hidden="true"><Icon name="chevronDown" size={16} /></span>
		</button>
	</h2>
	<div class="entries" id={regionId} hidden={!open}>
		<Plays layout="fold" {entries} {posterOf} {onchanged} />
	</div>
</section>

<style>
	.day {
		border-block-end: var(--border-w) solid var(--line);
	}
	h2 { margin: 0; }
	.toggle {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		inline-size: 100%;
		min-block-size: var(--tap);
		padding: var(--s-3) var(--s-2);
		background: transparent;
		color: var(--text);
		border: 0;
		border-radius: var(--r-btn);
		cursor: pointer;
		text-align: start;
	}
	.toggle:hover, .toggle[aria-expanded="true"] { background: var(--surface-2); }
	.toggle[aria-expanded="true"] {
		padding: var(--s-2) var(--s-3);
		border-end-start-radius: 0;
		border-end-end-radius: 0;
	}
	.toggle:focus-visible { box-shadow: var(--focus-ring); }
	.thumbs {
		flex: none;
		display: flex;
		justify-content: center;
		inline-size: var(--s-16);
	}
	.thumb {
		position: relative;
		inline-size: var(--s-8);
		aspect-ratio: 2 / 3;
		border-radius: var(--r-sm);
		overflow: hidden;
		box-shadow: 0 0 0 var(--border-w) var(--surface-1);
	}
	.thumb + .thumb { margin-inline-start: calc(-1 * var(--s-4)); }
	.text {
		flex: 1;
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--s-1) var(--s-3);
		overflow-wrap: anywhere;
	}
	.heading { font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.counts { color: var(--text-muted); font: var(--t-subhead); }
	.chev { display: flex; color: var(--text-muted); }
	.open { transform: rotate(180deg); }
	@media (max-width: 767px) {
		.toggle[aria-expanded="false"] .text { flex-direction: column; }
	}
</style>
