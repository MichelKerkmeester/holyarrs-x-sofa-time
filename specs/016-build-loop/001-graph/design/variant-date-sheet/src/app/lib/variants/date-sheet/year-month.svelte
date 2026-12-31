<!--
	The year and month choice behind the month heading of the grid, shared by
	every form. The heading opens the years, a year opens the months, and a
	month shows its days. No year before 1900 and no month after today can be
	chosen.
-->
<script lang="ts">
	import { t, appLocale } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import { monthAllowed, yearChoices, yearOf } from '#lib/mediafiles/month-picker.ts';

	let {
		month,
		min,
		max,
		onpick,
		onclose
	}: {
		month: string;
		min: string;
		max: string;
		onpick: (month: string) => void;
		onclose: () => void;
	} = $props();

	const locale = $derived(appLocale());
	let step = $state<'years' | 'months'>('years');
	let year = $state(yearOf(month));

	const years = $derived(yearChoices(min, max));
	const months = $derived(
		Array.from({ length: 12 }, (_, i) => ({
			n: i + 1,
			name: new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, i, 1)))
		}))
	);

	function pickYear(y: number) {
		year = y;
		step = 'months';
	}

	function pickMonth(n: number) {
		const m = `${year}-${String(n).padStart(2, '0')}`;
		if (!monthAllowed(m, min, max)) return;
		onpick(m);
	}

	function back() {
		if (step === 'months') step = 'years';
		else onclose();
	}

	function keys(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			e.preventDefault();
			e.stopPropagation();
			back();
		}
	}
</script>

<div class="picker" onkeydown={keys} role="group" aria-label={step === 'years' ? t('mediafiles.date.years') : t('mediafiles.date.months', { year })}>
	<p class="step" aria-live="polite">
		{step === 'years' ? t('mediafiles.date.years') : t('mediafiles.date.months', { year })}
	</p>
	<Button variant="plain" size="sm" onclick={back}>
		{step === 'years' ? t('mediafiles.date.backToDays') : t('mediafiles.date.backToYears')}
	</Button>
	{#if step === 'years'}
		<div class="years">
			{#each years as y (y)}
				<button type="button" class="cell" class:shown={y === yearOf(month)} aria-current={y === yearOf(month) ? 'true' : undefined} data-year={y} onclick={() => pickYear(y)}>
					{y}
				</button>
			{/each}
		</div>
	{:else}
		<div class="months">
			{#each months as m (m.n)}
				{@const mm = `${year}-${String(m.n).padStart(2, '0')}`}
				<button
					type="button"
					class="cell"
					class:shown={mm === month}
					aria-current={mm === month ? 'true' : undefined}
					data-month={mm}
					disabled={!monthAllowed(mm, min, max)}
					onclick={() => pickMonth(m.n)}
				>
					{m.name}
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.picker {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		padding: var(--s-2);
		border: 1px solid var(--line);
		border-radius: var(--r-panel);
		background: var(--surface-2);
	}
	.step {
		margin: 0;
		font: var(--t-headline);
		font-weight: 700;
	}
	.years,
	.months {
		display: grid;
		gap: var(--s-2);
		/* No token fits the height of the scroll area. */
		max-block-size: 264px;
		overflow: auto;
		overscroll-behavior: contain;
	}
	.years {
		grid-template-columns: repeat(4, 1fr);
	}
	.months {
		grid-template-columns: repeat(3, 1fr);
	}
	.cell {
		min-block-size: var(--tap);
		border: 1px solid var(--line);
		border-radius: var(--r-btn);
		background: var(--surface-1);
		color: var(--text);
		font: var(--t-callout);
		cursor: pointer;
	}
	.cell:hover:not(:disabled):not(.shown) {
		border-color: var(--text-muted);
	}
	.cell.shown {
		border-color: var(--accent-fill);
		box-shadow: inset 0 0 0 1px var(--accent-fill);
		font-weight: 700;
	}
	.cell:disabled {
		color: var(--text-faint);
		opacity: 0.5;
		cursor: default;
	}
	.cell:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
</style>
