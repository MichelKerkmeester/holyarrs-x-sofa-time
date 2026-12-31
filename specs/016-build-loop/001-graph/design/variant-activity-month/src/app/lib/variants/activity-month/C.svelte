<script lang="ts">
	// Variant C: the month as one strip. All days stand in a single horizontal
	// row of small tiles that scrolls sideways, each tile with its weekday, day
	// number and play count. A soft fade at both edges shows the strip scrolls.
	// The strip opens on today. The eye takes the whole month in one glance
	// instead of a grid.
	import { onMount } from 'svelte';
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { monthGrid, monthLabel } from '#lib/mediaservers/month.svelte.ts';
	import { cellLabel, nextFocus, focusDate } from './parts.ts';
	import type { ActivityMonthProps } from './types.ts';

	let { month, days, onday, onmonth }: ActivityMonthProps = $props();

	const today = new Date();
	const cells = $derived(monthGrid(month, days, today).filter((c) => c.inMonth));

	// Two-letter weekday names, as the date picker craft draws them.
	const wd = (date: string): string =>
		new Intl.DateTimeFormat(appLocale(), { weekday: 'short', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`)).slice(0, 2);

	let focus = $state<string | null>(null);
	let root = $state<HTMLElement>();
	const tabDate = $derived(focus ?? (cells.find((c) => c.today)?.date ?? cells[0]?.date ?? ''));

	// The strip opens where the person is: today, else the first day.
	onMount(() => {
		const el = root?.querySelector<HTMLElement>(`[data-date="${tabDate}"]`);
		el?.scrollIntoView({ behavior: 'instant', inline: 'center', block: 'nearest' });
	});

	function key(e: KeyboardEvent, cell: (typeof cells)[number]) {
		const move = nextFocus(cell, e.key, month, today);
		if (!move) return;
		e.preventDefault();
		if ('monthDelta' in move) {
			onmonth?.(move.monthDelta);
			return;
		}
		focus = move.date;
		focusDate(root ?? null, move.date);
		root?.querySelector<HTMLElement>(`[data-date="${move.date}"]`)?.scrollIntoView({ behavior: 'instant', inline: 'nearest', block: 'nearest' });
	}
</script>

<div class="wrap">
	<div class="strip" role="group" aria-label={monthLabel(month)} bind:this={root}>
		{#each cells as cell, i (cell.date)}
			<button
				type="button"
				class="tile lvl{cell.level}"
				class:today={cell.today}
				class:ahead={cell.ahead}
				data-date={cell.date}
				aria-label={cellLabel(cell, today)}
				aria-disabled={cell.ahead || undefined}
				tabindex={cell.date === tabDate ? 0 : -1}
				onfocus={() => (focus = cell.date)}
				onclick={() => !cell.ahead && onday?.(cell.date)}
				onkeydown={(e) => key(e, cell)}
			>
				<span class="wd" aria-hidden="true">{wd(cell.date)}</span>
				<span class="num">{cell.day}</span>
				{#if cell.plays > 0}<span class="count">{cell.plays}</span>{/if}
			</button>
		{/each}
	</div>
	<p class="legend" aria-hidden="true">
		<span>{t('mediaservers.month.legendLess')}</span>
		<span class="sq lvl0"></span>
		<span class="sq lvl1"></span>
		<span class="sq lvl2"></span>
		<span class="sq lvl3"></span>
		<span>{t('mediaservers.month.legendMore')}</span>
	</p>
</div>

<style>
	.wrap {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	.strip {
		display: flex;
		gap: var(--s-2);
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		padding-bottom: var(--s-1);
		/* A soft fade at both edges shows the strip scrolls sideways. The fade
		   is symmetric, so it reads the same in both writing directions. */
		mask-image: linear-gradient(
			to right,
			transparent,
			black var(--s-6),
			black calc(100% - var(--s-6)),
			transparent
		);
	}
	.tile {
		flex: none;
		scroll-snap-align: start;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-1);
		min-width: var(--s-10);
		min-height: var(--tap);
		padding: var(--s-2) var(--s-1);
		border-radius: var(--r-sm);
		background: var(--surface-2);
		color: var(--text);
		font: var(--t-footnote);
		text-align: center;
	}
	.tile.lvl1 {
		background: color-mix(in oklab, var(--accent) 30%, var(--surface-2));
	}
	.tile.lvl2 {
		background: color-mix(in oklab, var(--accent) 55%, var(--surface-2));
	}
	.tile.lvl3 {
		background: color-mix(in oklab, var(--accent) 85%, var(--surface-2));
		color: var(--on-accent);
	}
	.tile.today {
		box-shadow: inset 0 0 0 2px var(--text);
	}
	.tile.ahead {
		background: color-mix(in oklab, var(--surface-2) 40%, transparent);
		color: var(--text-muted);
		cursor: default;
	}
	.tile:hover:not(.ahead) {
		box-shadow: inset 0 0 0 var(--border-w) var(--line-strong);
	}
	.tile:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.wd {
		color: var(--text-muted);
		text-transform: uppercase;
	}
	.lvl3 .wd,
	.lvl3 .count {
		color: inherit;
	}
	.num {
		font: var(--t-callout);
		font-weight: 600;
	}
	.count {
		font-weight: 600;
	}
	.legend {
		display: flex;
		align-items: center;
		gap: var(--s-1);
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.sq {
		width: var(--s-3);
		height: var(--s-3);
		border-radius: var(--r-sm);
		background: var(--surface-2);
	}
	.sq.lvl1 {
		background: color-mix(in oklab, var(--accent) 30%, var(--surface-2));
	}
	.sq.lvl2 {
		background: color-mix(in oklab, var(--accent) 55%, var(--surface-2));
	}
	.sq.lvl3 {
		background: color-mix(in oklab, var(--accent) 85%, var(--surface-2));
	}
</style>
