<script lang="ts">
	// The month grid of Pick a date, drawn inside the sheet instead of a
	// second window (form D). The DateSheet part owns the same grid inside
	// its own sheet; this small part exists because a grid cannot stand in
	// two surfaces at once. Monday first, the picked day filled, today
	// ringed, days after today off, and no month before January 1900.
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';

	let {
		picked = null,
		today,
		onpick
	}: {
		picked?: string | null;
		today: string;
		onpick: (day: string) => void;
	} = $props();

	const FLOOR = { y: 1900, m: 1 };
	const base = picked ?? today;
	let view = $state({ y: Number(base.slice(0, 4)), m: Number(base.slice(5, 7)) });

	const todayView = { y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) };
	const atFloor = $derived(view.y === FLOOR.y && view.m === FLOOR.m);
	const atCeil = $derived(view.y === todayView.y && view.m === todayView.m);

	const monthWord = $derived(new Date(Date.UTC(view.y, view.m - 1, 1)).toLocaleDateString(appLocale(), { month: 'long', year: 'numeric', timeZone: 'UTC' }));
	// The weekday words of the reader's own language, Monday first.
	const weekdayWords = $derived(
		Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2026, 11, 7 + i)).toLocaleDateString(appLocale(), { weekday: 'short', timeZone: 'UTC' }))
	);

	// The weeks of the shown month, Monday first.
	const weeks = $derived.by(() => {
		const first = new Date(Date.UTC(view.y, view.m - 1, 1));
		const lead = (first.getUTCDay() + 6) % 7;
		const days = new Date(Date.UTC(view.y, view.m, 0)).getUTCDate();
		const cells: (string | null)[] = [...Array(lead).fill(null)];
		for (let d = 1; d <= days; d++) cells.push(`${view.y}-${String(view.m).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
		const out: (string | null)[][] = [];
		for (let i = 0; i < cells.length; i += 7) out.push(cells.slice(i, i + 7));
		return out;
	});

	function shift(n: number) {
		const d = new Date(Date.UTC(view.y, view.m - 1 + n, 1));
		const next = { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1 };
		if (next.y < FLOOR.y || (next.y === FLOOR.y && next.m < FLOOR.m)) return;
		if (next.y > todayView.y || (next.y === todayView.y && next.m > todayView.m)) return;
		view = next;
	}
</script>

<div class="grid">
	<div class="month">
		<span class="month-word">{monthWord}</span>
		<span class="arrows">
			<IconButton icon="chevronLeft" label={t('mediafiles.dateSheet.monthBefore')} variant="tinted" size="sm" tooltip={false} disabled={atFloor} onclick={() => shift(-1)} />
			<IconButton icon="chevronRight" label={t('mediafiles.dateSheet.monthAfter')} variant="tinted" size="sm" tooltip={false} disabled={atCeil} onclick={() => shift(1)} />
		</span>
	</div>
	<div class="days daynames" aria-hidden="true">
		{#each weekdayWords as d (d)}<span>{d}</span>{/each}
	</div>
	{#each weeks as week, i (i)}
		<div class="days">
			{#each week as day, j (j)}
				{#if day}
					<button type="button" class="cell" class:picked={day === picked} class:today={day === today} disabled={day > today} onclick={() => onpick(day)}>{Number(day.slice(8))}</button>
				{:else}
					<span></span>
				{/if}
			{/each}
		</div>
	{/each}
</div>

<style>
	.grid { padding: var(--s-3) var(--s-4); border: var(--border-w) solid var(--line); border-radius: var(--r-btn); background: var(--surface-1); }
	.month { display: flex; align-items: center; justify-content: space-between; gap: var(--s-2); }
	.month-word { font: var(--t-headline); font-weight: 600; }
	.arrows { display: inline-flex; gap: var(--s-1); }
	.days { display: grid; grid-template-columns: repeat(7, 1fr); gap: var(--s-1); margin-block-start: var(--s-2); text-align: center; }
	.days.daynames { color: var(--text-muted); font: var(--t-footnote); }
	.cell { min-height: var(--s-10); border: 0; border-radius: 50%; background: none; color: var(--text); font: var(--t-callout); font-variant-numeric: tabular-nums; cursor: pointer; }
	.cell:hover:not(:disabled) { background: var(--surface-3); }
	.cell:disabled { color: var(--text-faint); cursor: not-allowed; }
	.cell.today { box-shadow: inset 0 0 0 var(--border-w) var(--line-strong); }
	.cell.picked { background: var(--accent-fill); color: var(--text-on-red); }
	@media (pointer: coarse), (max-width: 767px) { .cell { min-height: var(--tap); } }
</style>
