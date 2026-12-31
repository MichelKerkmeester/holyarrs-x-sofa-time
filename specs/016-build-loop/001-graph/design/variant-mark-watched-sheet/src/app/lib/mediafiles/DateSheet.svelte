<script lang="ts">
	// The mockup's stand-in for feature 1's DateSheet.svelte
	// (specs/006-f01-watched-history/008-mark-controls-and-sheets): the poster,
	// the question, three date rows, a month grid under Pick a date, and one
	// save button. Change date moves the latest play; Watched again adds one.
	// Feature 1 owns the real sheet; this file only draws feature 02's screens.
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import { date } from '#lib/core/format.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { sized } from '#lib/core/tmdb-image.ts';

	let {
		open = $bindable(false),
		name,
		poster,
		line = '',
		releaseDate,
		mode = 'change',
		initialDay = null,
		onsave
	}: {
		open?: boolean;
		name: string;
		poster?: string | null;
		line?: string;
		releaseDate?: string | null;
		mode?: 'change' | 'rewatch';
		initialDay?: string | null;
		onsave: (day: string) => void;
	} = $props();

	// The clock of the picture tool stands at 28 Dec 2026, 12:00 UTC.
	const today = new Date();
	const todayDay = `${today.getUTCFullYear()}-${String(today.getUTCMonth() + 1).padStart(2, '0')}-${String(today.getUTCDate()).padStart(2, '0')}`;

	type Choice = 'now' | 'release' | 'pick';
	let choice = $state<Choice>('now');
	let picked = $state(todayDay);
	// The month the grid shows, as a year and month number.
	let view = $state({ y: today.getUTCFullYear(), m: today.getUTCMonth() + 1 });

	// Open on the play's own day for Change date. A rewatch starts at Just now.
	// The effect does not read the choices, so picking a day or changing the
	// month does not reset them.
	$effect(() => {
		if (!open) return;
		const day = initialDay ?? '';
		const base = day || todayDay;
		choice = mode === 'change' ? 'pick' : 'now';
		picked = mode === 'change' ? day : todayDay;
		view = { y: Number(base.slice(0, 4)), m: Number(base.slice(5, 7)) };
	});

	const dayWord = (day: string) => date(`${day}T12:00:00Z`);
	const chosen = $derived(choice === 'now' ? todayDay : choice === 'release' ? (releaseDate ?? '') : picked);

	// The weeks of the shown month, Monday first, with days after today off.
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
	const monthWord = $derived(new Date(Date.UTC(view.y, view.m - 1, 1)).toLocaleDateString(appLocale(), { month: 'long', year: 'numeric', timeZone: 'UTC' }));
	// The weekday words of the reader's own language, Monday first.
	const weekdayWords = $derived(
		Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2026, 11, 7 + i)).toLocaleDateString(appLocale(), { weekday: 'short', timeZone: 'UTC' }))
	);
	// The calendar reaches back to 1 January 1900 and not into the future.
	const FLOOR = { y: 1900, m: 1 };
	const todayView = { y: today.getUTCFullYear(), m: today.getUTCMonth() + 1 };
	const atFloor = $derived(view.y === FLOOR.y && view.m === FLOOR.m);
	const atCeil = $derived(view.y === todayView.y && view.m === todayView.m);
	function shift(n: number) {
		const d = new Date(Date.UTC(view.y, view.m - 1 + n, 1));
		const next = { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1 };
		if (next.y < FLOOR.y || (next.y === FLOOR.y && next.m < FLOOR.m)) return;
		if (next.y > todayView.y || (next.y === todayView.y && next.m > todayView.m)) return;
		view = next;
	}
	function pickDay(day: string) {
		if (day > todayDay) return;
		picked = day;
		choice = 'pick';
	}
</script>

<Sheet bind:open title={t('mediafiles.dateSheet.title')} hideTitle size="sm">
	<div class="dt-sheet">
		<div class="dt-head">
			{#if poster}<img class="dt-poster" src={sized(poster, 'poster', 92)} alt="" />{/if}
			<div class="dt-headtext">
				<h3 class="dt-title">{t('mediafiles.dateSheet.title')}</h3>
				<p class="dt-name">{line || name}</p>
			</div>
			<IconButton icon="x" label={t('ui.sheet.close')} variant="tinted" size="lg" tooltip={false} onclick={() => (open = false)} />
		</div>

		<div class="dt-rows" role="radiogroup" aria-label={t('mediafiles.dateSheet.title')}>
			<button type="button" class="dt-row" class:on={choice === 'now'} role="radio" aria-checked={choice === 'now'} onclick={() => (choice = 'now')} data-testid="date-now">
				<span class="dt-dot" aria-hidden="true"></span>
				<span class="dt-label">{t('mediafiles.dateSheet.justNow')}</span>
				<span class="dt-day">{dayWord(todayDay)}</span>
			</button>
			<button type="button" class="dt-row" class:on={choice === 'release'} role="radio" aria-checked={choice === 'release'} disabled={!releaseDate} onclick={() => releaseDate && (choice = 'release')} data-testid="date-release">
				<span class="dt-dot" aria-hidden="true"></span>
				<span class="dt-label">{t('mediafiles.dateSheet.onRelease')}</span>
				<span class="dt-day">{releaseDate ? dayWord(releaseDate) : ''}</span>
			</button>
			<button type="button" class="dt-row" class:on={choice === 'pick'} role="radio" aria-checked={choice === 'pick'} onclick={() => (choice = 'pick')} data-testid="date-pick">
				<span class="dt-dot" aria-hidden="true"></span>
				<span class="dt-label">{t('mediafiles.dateSheet.pickDate')}</span>
				<span class="dt-day accent">{choice === 'pick' && picked ? dayWord(picked) : ''}</span>
			</button>
		</div>

		{#if choice === 'pick'}
			<div class="dt-grid">
				<div class="dt-month">
					<span>{monthWord}</span>
					<span class="dt-arrows">
						<IconButton icon="chevronLeft" label={t('mediafiles.dateSheet.monthBefore')} variant="tinted" size="sm" tooltip={false} disabled={atFloor} onclick={() => shift(-1)} />
						<IconButton icon="chevronRight" label={t('mediafiles.dateSheet.monthAfter')} variant="tinted" size="sm" tooltip={false} disabled={atCeil} onclick={() => shift(1)} />
					</span>
				</div>
				<div class="dt-days head" aria-hidden="true">
					{#each weekdayWords as d (d)}<span>{d}</span>{/each}
				</div>
				{#each weeks as week, i (i)}
					<div class="dt-days">
						{#each week as day, j (j)}
							{#if day}
								<button type="button" class="dt-cell" class:picked={day === picked && choice === 'pick'} class:today={day === todayDay} disabled={day > todayDay} onclick={() => pickDay(day)}>{Number(day.slice(8))}</button>
							{:else}
								<span></span>
							{/if}
						{/each}
					</div>
				{/each}
			</div>
		{/if}
	</div>

	{#snippet footer()}
		<Button variant="primary" disabled={!chosen} onclick={() => chosen && onsave(chosen)}>
			{mode === 'change' ? t('mediafiles.dateSheet.saveDate') : t('mediafiles.dateSheet.markWatched')}
		</Button>
	{/snippet}
</Sheet>

<style>
	.dt-sheet { display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; }
	.dt-head { display: flex; align-items: center; gap: var(--s-3); min-width: 0; }
	.dt-poster { flex: none; width: var(--s-12); aspect-ratio: 2 / 3; object-fit: cover; border-radius: var(--r-sm); background: var(--surface-2); }
	.dt-headtext { flex: 1; min-width: 0; }
	.dt-title { margin: 0; font: var(--t-title3); }
	.dt-name { margin: 0; color: var(--text-muted); font: var(--t-callout); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.dt-rows { display: flex; flex-direction: column; border: var(--border-w) solid var(--line); border-radius: var(--r-btn); overflow: hidden; }
	.dt-row {
		display: flex; align-items: center; gap: var(--s-3);
		min-height: var(--tap); padding: 0 var(--s-4);
		background: var(--surface-1); color: var(--text);
		border: 0; border-top: var(--border-w) solid var(--line);
		font: var(--t-headline); cursor: pointer; text-align: start;
	}
	.dt-row:first-child { border-top: 0; }
	.dt-row:hover:not(:disabled) { background: var(--surface-2); }
	.dt-row:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.dt-dot { flex: none; width: var(--s-4); height: var(--s-4); border: var(--border-w) solid var(--line-strong); border-radius: 50%; }
	.dt-row.on .dt-dot { border-color: var(--accent-fill); background: radial-gradient(circle, var(--accent-fill) 0 45%, transparent 50%); }
	.dt-label { flex: 1; min-width: 0; }
	.dt-day { color: var(--text-muted); font: var(--t-callout); font-variant-numeric: tabular-nums; }
	.dt-day.accent { color: var(--accent-text); font-weight: 600; }
	.dt-grid { padding: var(--s-3) var(--s-4); border: var(--border-w) solid var(--line); border-radius: var(--r-btn); background: var(--surface-1); }
	.dt-month { display: flex; align-items: center; justify-content: space-between; font: var(--t-headline); font-weight: 600; }
	.dt-arrows { display: inline-flex; gap: var(--s-1); }
	.dt-days { display: grid; grid-template-columns: repeat(7, 1fr); gap: var(--s-1); margin-top: var(--s-2); text-align: center; }
	.dt-days.head { color: var(--text-muted); font: var(--t-footnote); }
	.dt-cell { min-height: var(--s-10); border: 0; border-radius: 50%; background: none; color: var(--text); font: var(--t-callout); font-variant-numeric: tabular-nums; cursor: pointer; }
	.dt-cell:hover:not(:disabled) { background: var(--surface-3); }
	.dt-cell:disabled { color: var(--text-faint); cursor: not-allowed; }
	.dt-cell.today { box-shadow: inset 0 0 0 var(--border-w) var(--line-strong); }
	.dt-cell.picked { background: var(--accent-fill); color: var(--text-on-red); }
	@media (pointer: coarse), (max-width: 767px) {
		.dt-cell { min-height: var(--tap); }
	}
</style>
